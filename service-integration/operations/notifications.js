import { randomInt } from 'node:crypto';
import config from '#config';
import { callTelegramApi } from '#infrastructure/telegramBot.js';
import { callMaxApi } from '#infrastructure/maxBot.js';

const topics = {
  schedule: 'Изменение расписания',
  tasks: 'Обновление заданий и материалов',
  deadlines: 'Сроки сдачи',
  reviews: 'Результаты проверки',
  announcements: 'Новое объявление',
  support: 'Обновление обращения',
  events: 'Новое мероприятие',
};

async function sendVk(userId, message, signal) {
  const response = await fetch('https://api.vk.com/method/messages.send', {
    method: 'POST',
    signal,
    body: new URLSearchParams({
      access_token: config.VK_COMMUNITY_TOKEN,
      v: '5.199',
      peer_id: userId,
      random_id: String(randomInt(1, 2147483647)),
      message,
    }),
  });
  if (!response.ok || !(await response.json()).response) throw new Error('VK rejected notification');
}

async function deliver({ payload }) {
  const { provider, applicationId, externalUserId, category } = payload;
  if (config[provider.toUpperCase() + '_APPLICATION_ID'] !== applicationId) return;
  const text = topics[category] + '. Откройте UniFlow, чтобы посмотреть подробности.';
  const signal = AbortSignal.timeout(8000);
  try {
    if (provider === 'telegram' && config.TELEGRAM_BOT_TOKEN) {
      await callTelegramApi(config.TELEGRAM_BOT_TOKEN, 'sendMessage', { chat_id: externalUserId, text }, signal);
    } else if (provider === 'max' && config.MAX_BOT_TOKEN) {
      await callMaxApi(config.MAX_BOT_TOKEN, 'POST', '/messages?user_id=' + encodeURIComponent(externalUserId), { text }, signal);
    } else if (provider === 'vk' && config.VK_COMMUNITY_TOKEN) {
      await sendVk(externalUserId, text, signal);
    } else {
      console.warn('Notification provider is not configured:', provider);
    }
  } catch {
    // Provider errors can contain identifiers and request URLs with credentials.
    console.error('Student notification delivery failed:', provider, category);
  }
}

export default { deliverStudentNotification: { handler: deliver } };

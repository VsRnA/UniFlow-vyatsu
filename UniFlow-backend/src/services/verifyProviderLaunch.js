import { createHmac, timingSafeEqual } from 'node:crypto';
import config from '#config/config.js';
import { UnauthorizedError, ValidationError } from '#errors';

const MAX_LAUNCH_AGE_SECONDS = 300;

export default ({ provider, launchData }) => {
  if (typeof launchData !== 'string' || launchData.length > 16_384) throw invalidLaunch();
  if (provider === 'telegram') return verifyTelegram(launchData);
  if (provider === 'max') return verifyMax(launchData);
  if (provider === 'vk') return verifyVk(launchData);
  throw new ValidationError('Неизвестная платформа');
};

function verifyTelegram(launchData) {
  if (!config.telegramBotToken || !config.telegramApplicationId) throw invalidLaunch();
  const params = parseUniqueParameters(launchData);
  const receivedHash = params.get('hash');
  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) throw invalidLaunch();
  params.delete('hash');
  const dataCheckString = [...params.entries()]
    .sort(([left], [right]) => compareKeys(left, right))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');
  const secretKey = createHmac('sha256', 'WebAppData').update(config.telegramBotToken).digest();
  if (!safeHexEqual(createHmac('sha256', secretKey).update(dataCheckString).digest('hex'), receivedHash)) {
    throw invalidLaunch();
  }
  assertFresh(params.get('auth_date'));
  const user = parseUser(params.get('user'));
  return { applicationId: config.telegramApplicationId, externalUserId: String(user.id) };
}

function verifyMax(launchData) {
  if (!config.maxBotToken || !config.maxApplicationId) throw invalidLaunch();
  const outer = parseUniqueParameters(launchData);
  const webAppData = outer.get('WebAppData') || launchData;
  if (!webAppData) throw invalidLaunch();
  const params = parseUniqueParameters(webAppData);
  const receivedHash = params.get('hash');
  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) throw invalidLaunch();
  params.delete('hash');
  const dataCheckString = [...params.entries()]
    .sort(([left], [right]) => compareKeys(left, right))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');
  const secretKey = createHmac('sha256', 'WebAppData').update(config.maxBotToken).digest();
  if (!safeHexEqual(createHmac('sha256', secretKey).update(dataCheckString).digest('hex'), receivedHash)) {
    throw invalidLaunch();
  }
  assertFresh(params.get('auth_date'));
  const user = parseUser(params.get('user'));
  return { applicationId: config.maxApplicationId, externalUserId: String(user.id) };
}

function verifyVk(launchData) {
  if (!config.vkAppSecret || !config.vkApplicationId) throw invalidLaunch();
  const params = parseUniqueParameters(launchData);
  const receivedSign = params.get('sign');
  if (!receivedSign || params.get('vk_app_id') !== String(config.vkApplicationId)) throw invalidLaunch();
  const signedParams = [...params.entries()]
    .filter(([key]) => key.startsWith('vk_'))
    .sort(([left], [right]) => compareKeys(left, right));
  if (!signedParams.length) throw invalidLaunch();
  const signedString = new URLSearchParams(signedParams).toString();
  const expectedSign = createHmac('sha256', config.vkAppSecret)
    .update(signedString)
    .digest('base64url');
  if (!safeTextEqual(expectedSign, receivedSign)) throw invalidLaunch();
  assertFresh(params.get('vk_ts'));
  const externalUserId = params.get('vk_user_id');
  if (!externalUserId || !/^\d+$/.test(externalUserId)) throw invalidLaunch();
  return { applicationId: String(config.vkApplicationId), externalUserId };
}

function parseUniqueParameters(value) {
  const result = new Map();
  for (const pair of value.split('&')) {
    if (!pair) continue;
    const separatorIndex = pair.indexOf('=');
    if (separatorIndex < 1) throw invalidLaunch();
    let key;
    let parameterValue;
    try {
      key = decodeURIComponent(pair.slice(0, separatorIndex).replace(/\+/g, ' '));
      parameterValue = decodeURIComponent(pair.slice(separatorIndex + 1).replace(/\+/g, ' '));
    } catch {
      throw invalidLaunch();
    }
    if (result.has(key)) throw invalidLaunch();
    result.set(key, parameterValue);
  }
  return result;
}

function parseUser(value) {
  if (!value) throw invalidLaunch();
  try {
    const user = JSON.parse(value);
    if (user.id === undefined || user.id === null || String(user.id).length > 128) throw invalidLaunch();
    return user;
  } catch {
    throw invalidLaunch();
  }
}

function assertFresh(value) {
  const timestamp = Number(value);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0 || timestamp > now + 30) throw invalidLaunch();
  if (now - timestamp > MAX_LAUNCH_AGE_SECONDS) {
    throw new UnauthorizedError('Время входа истекло. Закройте мини-приложение и откройте его заново через бота.', {
      code: 'ERR_LAUNCH_EXPIRED',
    });
  }
}

function safeHexEqual(expected, received) {
  if (!/^[a-f0-9]+$/i.test(received) || expected.length !== received.length) return false;
  return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(received, 'hex'));
}

function safeTextEqual(expected, received) {
  const left = Buffer.from(expected);
  const right = Buffer.from(received);
  return left.length === right.length && timingSafeEqual(left, right);
}

function compareKeys(left, right) {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

function invalidLaunch() {
  return new UnauthorizedError('Данные запуска платформы недействительны или устарели');
}

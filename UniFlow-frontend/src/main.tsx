import { createRoot } from 'react-dom/client';
import App from './app';
import './app/styles.css';

async function loadBridge() {
  const params = new URLSearchParams(location.hash.slice(1));
  const script = document.createElement('script');
  if (params.has('WebAppData')) {
    script.src = 'https://st.max.ru/js/max-web-app.js';
  } else if (params.has('tgWebAppData')) {
    script.src = 'https://telegram.org/js/telegram-web-app.js';
  } else {
    return;
  }

  await new Promise<void>((resolve) => {
    const timeout = window.setTimeout(resolve, 4000);
    const finish = () => {
      window.clearTimeout(timeout);
      resolve();
    };
    script.onload = finish;
    script.onerror = finish;
    document.head.appendChild(script);
  });
}

function initializeTelegramWebApp() {
  type TelegramHostApp = {
    ready?: () => void;
    expand?: () => void;
    requestFullscreen?: () => void;
    platform?: string;
  };
  const telegram = (window as Window & { Telegram?: { WebApp?: TelegramHostApp } }).Telegram?.WebApp;
  if (!telegram) return;

  telegram.ready?.();
  const mobilePlatforms = new Set(['android', 'ios']);
  const isDesktop = telegram.platform
    ? !mobilePlatforms.has(telegram.platform)
    : window.matchMedia('(pointer: fine)').matches;
  if (isDesktop && telegram.requestFullscreen) {
    telegram.expand?.();
    telegram.requestFullscreen?.();
  }
}

void loadBridge().then(() => {
  initializeTelegramWebApp();
  createRoot(document.getElementById('root')!).render(<App />);
});

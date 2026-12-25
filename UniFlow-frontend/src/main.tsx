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
    isFullscreen?: boolean;
    isVersionAtLeast?: (version: string) => boolean;
  };
  const telegram = (window as Window & { Telegram?: { WebApp?: TelegramHostApp } }).Telegram?.WebApp;
  if (!telegram) return;

  telegram.ready?.();
  const desktopPlatforms = new Set(['tdesktop', 'macos', 'web', 'weba', 'webk']);
  const isDesktop = desktopPlatforms.has(telegram.platform ?? '') || window.matchMedia('(pointer: fine)').matches;
  const supportsFullscreen = telegram.isVersionAtLeast?.('8.0') ?? Boolean(telegram.requestFullscreen);
  if (isDesktop && supportsFullscreen && !telegram.isFullscreen) {
    telegram.expand?.();
    telegram.requestFullscreen?.();
  }
}

void loadBridge().then(() => {
  initializeTelegramWebApp();
  createRoot(document.getElementById('root')!).render(<App />);
});

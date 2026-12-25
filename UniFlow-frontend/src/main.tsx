import { ThemeProvider } from './shared/theme';
import './shared/ui/design-tokens.css';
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
    requestFullscreen?: () => void | Promise<void>;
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
    void Promise.resolve(telegram.requestFullscreen()).catch(() => undefined);
  }
}

// Render the app before loading or calling host APIs. Telegram's bridge can be
// unavailable in a desktop client, and a rejected fullscreen request must not
// prevent React from mounting.
createRoot(document.getElementById('root')!).render(<ThemeProvider><App /></ThemeProvider>);

void loadBridge().then(() => {
  try {
    initializeTelegramWebApp();
  } catch {
    // WebApp chrome is optional; the application remains usable without it.
  }
});

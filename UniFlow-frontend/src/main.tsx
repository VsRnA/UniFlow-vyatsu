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

void loadBridge().then(() => {
  createRoot(document.getElementById('root')!).render(<App />);
});

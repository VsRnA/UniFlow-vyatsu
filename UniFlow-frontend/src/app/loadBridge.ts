type TelegramHost = {
  Telegram?: { WebApp?: {
    platform?: string;
    ready?: () => void;
    expand?: () => void;
    requestFullscreen?: () => void | Promise<void>;
  } };
  TelegramWebviewProxy?: { postEvent: (name: string, data: string) => void };
  external?: External & { notify?: (payload: string) => void };
};

function isDesktop(host: Window, platform?: string | null) {
  if (!platform || platform === 'unknown') return host.matchMedia('(pointer: fine)').matches;
  return !['android', 'android_x', 'ios'].includes(platform);
}

function requestNativeFullscreen(host: TelegramHost) {
  const eventType = 'web_app_request_fullscreen';
  if (host.TelegramWebviewProxy?.postEvent) {
    host.TelegramWebviewProxy.postEvent(eventType, '{}');
    return true;
  }
  if (host.external?.notify) {
    host.external.notify(JSON.stringify({ eventType, eventData: {} }));
    return true;
  }
  return false;
}

export function loadBridge(host: Window & TelegramHost = window) {
  const params = new URLSearchParams(host.location.hash.slice(1));
  const script = host.document.createElement('script');
  if (params.has('WebAppData')) {
    script.src = 'https://st.max.ru/js/max-web-app.js';
    host.document.head.appendChild(script);
    return;
  }
  if (!params.has('tgWebAppData')) return;

  const platform = params.get('tgWebAppPlatform');
  let requested = false;
  function initialize() {
    const app = host.Telegram?.WebApp;
    try {
      app?.ready?.();
      if (requested || !isDesktop(host, app?.platform || platform)) return;
      if (app?.requestFullscreen) {
        app.expand?.();
        void Promise.resolve(app.requestFullscreen()).catch(() => undefined);
        requested = true;
      } else {
        requested = requestNativeFullscreen(host);
      }
    } catch {
      // Older clients may expose the method but reject fullscreen.
    }
  }

  // A slow SDK must still receive ready() once it loads.
  const timeout = host.setTimeout(initialize, 4000);
  const finish = () => {
    host.clearTimeout(timeout);
    initialize();
  };
  script.src = 'https://telegram.org/js/telegram-web-app.js';
  script.onload = finish;
  script.onerror = finish;
  host.document.head.appendChild(script);
}

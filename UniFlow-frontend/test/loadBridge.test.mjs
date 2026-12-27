import test from 'node:test';
import assert from 'node:assert/strict';
import { loadBridge } from '../src/app/loadBridge.ts';

function telegramWindow(platform) {
  const script = {};
  const calls = [];
  const host = {
    location: { hash: '#tgWebAppData=test&tgWebAppPlatform=' + platform },
    document: { createElement: () => script, head: { appendChild() {} } },
    setTimeout(callback) { host.timeout = callback; },
    clearTimeout() { delete host.timeout; },
  };
  const app = {
    ready: () => calls.push('ready'),
    expand: () => calls.push('expand'),
    requestFullscreen: () => calls.push('fullscreen'),
  };
  return { host, script, calls, app };
}

test('Telegram macOS запрашивает полный экран даже при поздней загрузке SDK', () => {
  const { host, script, calls, app } = telegramWindow('macos');
  loadBridge(host);
  host.timeout();
  host.Telegram = { WebApp: app };
  script.onload();
  assert.deepEqual(calls, ['ready', 'expand', 'fullscreen']);
});

test('Telegram Desktop отправляет запрос через native bridge один раз при задержке SDK', () => {
  const { host, script, calls, app } = telegramWindow('tdesktop');
  host.external = { notify: data => calls.push(JSON.parse(data).eventType) };
  loadBridge(host);
  host.timeout();
  host.Telegram = { WebApp: app };
  script.onload();
  assert.deepEqual(calls, ['web_app_request_fullscreen', 'ready']);
});

test('При недоступности SDK используется TelegramWebviewProxy', () => {
  const { host, script, calls } = telegramWindow('macos');
  host.TelegramWebviewProxy = { postEvent: name => calls.push(name) };
  loadBridge(host);
  script.onerror();
  assert.deepEqual(calls, ['web_app_request_fullscreen']);
});

test('На мобильных клиентах Telegram полноэкранный режим не запрашивается', () => {
  for (const platform of ['ios', 'android', 'android_x']) {
    const { host, script, calls, app } = telegramWindow(platform);
    host.TelegramWebviewProxy = { postEvent: name => calls.push(name) };
    loadBridge(host);
    host.timeout();
    host.Telegram = { WebApp: app };
    script.onload();
    assert.deepEqual(calls, ['ready']);
  }
});

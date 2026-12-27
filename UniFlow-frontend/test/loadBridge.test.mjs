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

test('HTML starts only the SDK download that loadBridge will use', async () => {
  const { readFile } = await import('node:fs/promises');
  const { runInNewContext } = await import('node:vm');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const source = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const hash of ['', '#WebAppData=test', '#tgWebAppData=test']) {
    const elements = [];
    const host = {
      location: { hash },
      document: { createElement: tag => ({ tag }), head: { appendChild: element => elements.push(element) } },
      setTimeout() {},
    };
    runInNewContext(source, { ...host, URLSearchParams });
    loadBridge(host);
    if (!hash) {
      assert.equal(elements.length, 0);
      continue;
    }
    const [link, script] = elements;
    assert.equal(elements.length, 2);
    assert.equal(link.rel, 'preload');
    assert.equal(link.as, 'script');
    assert.equal(link.href, script.src);
    assert.equal(new URL(link.href).hostname, hash.startsWith('#tg') ? 'telegram.org' : 'st.max.ru');
  }
});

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

async function startHtml(hash, overrides = {}) {
  const { readFile } = await import('node:fs/promises');
  const { runInNewContext } = await import('node:vm');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const source = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const elements = [];
  const host = {
    location: { hash },
    document: { createElement: tag => ({ tag }), head: { appendChild: element => elements.push(element) } },
    setTimeout(callback) { host.timeout = callback; },
    addEventListener(event, callback) { host[event] = callback; },
    ...overrides,
  };
  runInNewContext(source, { ...host, window: host, URLSearchParams });
  return { elements, host };
}

test('обычная страница не загружает SDK, Telegram использует предварительную загрузку', async () => {
  for (const hash of ['', '#tgWebAppData=test']) {
    const { host, elements } = await startHtml(hash);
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
    assert.equal(new URL(link.href).hostname, 'telegram.org');
  }
});

test('MAX получает ready до React и повторно при восстановлении из кеша страницы', async () => {
  const { host, elements } = await startHtml('#WebAppData=test');
  const [script] = elements;
  assert.equal(script.src, 'https://st.max.ru/js/max-web-app.js');
  assert.equal(script.async, true);
  let ready = 0;
  host.WebApp = { ready() { ready++; } };
  script.onload();
  assert.equal(ready, 1);
  loadBridge(host);
  host.timeout();
  host.pageshow({ persisted: false });
  assert.equal(elements.length, 1);
  assert.equal(ready, 1);
  host.pageshow({ persisted: true });
  assert.equal(ready, 2);
});

test('MAX Desktop получает одно событие при медленной загрузке SDK', async () => {
  const calls = [];
  const { host, elements } = await startHtml('#WebAppData=private', {
    WebViewHandler: { postEvent: (...args) => calls.push(args) },
  });
  host.timeout();
  host.WebApp = { ready() { calls.push('duplicate'); } };
  elements[0].onload();
  assert.deepEqual(calls, [['WebAppReady', '{}']]);
});

test('MAX Web получает только событие готовности, если SDK недоступен', async () => {
  const calls = [];
  const { host, elements } = await startHtml('#WebAppData=private', {
    parent: { postMessage: (data) => calls.push(JSON.parse(data)) },
  });
  elements[0].onerror();
  host.timeout();
  assert.deepEqual(calls, [{ type: 'WebAppReady' }]);
});

test('поздно загруженный SDK MAX вызывает ready, если нативный мост недоступен', async () => {
  const { host, elements } = await startHtml('#WebAppData=test');
  host.timeout();
  let ready = 0;
  host.WebApp = { ready() { ready++; } };
  elements[0].onload();
  assert.equal(ready, 1);
});

test('MAX доставляет событие в поздний нативный мост после тихого сбоя ready()', async () => {
  const calls = [];
  const { host, elements } = await startHtml('#WebAppData=test');
  host.WebApp = { ready() {} };
  elements[0].onload();
  host.WebViewHandler = { postEvent: (...args) => calls.push(args) };
  host.timeout();
  host.timeout();
  assert.deepEqual(calls, [['WebAppReady', '{}']]);
});

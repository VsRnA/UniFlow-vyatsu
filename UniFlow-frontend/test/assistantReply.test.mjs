import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { default: AssistantMarkdown } = await vite.ssrLoadModule('/src/pages/workspace/ui/AssistantMarkdown.tsx');

const { AssistantResources } = await vite.ssrLoadModule('/src/pages/workspace/ui/AssistantResources.tsx');

function render(text, links = true) {
  return renderToStaticMarkup(createElement(AssistantMarkdown, { links }, text));
}

test('Ответ сохраняет переносы и отображает разметку, таблицы и код', () => {
  const html = render('## Тема\n\n**Важно**\nТекст\n\n- один\n- два\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n```js\na < b\n```');
  assert.match(html, /<h2>Тема<\/h2>/);
  assert.match(html, /<strong>Важно<\/strong><br\/>/);
  assert.match(html, /<li>два<\/li>/);
  assert.match(html, /<td>2<\/td>/);
  assert.match(html, /<pre><code class="language-js">a &lt; b/);
});

test('Формулы отображаются в строке и отдельным блоком', () => {
  const html = render('$x^2$\n\n$$\ny=2\n$$');
  assert.match(html, /class="katex"/);
  assert.match(html, /class="katex-display"/);
  assert.doesNotMatch(html, /katex-error/);
});

test('Чат разрешает только веб-ссылки, конспект оставляет подписи', () => {
  const text = '[Курс](https://example.org) [тест](javascript:alert) ![рисунок](https://example.org/img) <iframe></iframe>';
  const html = render(text);
  assert.match(html, /href="https:\/\/example.org" target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /javascript:|<img|<iframe|href=""/);
  const summary = render(text, false);
  assert.match(summary, /Курс/);
  assert.doesNotMatch(summary, /<a /);
});

const source = { resource_id: '1', title: 'Лекция', url: 'https://example.org/lecture' };
const result = { resource_id: '2', title: 'Практика', url: 'https://example.org/practice' };

test('Ресурсы выводятся один раз, с названием и ссылкой из источника', () => {
  const duplicate = { resource_id: '1', title: 'Копия', url: 'https://example.org/copy' };
  const reply = { sources: [source, source], results: [result, duplicate, result] };
  const html = renderToStaticMarkup(createElement(AssistantResources, { reply }));
  assert.deepEqual(html.match(/<strong>.*?<\/strong>/g), ['<strong>Источник: [Лекция]</strong>', '<strong>[Практика]</strong>']);
  assert.ok(html.includes(`href="${source.url}"`));
  assert.ok(!html.includes(duplicate.url));
});

test('Без источников показываются результаты в исходном порядке без пометок', () => {
  const reply = { sources: [], results: [result, source] };
  const html = renderToStaticMarkup(createElement(AssistantResources, { reply }));
  assert.deepEqual(html.match(/<strong>.*?<\/strong>/g), ['<strong>[Практика]</strong>', '<strong>[Лекция]</strong>']);
});

test('Ссылка показывает только название в скобках, URL остаётся в href', () => {
  const url = 'https://new.vyatsu.ru/admission/admission_faq/';
  const reply = { sources: [], results: [{ resource_id: 'faq', title: 'Вопросы поступающих', url }] };
  const html = renderToStaticMarkup(createElement(AssistantResources, { reply }));
  assert.ok(html.includes(`href="${url}"`));
  assert.equal(html.replace(/<[^>]+>/g, ''), '[Вопросы поступающих]');
});

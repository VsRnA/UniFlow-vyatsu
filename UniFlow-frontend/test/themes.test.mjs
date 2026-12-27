import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const tokens = readFileSync(new URL('../src/shared/ui/design-tokens.css', import.meta.url), 'utf8');
const [light, dark] = tokens.split('[data-uf-theme="dark"]');

function colors(source) {
  return Object.fromEntries([...source.matchAll(/--uf-color-([\w-]+):\s*#([\da-f]{3,6});/gi)]
    .map(([, name, value]) => [name, value]));
}

function luminance(hex) {
  const full = hex.length === 3 ? hex.replace(/./g, '$&$&') : hex;
  const [r, g, b] = full.match(/../g).map(channel => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

for (const [mode, palette] of [['Light', colors(light)], ['Dark', { ...colors(light), ...colors(dark) }]]) {
  function check(text, background, minimum = 4.5) {
    const a = luminance(palette[text]);
    const b = luminance(palette[background]);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(ratio >= minimum, mode + ' ' + text + ' / ' + background + ' = ' + ratio);
  }

  test(mode + ' · подписи, инициалы, кнопки и номера вопросов', () => {
    for (const surface of ['surface-primary', 'surface-secondary']) {
      check('text-primary', surface);
      check('text-secondary', surface);
      check('text-accent', surface);
    }
    check('text-accent', 'brand-subtle');
    check('text-primary', 'button-secondary');
    check('text-inverse', 'button-primary');
    check('text-warning', 'surface-warning');
    check('text-success', 'surface-success');
    check('text-error', 'surface-error');
  });

  test(mode + ' · сегменты диаграммы посещаемости', () => {
    for (const status of ['success', 'warning', 'error', 'secondary']) {
      check('text-' + status, 'border-secondary', 3);
      check('text-' + status, 'surface-secondary', 3);
    }
  });
}

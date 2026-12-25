import { createHmac } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

assert.equal(process.env.COMPOSE_PROJECT_NAME, 'uniflow-demo');
const local = readFileSync(new URL('./vk/.env', import.meta.url), 'utf8');
const secret = /^VK_APP_SECRET=([a-f0-9]{96})$/m.exec(local)?.[1];
assert.ok(secret, 'Нужен сгенерированный ключ тестового провайдера');
const address = execFileSync('docker', ['compose', 'port', 'frontend', '80'], { encoding: 'utf8' }).trim();
assert.match(address, /^127\.0\.0\.1:\d+$/);
const timestamp = Math.floor(Date.now() / 1000);
for (const [index, account] of ['anna', 'teacher', 'control', 'leader'].entries()) {
  const params = new URLSearchParams({
    vk_app_id: '12345678',
    vk_ts: String(timestamp),
    vk_user_id: String(1111 + index),
  });
  params.set('sign', createHmac('sha256', secret).update(params.toString()).digest('base64url'));
  console.log(account + '@demo.example.org', 'http://' + address + '/?' + params);
}

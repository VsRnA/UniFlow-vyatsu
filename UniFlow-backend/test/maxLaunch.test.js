import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import config from '#config/config.js';
import verifyProviderLaunch from '#services/verifyProviderLaunch.js';

test('MAX checks launch age again when the user submits the form', (t) => {
  const token = 'test-max-token';
  const timestamp = 1800000000;
  let now = timestamp;
  t.mock.method(Date, 'now', () => now * 1000);
  const { maxBotToken, maxApplicationId } = config;
  t.after(() => Object.assign(config, { maxBotToken, maxApplicationId }));
  Object.assign(config, { maxBotToken: token, maxApplicationId: 'test-max' });

  const user = JSON.stringify({ id: 123, first_name: 'Тест + MAX' });
  const key = createHmac('sha256', 'WebAppData').update(token).digest();
  const hash = createHmac('sha256', key).update(`auth_date=${timestamp}\nuser=${user}`).digest('hex');
  const data = new URLSearchParams({ user, auth_date: String(timestamp), hash }).toString();
  const verify = (launchData) => verifyProviderLaunch({ provider: 'max', launchData });
  const identity = { applicationId: 'test-max', externalUserId: '123' };

  for (const launch of [data, 'WebAppData=' + encodeURIComponent(data) + '&WebAppPlatform=web']) {
    now = timestamp;
    assert.deepEqual(verify(launch), identity);
    now += 300;
    assert.deepEqual(verify(launch), identity);
    now += 1;
    assert.throws(() => verify(launch), { code: 'ERR_LAUNCH_EXPIRED', statusCode: 401 });
    assert.throws(() => verify(launch.replace(hash, '0'.repeat(64))), { code: 'ERR_UNAUTHORIZED' });
  }
});

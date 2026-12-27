import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError } from '../src/shared/api/client.ts';
import { needsRelaunch } from '../src/features/bot-auth/model/launchError.ts';

test('ошибки запуска старого и нового API требуют перезапуска мини-приложения', () => {
  assert.ok(needsRelaunch(new ApiError(401, {
    code: 'ERR_UNAUTHORIZED', message: 'Данные запуска платформы недействительны или устарели',
  })));
  assert.ok(needsRelaunch(new ApiError(401, { code: 'ERR_LAUNCH_EXPIRED' })));
});

test('привязка и проверка кода не требуют перезапуска', () => {
  assert.equal(needsRelaunch(new ApiError(401, { message: 'Аккаунт канала не привязан к UniFlow' })), false);
  assert.equal(needsRelaunch(new ApiError(400, { message: 'Код недействителен или срок его действия истёк' })), false);
});

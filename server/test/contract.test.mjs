// App và máy chủ phải thống nhất: model được dùng, đường dẫn.
import assert from 'node:assert/strict';
import test from 'node:test';
import { MODELS as APP_MODELS } from '../../src/domain/settings/settings.ts';
import { PROXY_PATH, REGISTER_PATH } from '../../src/infra/ai/contract.ts';
import { handle, MODELS } from '../src/handler.ts';

test('cùng danh sách model', () => {
  assert.deepEqual([...MODELS].sort(), [...APP_MODELS].sort());
});

test('máy chủ nghe đúng các đường dẫn app gọi', async (t) => {
  t.mock.method(console, 'error', () => {});
  for (const path of [PROXY_PATH, REGISTER_PATH]) {
    assert.notEqual((await handle(new Request(`https://p.test${path}`, { method: 'POST' }), {})).status, 404, path);
  }
});

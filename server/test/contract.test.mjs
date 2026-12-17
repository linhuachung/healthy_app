// App và máy chủ phải thống nhất: model được dùng, số ảnh tối đa, đường dẫn.
import assert from 'node:assert/strict';
import test from 'node:test';
import { MODELS as APP_MODELS } from '../../src/domain/settings/settings.ts';
import { MAX_IMAGES as APP_MAX_IMAGES, PROXY_PATH } from '../../src/infra/ai/contract.ts';
import { handle, MAX_IMAGES, MODELS } from '../src/handler.ts';

test('cùng danh sách model và cùng giới hạn ảnh', () => {
  assert.deepEqual([...MODELS].sort(), [...APP_MODELS].sort());
  assert.equal(MAX_IMAGES, APP_MAX_IMAGES);
});

test('máy chủ nghe đúng đường dẫn app gọi', async () => {
  const response = await handle(new Request(`https://p.test${PROXY_PATH}`, { method: 'POST' }), { ACCESS_CODES: 'a', ANTHROPIC_API_KEY: 'k' });
  assert.notEqual(response.status, 404);
});

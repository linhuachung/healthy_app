import assert from 'node:assert/strict';
import test from 'node:test';
import { handle } from '../src/handler.ts';

const env = { ANTHROPIC_API_KEY: 'server-key', ACCESS_CODES: 'alice, bob' };
const input = { prompt: 'p', images: ['QUJD'], schema: { type: 'object' }, model: 'claude-sonnet-5-5' };
const ask = (body, code = 'bob', url = 'https://x.test/v1/analyze') =>
  new Request(url, { method: 'POST', headers: { authorization: `Bearer ${code}` }, body: typeof body === 'string' ? body : JSON.stringify(body) });

const never = () => assert.fail('không được gọi Claude');

test('sai mã truy cập hoặc sai đường dẫn thì không gọi Claude', async () => {
  assert.equal((await handle(ask(input, 'eve'), env, never)).status, 401);
  assert.equal((await handle(ask(input, ''), env, never)).status, 401);
  assert.equal((await handle(ask(input, 'bob', 'https://x.test/other'), env, never)).status, 404);
});

test('yêu cầu lạ bị chặn', async () => {
  for (const bad of [{ ...input, model: 'claude-fable-5-2' }, { ...input, images: Array(5).fill('a') }, { ...input, prompt: '' }, 'không phải json']) {
    assert.equal((await handle(ask(bad), env, never)).status, 400);
  }
});

test('quá giới hạn thì trả 429', async () => {
  const limited = { ...env, LIMITER: { limit: async () => ({ success: false }) } };
  assert.equal((await handle(ask(input), limited, never)).status, 429);
});

test('chuyển đúng yêu cầu, dùng khóa của máy chủ', async () => {
  let sent;
  const reply = { stop_reason: 'end_turn', content: [{ type: 'text', text: '{}' }] };
  const response = await handle(ask(input), env, async (key, params) => ((sent = { key, params }), reply));
  assert.deepEqual(await response.json(), reply);
  assert.equal(sent.key, 'server-key');
  assert.equal(sent.params.messages[0].content[0].source.data, 'QUJD');
  assert.equal(sent.params.output_config.format.type, 'json_schema');
});

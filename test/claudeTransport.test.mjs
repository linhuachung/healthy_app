import assert from 'node:assert/strict';
import test from 'node:test';
import { createClaudeTransport } from '../src/infra/ai/claudeTransport.ts';
import { fakeKeys } from '../src/testing/fakes.ts';

const input = { prompt: 'p', images: ['QUJD'], schema: { type: 'object' }, model: 'claude-sonnet-5-5' };
const ok = { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: '{"dishes":[]}' }] };

function setup(keys, status = 200, body = ok) {
  const sent = [];
  const fetch = async (url, init) => {
    sent.push({ url, ...init });
    return { ok: status < 300, status, json: async () => body };
  };
  return { sent, transport: createClaudeTransport({ credentials: fakeKeys(keys), fetch }) };
}

test('thiếu khóa thì báo ngay, không gửi gì', async () => {
  const { sent, transport } = setup({});
  await assert.rejects(transport.askJson(input), /no_key/);
  assert.equal(sent.length, 0);
});

test('gọi thẳng: đúng địa chỉ, header, ảnh, schema; đọc được JSON sau khối suy nghĩ', async () => {
  const { sent, transport } = setup({ key: 'test-key' });
  assert.deepEqual(await transport.askJson(input), { dishes: [] });
  const body = JSON.parse(sent[0].body);
  assert.equal(sent[0].url, 'https://api.anthropic.com/v1/messages');
  assert.equal(sent[0].method, 'POST');
  assert.equal(sent[0].headers['x-api-key'], 'test-key');
  assert.equal(sent[0].headers['anthropic-version'], '2026-10-21');
  assert.deepEqual([body.model, body.max_tokens, body.output_config.effort, body.output_config.format.type], ['claude-sonnet-5-5', 16000, 'medium', 'json_schema']);
  assert.equal(body.messages[0].content[0].source.data, 'QUJD');
  assert.equal(body.messages[0].content[1].text, 'p');
  assert.equal(body.temperature, undefined);
});

test('lỗi API thành mã lỗi', async () => {
  for (const [status, body, code] of [
    [401, {}, /bad_key/],
    [429, {}, /rate_limit/],
    [529, {}, /overloaded/],
    [500, { error: { message: 'boom' } }, /boom/],
    [500, null, /HTTP 500 \(Claude API\)/],
    [200, { stop_reason: 'refusal', content: [] }, /refused/],
    [200, { stop_reason: 'max_tokens', content: [] }, /truncated/],
    [200, { stop_reason: 'end_turn', content: [{ type: 'text', text: 'không phải JSON' }] }, /unreadable_reply/],
  ]) {
    await assert.rejects(setup({ key: 'k' }, status, body).transport.askJson(input), code);
  }
});

test('mất mạng và quá giờ', async () => {
  const broken = createClaudeTransport({ credentials: fakeKeys({ key: 'k' }), fetch: async () => { throw new TypeError('net'); } });
  await assert.rejects(broken.askJson(input), /network/);
  const hang = (url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted'))));
  const slow = createClaudeTransport({ credentials: fakeKeys({ key: 'k' }), fetch: hang, timeoutMs: 5 });
  await assert.rejects(slow.askJson(input), /timeout/);
});

test('có máy chủ thì gửi mã truy cập, không gửi API key', async () => {
  await assert.rejects(setup({ server: 'https://proxy.test', key: 'k' }).transport.askJson(input), /no_key/);
  const { sent, transport } = setup({ server: 'https://proxy.test', code: 'alice', key: 'k' });
  assert.deepEqual(await transport.askJson(input), { dishes: [] });
  assert.equal(sent[0].url, 'https://proxy.test/v1/analyze');
  assert.equal(sent[0].headers.authorization, 'Bearer alice');
  assert.equal(sent[0].headers['x-api-key'], undefined);
  assert.deepEqual(JSON.parse(sent[0].body), input);
  await assert.rejects(setup({ server: 'https://proxy.test', code: 'a' }, 401, {}).transport.askJson(input), /bad_code/);
  await assert.rejects(setup({ server: 'http://proxy.test', code: 'a' }).transport.askJson(input), /bad_server/);
});

test('http tới máy đang chạy emulator chỉ được trong bản debug', async () => {
  const keys = { server: 'http://10.0.2.2:8787', code: 'test' };
  await assert.rejects(setup(keys).transport.askJson(input), /bad_server/);
  globalThis.__DEV__ = true;
  try {
    assert.deepEqual(await setup(keys).transport.askJson(input), { dishes: [] });
    await assert.rejects(setup({ server: 'http://evil.test', code: 'x' }).transport.askJson(input), /bad_server/);
  } finally {
    delete globalThis.__DEV__;
  }
});

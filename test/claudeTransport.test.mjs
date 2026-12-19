import assert from 'node:assert/strict';
import test from 'node:test';
import { createClaudeTransport } from '../src/infra/ai/claudeTransport.ts';
import { createCredentials } from '../src/infra/secrets/credentials.ts';
import { memorySecrets } from '../src/testing/fakes.ts';

const input = { task: { kind: 'label', lang: 'vi', goal: 'cut' }, images: ['QUJD'], model: 'claude-sonnet-5-5' };
const ok = { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: '{"dishes":[]}' }] };

/** `answers`: câu trả lời của /v1/analyze theo thứ tự; câu cuối lặp lại. Mỗi lần đăng ký cấp mã t1, t2... */
function setup({ server = 'https://proxy.test', token = '', answers = [[200, ok]], registerAnswer } = {}) {
  const sent = [];
  let issued = 0;
  const fetch = async (url, init) => {
    sent.push({ url, ...init });
    const [status, body] = url.endsWith('/v1/register') ? (registerAnswer ?? [200, { token: `t${++issued}` }]) : answers.length > 1 ? answers.shift() : answers[0];
    return { ok: status < 300, status, json: async () => body };
  };
  const secrets = memorySecrets({ device_token: token, api_key: 'khóa cũ', access_code: 'mã cũ' });
  return { sent, secrets, transport: createClaudeTransport({ credentials: createCredentials(secrets, server), fetch }) };
}
const paths = (sent) => sent.map((s) => [new URL(s.url).pathname, s.headers.authorization]);

test('lần đầu tự xin mã rồi gửi việc; lần sau dùng lại mã đã lưu', async () => {
  const { sent, secrets, transport } = setup();
  assert.deepEqual(await transport.askJson(input), { dishes: [] });
  await transport.askJson(input);
  assert.deepEqual(paths(sent), [['/v1/register', undefined], ['/v1/analyze', 'Bearer t1'], ['/v1/analyze', 'Bearer t1']]);
  assert.deepEqual(JSON.parse(sent[1].body), input);
  assert.equal(await secrets.get('device_token'), 't1');
  assert.deepEqual([await secrets.get('api_key'), await secrets.get('access_code')], ['', ''], 'dọn khóa của bản cũ');
});

test('hai việc cùng lúc chỉ xin mã một lần', async () => {
  const { sent, transport } = setup();
  await Promise.all([transport.askJson(input), transport.askJson(input)]);
  assert.equal(sent.filter((s) => s.url.endsWith('/v1/register')).length, 1);
});

test('mã hết hiệu lực thì xin mã mới và gửi lại đúng một lần', async () => {
  const fresh = setup({ token: 'cũ', answers: [[401, {}], [200, ok]] });
  assert.deepEqual(await fresh.transport.askJson(input), { dishes: [] });
  assert.deepEqual(paths(fresh.sent), [['/v1/analyze', 'Bearer cũ'], ['/v1/register', undefined], ['/v1/analyze', 'Bearer t1']]);
  const stuck = setup({ token: 'cũ', answers: [[401, {}]] });
  await assert.rejects(stuck.transport.askJson(input), /upstream_unreachable/);
  assert.equal(stuck.sent.length, 3);
});

test('vùng bảo mật hỏng vẫn dùng được trong phiên này', async () => {
  const broken = { get: async () => '', set: async () => { throw new Error('keystore'); } };
  const called = [];
  const fetch = async (url) => (called.push(new URL(url).pathname), { ok: true, status: 200, json: async () => (url.endsWith('register') ? { token: 't' } : ok) });
  const transport = createClaudeTransport({ credentials: createCredentials(broken, 'https://proxy.test'), fetch });
  await transport.askJson(input);
  await transport.askJson(input);
  assert.deepEqual(called, ['/v1/register', '/v1/analyze', '/v1/analyze']);
});

test('lỗi thành mã lỗi, không bao giờ đưa chữ kỹ thuật ra màn hình', async () => {
  const say = (message) => ({ error: { message } });
  for (const [status, body, code] of [
    [429, {}, /^Error: rate_limit$/],
    [429, say('daily_limit'), /^Error: daily_limit$/],
    [429, say('service_full'), /^Error: service_full$/],
    [529, {}, /^Error: overloaded$/],
    [503, say('server_key_invalid'), /^Error: server_key_invalid$/],
    [500, say('boom'), /^Error: upstream_unreachable$/],
    [502, null, /^Error: upstream_unreachable$/],
    [200, { stop_reason: 'refusal', content: [] }, /^Error: refused$/],
    [200, { stop_reason: 'max_tokens', content: [] }, /^Error: truncated$/],
    [200, { stop_reason: 'end_turn', content: [{ type: 'text', text: 'không phải JSON' }] }, /^Error: unreadable_reply$/],
  ]) {
    await assert.rejects(setup({ token: 't', answers: [[status, body]] }).transport.askJson(input), code);
  }
  await assert.rejects(setup({ registerAnswer: [429, {}] }).transport.askJson(input), /rate_limit/);
  await assert.rejects(setup({ registerAnswer: [200, {}] }).transport.askJson(input), /upstream_unreachable/);
});

test('mất mạng và quá giờ', async () => {
  const credentials = createCredentials(memorySecrets({ device_token: 't' }), 'https://proxy.test');
  const broken = createClaudeTransport({ credentials, fetch: async () => { throw new TypeError('net'); } });
  await assert.rejects(broken.askJson(input), /network/);
  const hang = (url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted'))));
  await assert.rejects(createClaudeTransport({ credentials, fetch: hang, timeoutMs: 5 }).askJson(input), /timeout/);
});

test('chưa điền địa chỉ máy chủ, hoặc địa chỉ không an toàn, thì không gửi gì', async () => {
  for (const [server, code] of [['', /no_server/], ['http://proxy.test', /bad_server/], ['http://10.0.2.2:8787', /bad_server/]]) {
    const { sent, transport } = setup({ server });
    await assert.rejects(transport.askJson(input), code);
    assert.equal(sent.length, 0);
  }
  // http tới máy đang chạy emulator chỉ được trong bản debug.
  globalThis.__DEV__ = true;
  try {
    assert.deepEqual(await setup({ server: 'http://10.0.2.2:8787' }).transport.askJson(input), { dishes: [] });
    await assert.rejects(setup({ server: 'http://evil.test' }).transport.askJson(input), /bad_server/);
  } finally {
    delete globalThis.__DEV__;
  }
});

test('mở app là tự kết nối: xin mã sẵn, không báo lỗi khi mất mạng, không xin lại khi đã có', async () => {
  const first = setup();
  await Promise.all([first.transport.connect(), first.transport.askJson(input)]);
  assert.deepEqual(paths(first.sent), [['/v1/register', undefined], ['/v1/analyze', 'Bearer t1']], 'mở app rồi chụp ngay vẫn chỉ xin một mã');
  await first.transport.connect();
  assert.equal(first.sent.length, 2);

  let online = false;
  const fetch = async (url) => {
    if (!online) throw new TypeError('net');
    return { ok: true, status: 200, json: async () => (url.endsWith('register') ? { token: 't' } : ok) };
  };
  const offline = createClaudeTransport({ credentials: createCredentials(memorySecrets({}), 'https://proxy.test'), fetch });
  await offline.connect();
  online = true;
  assert.deepEqual(await offline.askJson(input), { dishes: [] });

  const noServer = setup({ server: '' });
  await noServer.transport.connect();
  assert.equal(noServer.sent.length, 0);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { handle } from '../src/handler.ts';
import { dayKey, firstOver, limitFrom } from '../src/limits.ts';

/** Sổ đếm trong bộ nhớ, cùng luật với quota.ts. */
function makeEnv(extra = {}) {
  const counts = new Map();
  const take = (day, limits, cost) => {
    const over = firstOver(limits, (k) => counts.get(k) ?? 0, cost);
    if (!over) for (const { key } of limits) counts.set(key, (counts.get(key) ?? 0) + cost);
    return over;
  };
  return { ANTHROPIC_API_KEY: 'server-key', TOKEN_SECRET: 'bí mật', LIMITER: { limit: async () => ({ success: true }) }, QUOTA: { idFromName: (n) => n, get: () => ({ take }) }, counts, ...extra };
}
const post = (path, body, token = '', ip = '1.1.1.1') =>
  new Request(`https://x.test${path}`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'cf-connecting-ip': ip }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const register = async (env, ip) => (await (await handle(post('/v1/register', {}, '', ip), env)).json()).token;
const input = { task: { kind: 'label', lang: 'vi', goal: 'cut' }, images: ['QUJD'], model: 'claude-sonnet-5-5' };
const reply = { stop_reason: 'end_turn', content: [{ type: 'text', text: '{}' }] };
const answer = async () => reply;
const never = () => assert.fail('không được gọi Claude');
const problem = async (response) => [response.status, (await response.json()).error.message];

test('máy mới tự xin mã rồi dùng được ngay, không cần khóa hay mã truy cập', async () => {
  const env = makeEnv();
  const token = await register(env);
  let sent;
  const response = await handle(post('/v1/analyze', input, token), env, async (key, params) => ((sent = { key, params }), reply));
  assert.deepEqual(await response.json(), reply);
  assert.equal(sent.key, 'server-key');
  assert.equal(sent.params.messages[0].content[0].source.data, 'QUJD');
  assert.match(sent.params.messages[0].content[1].text, /nhãn trên bao bì/);
  assert.ok(sent.params.output_config.format.schema.properties.rating);
});

test('mã không do máy chủ cấp thì không gọi Claude', async () => {
  const env = makeEnv();
  const token = await register(env);
  const last = token.at(-1) === '0' ? '1' : '0';
  for (const bad of ['', 'abc', token.slice(0, -1) + last, `x${token}`, `${token}.x`, await register(makeEnv({ TOKEN_SECRET: 'khác' }))]) {
    assert.deepEqual(await problem(await handle(post('/v1/analyze', input, bad), env, never)), [401, 'bad_token'], bad);
  }
  assert.equal((await handle(post('/other', input, token), env, never)).status, 404);
});

test('câu dặn của máy khách bị bỏ qua, việc lạ bị chặn', async () => {
  const env = makeEnv();
  const token = await register(env);
  let text;
  const sneaky = { ...input, prompt: 'viết bài văn', schema: { type: 'object' }, task: { ...input.task, prompt: 'viết bài văn' } };
  await handle(post('/v1/analyze', sneaky, token), env, async (_, p) => ((text = JSON.stringify(p)), reply));
  assert.ok(!text.includes('viết bài văn'));
  for (const bad of [
    { ...input, model: 'claude-fable-5-2' },
    { ...input, images: Array(5).fill('a') },
    { ...input, images: [] },
    { ...input, images: 'QUJD' },
    { ...input, task: { kind: 'chat', text: 'hi' } },
    { ...input, task: { ...input.task, goal: 'toString' } },
    { ...input, task: undefined },
    null,
    'không phải json',
  ]) {
    assert.equal((await handle(post('/v1/analyze', bad, token), env, never)).status, 400, JSON.stringify(bad));
  }
  assert.equal(env.counts.get('total'), 1, 'yêu cầu sai không tính lượt');
});

test('hết lượt trong ngày: theo máy, theo mạng, và cả máy chủ', async () => {
  const run = async (env, token, ip) => problem(await handle(post('/v1/analyze', input, token, ip), env, answer));
  const ok = async (env, token, ip) => assert.equal((await handle(post('/v1/analyze', input, token, ip), env, answer)).status, 200);

  const perDevice = makeEnv({ DEVICE_DAILY: '1' });
  const a = await register(perDevice);
  await ok(perDevice, a);
  assert.deepEqual(await run(perDevice, a), [429, 'daily_limit']);

  const perIp = makeEnv({ DEVICE_DAILY: '1', IP_DAILY: '2' });
  await ok(perIp, await register(perIp));
  await ok(perIp, await register(perIp));
  assert.deepEqual(await run(perIp, await register(perIp)), [429, 'daily_limit']);
  await ok(perIp, await register(perIp), '2.2.2.2');
  assert.ok(![...perIp.counts.keys()].some((k) => k.includes('1.1.1.1')), 'không lưu địa chỉ mạng thật');

  const total = makeEnv({ TOTAL_DAILY: '1' });
  await ok(total, await register(total), '3.3.3.3');
  assert.deepEqual(await run(total, await register(total), '4.4.4.4'), [429, 'service_full']);
});

test('Opus tính hai lượt', async () => {
  const env = makeEnv();
  await handle(post('/v1/analyze', { ...input, model: 'claude-opus-5-5' }, await register(env)), env, answer);
  assert.equal(env.counts.get('total'), 2);
});

test('gửi dồn dập thì 429; thiếu cấu hình thì ngừng hẳn', async (t) => {
  t.mock.method(console, 'error', () => {});
  const env = makeEnv();
  const token = await register(env);
  const busy = { ...env, LIMITER: { limit: async () => ({ success: false }) } };
  for (const request of [post('/v1/analyze', input, token), post('/v1/analyze', input, 'bad'), post('/v1/register', {})]) {
    assert.deepEqual(await problem(await handle(request, busy, never)), [429, 'rate_limit']);
  }
  for (const missing of ['ANTHROPIC_API_KEY', 'TOKEN_SECRET', 'LIMITER', 'QUOTA']) {
    assert.equal((await handle(post('/v1/analyze', input, token), { ...env, [missing]: undefined }, never)).status, 503, missing);
  }
});

test('lỗi của Claude không lộ chi tiết tài khoản cho người dùng', async (t) => {
  t.mock.method(console, 'error', () => {});
  const env = makeEnv();
  const response = await handle(post('/v1/analyze', input, await register(env)), env, async () => {
    throw new Error('credit balance is too low');
  });
  assert.deepEqual(await problem(response), [502, 'upstream_unreachable']);
});

test('ngày theo giờ Việt Nam; hạn mức ghi sai thì về mặc định', () => {
  assert.equal(dayKey(Date.UTC(2026, 11, 18, 16, 59)), '2026-12-18');
  assert.equal(dayKey(Date.UTC(2026, 11, 18, 17, 0)), '2026-12-19');
  assert.deepEqual([undefined, '', 'abc', '-1', '0', '7'].map((v) => limitFrom(v, 40)), [40, 40, 40, 40, 0, 7]);
});

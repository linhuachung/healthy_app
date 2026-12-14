// Gói provider.ts với khóa giả và fetch giả để kiểm tra yêu cầu gửi đi.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const dir = mkdtempSync(join(tmpdir(), 'gymfood-'));
writeFileSync(join(dir, 'secret.js'), "export const getApiKey = async () => globalThis.__key ?? '';\nexport const getServerUrl = async () => globalThis.__server ?? '';\nexport const getAccessCode = async () => globalThis.__code ?? '';\n");
writeFileSync(join(dir, 'entry.js'), `export * from ${JSON.stringify(join(process.cwd(), 'src/ai/provider.ts'))};\n`);
const out = join(dir, 'provider.mjs');
execFileSync('npx', ['--yes', 'esbuild', join(dir, 'entry.js'), '--bundle', '--format=esm', `--outfile=${out}`, '--log-level=error', '--external:../secret'], { shell: process.platform === 'win32' });
const { readFileSync } = await import('node:fs');
writeFileSync(out, readFileSync(out, 'utf8').replace('"../secret"', '"./secret.js"'));
writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
const { askJson } = await import(pathToFileURL(out).href);

const input = { prompt: 'p', images: ['QUJD'], schema: { type: 'object' }, model: 'claude-sonnet-5-5' };
const reply = (status, body) => async (url, init) => {
  globalThis.__sent = { url, ...init };
  return { ok: status < 300, status, json: async () => body };
};

test('thiếu khóa thì báo ngay', async () => {
  globalThis.__key = '';
  await assert.rejects(askJson(input), /no_key/);
});

test('gửi đúng ảnh, khóa, schema và đọc được JSON sau khối suy nghĩ', async () => {
  globalThis.__key = 'test-key';
  globalThis.fetch = reply(200, { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: '{"dishes":[]}' }] });
  assert.deepEqual(await askJson(input), { dishes: [] });
  const sent = globalThis.__sent;
  const body = JSON.parse(sent.body);
  assert.equal(sent.url, 'https://api.anthropic.com/v1/messages');
  assert.equal(sent.headers['x-api-key'], 'test-key');
  assert.equal(body.output_config.format.type, 'json_schema');
  assert.equal(body.messages[0].content[0].source.data, 'QUJD');
  assert.equal(body.messages[0].content[1].text, 'p');
  assert.equal(body.temperature, undefined);
});

test('lỗi API thành câu dễ hiểu', async () => {
  globalThis.fetch = reply(401, {});
  await assert.rejects(askJson(input), /bad_key/);
  globalThis.fetch = reply(200, { stop_reason: 'refusal', content: [] });
  await assert.rejects(askJson(input), /refused/);
  globalThis.fetch = async () => { throw new TypeError('net'); };
  await assert.rejects(askJson(input), /network/);
});

test('có máy chủ thì gửi mã truy cập, không gửi API key', async () => {
  globalThis.__key = 'test-key';
  globalThis.__server = 'https://proxy.test';
  globalThis.__code = '';
  await assert.rejects(askJson(input), /no_key/);
  globalThis.__code = 'alice';
  globalThis.fetch = reply(200, { stop_reason: 'end_turn', content: [{ type: 'text', text: '{"dishes":[]}' }] });
  assert.deepEqual(await askJson(input), { dishes: [] });
  const sent = globalThis.__sent;
  assert.equal(sent.url, 'https://proxy.test/v1/analyze');
  assert.equal(sent.headers.authorization, 'Bearer alice');
  assert.equal(sent.headers['x-api-key'], undefined);
  assert.deepEqual(JSON.parse(sent.body), input);
  globalThis.fetch = reply(401, {});
  await assert.rejects(askJson(input), /bad_code/);
  globalThis.__server = 'http://proxy.test';
  await assert.rejects(askJson(input), /bad_server/);
});

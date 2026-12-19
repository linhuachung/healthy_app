// Đưa máy chủ AI lên và nối vào app, chạy lại bao nhiêu lần cũng được: `npm run setup` trong server/.
// API key do bạn dán thẳng vào ô hỏi của wrangler: script không đọc, không in, không lưu nó.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CONFIG = fileURLToPath(new URL('../src/config.ts', import.meta.url));
const cwd = fileURLToPath(new URL('.', import.meta.url));
const say = (text) => console.log(`\n=== ${text}`);
const stop = (text) => {
  console.error(`\nDừng: ${text}`);
  process.exit(1);
};
/** Chỉ nhận lệnh cố định trong file này, không ghép dữ liệu bên ngoài vào. */
const wrangler = (args, options = {}) => spawnSync(`npx wrangler ${args}`, { cwd, shell: true, stdio: 'inherit', encoding: 'utf8', ...options });

say('1/5 Đăng nhập Cloudflare (mở trình duyệt nếu chưa đăng nhập)');
const who = wrangler('whoami', { stdio: 'pipe' });
if (who.status !== 0 || /not authenticated/i.test(`${who.stdout}${who.stderr}`)) {
  if (wrangler('login').status !== 0) stop('chưa đăng nhập được Cloudflare.');
} else console.log('Đã đăng nhập.');

say('2/5 Đưa máy chủ lên');
const dir = mkdtempSync(join(tmpdir(), 'gymfood-'));
const output = join(dir, 'wrangler.ndjson');
const deployed = wrangler('deploy', { env: { ...process.env, WRANGLER_OUTPUT_FILE_PATH: output } });
const lines = existsSync(output) ? readFileSync(output, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : [];
rmSync(dir, { recursive: true, force: true });
if (deployed.status !== 0) stop('wrangler deploy báo lỗi, xem ở trên.');
const url = lines
  .filter((line) => line.type === 'deploy')
  .flatMap((line) => line.targets ?? [])
  .find((target) => /^https:\/\/[\w.-]+$/.test(target));
if (!url) stop('không thấy địa chỉ https của máy chủ. Vào Cloudflare bật workers.dev rồi chạy lại.');

say('3/5 Đặt khóa');
const secrets = wrangler('secret list', { stdio: 'pipe' }).stdout ?? '';
if (secrets.includes('"TOKEN_SECRET"')) console.log('TOKEN_SECRET: đã có.');
else if (wrangler('secret put TOKEN_SECRET', { stdio: ['pipe', 'inherit', 'inherit'], input: randomBytes(48).toString('base64url') }).status !== 0) stop('chưa đặt được TOKEN_SECRET.');
if (secrets.includes('"ANTHROPIC_API_KEY"') && !process.argv.includes('--key')) console.log('ANTHROPIC_API_KEY: đã có. Muốn thay thì chạy: npm run setup -- --key');
else {
  console.log('Dán API key lấy ở platform.claude.com rồi Enter (chữ không hiện ra là đúng).');
  if (wrangler('secret put ANTHROPIC_API_KEY').status !== 0) stop('chưa đặt được ANTHROPIC_API_KEY.');
}

say('4/5 Điền địa chỉ vào app');
const before = readFileSync(CONFIG, 'utf8');
const after = before.replace(/(export const SERVER_URL: string = )'[^']*'/, `$1'${url}'`);
if (!after.includes(`'${url}'`)) stop(`không sửa được src/config.ts, hãy tự điền SERVER_URL = '${url}'.`);
writeFileSync(CONFIG, after);
console.log(`SERVER_URL = ${url}`);

say('5/5 Hỏi thử AI một câu (tốn một lượt rất nhỏ)');
const post = async (path, body, token) => {
  const headers = { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) };
  const response = await fetch(`${url}${path}`, { method: 'POST', headers, body: JSON.stringify(body) });
  return { status: response.status, body: await response.json().catch(() => null) };
};
let problem = '';
// Khóa vừa đặt cần vài giây mới tới mọi máy của Cloudflare.
for (let attempt = 0; attempt < 6; attempt++) {
  if (attempt) await new Promise((done) => setTimeout(done, 5000));
  try {
    const { body } = await post('/v1/register', {});
    const task = { kind: 'estimate', lang: 'vi', name: 'Cơm trắng', method: 'nấu', grams: 200 };
    const reply = await post('/v1/analyze', { task, images: [], model: 'claude-sonnet-5-5' }, body?.token);
    if (reply.status === 200) {
      console.log('AI trả lời được. Build lại app là xong, người dùng không phải nhập gì.');
      process.exit(0);
    }
    problem = `${reply.status} ${reply.body?.error?.message ?? ''}`;
  } catch (error) {
    problem = String(error);
  }
}
stop(`máy chủ đã lên nhưng AI chưa trả lời (${problem}). Nếu là server_key_invalid: kiểm tra key và số dư ở platform.claude.com, rồi chạy npm run setup -- --key`);

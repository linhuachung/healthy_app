// Máy chủ trung gian: giữ API key, cấp mã cho từng máy, đếm lượt trong ngày, tự dựng câu dặn gửi Claude.
import Anthropic from '@anthropic-ai/sdk';
import { buildTask, readTask } from '../../src/infra/ai/tasks.ts';
import { dayKey, limitFrom, type Limit } from './limits.ts';
import { deviceOf, issueToken, maskIp } from './token.ts';

export interface Env {
  ANTHROPIC_API_KEY: string;
  /** Chuỗi ngẫu nhiên dài để ký mã thiết bị. */
  TOKEN_SECRET: string;
  /** Chặn gửi dồn dập (xem wrangler.toml). */
  LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
  /** Sổ đếm lượt trong ngày (quota.ts). */
  QUOTA: { idFromName(name: string): any; get(id: any): { take(day: string, limits: Limit[], cost: number): Promise<string | null> | string | null } };
  DEVICE_DAILY?: string;
  IP_DAILY?: string;
  TOTAL_DAILY?: string;
}

export const MODELS = ['claude-sonnet-5-5', 'claude-opus-5-5'];
/** Opus đắt gấp đôi Sonnet nên tính hai lượt. */
const COST: Record<string, number> = { 'claude-opus-5-5': 2 };
const MAX_BYTES = 12_000_000;

export type Create = (key: string, params: Anthropic.Beta.MessageCreateParamsNonStreaming) => Promise<unknown>;

const createMessage: Create = (key, params) => new Anthropic({ apiKey: key }).beta.messages.stream(params).finalMessage();

// Lỗi trả về cùng dạng với Claude API để app đọc chung một kiểu.
const fail = (status: number, message: string) => Response.json({ error: { message } }, { status });

export async function handle(request: Request, env: Env, create: Create = createMessage): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.method !== 'POST' || (pathname !== '/v1/register' && pathname !== '/v1/analyze')) return fail(404, 'not_found');
  // Thiếu cấu hình thì ngừng hẳn, không chạy kiểu không có hạn mức.
  if (!env.ANTHROPIC_API_KEY || !env.TOKEN_SECRET || !env.LIMITER || !env.QUOTA) {
    console.error('thiếu cấu hình: cần ANTHROPIC_API_KEY, TOKEN_SECRET, LIMITER, QUOTA');
    return fail(503, 'server_key_invalid');
  }
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const tooFast = async (key: string) => !(await env.LIMITER.limit({ key })).success;

  if (pathname === '/v1/register') {
    if (await tooFast(`new:${ip}`)) return fail(429, 'rate_limit');
    return Response.json({ token: await issueToken(env.TOKEN_SECRET) });
  }

  const device = await deviceOf(env.TOKEN_SECRET, request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '');
  if (!device) return (await tooFast(`bad:${ip}`)) ? fail(429, 'rate_limit') : fail(401, 'bad_token');
  if (await tooFast(device)) return fail(429, 'rate_limit');

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return fail(413, 'too_large');
  let input: any;
  try {
    input = JSON.parse(raw);
  } catch {
    return fail(400, 'bad_json');
  }
  const { images, model } = input ?? {};
  if (!Array.isArray(images) || !images.every((i: unknown) => typeof i === 'string' && i.length > 0) || !MODELS.includes(model)) return fail(400, 'bad_request');
  const task = readTask(input.task, images.length);
  if (!task) return fail(400, 'bad_request');

  // Xin mã mới thì hạn mức theo máy về 0, nên còn đếm theo mạng và tổng cả máy chủ.
  const limits: Limit[] = [
    { name: 'daily_limit', key: `device:${device}`, max: limitFrom(env.DEVICE_DAILY, 40) },
    { name: 'daily_limit', key: `ip:${await maskIp(env.TOKEN_SECRET, ip)}`, max: limitFrom(env.IP_DAILY, 150) },
    { name: 'service_full', key: 'total', max: limitFrom(env.TOTAL_DAILY, 200) },
  ];
  const over = await env.QUOTA.get(env.QUOTA.idFromName('all')).take(dayKey(Date.now()), limits, COST[model] ?? 1);
  if (over) return fail(429, over);

  const { prompt, schema } = buildTask(task);
  try {
    const message = await create(env.ANTHROPIC_API_KEY, {
      model,
      max_tokens: 16000,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: schema as Record<string, unknown> } },
      // Bị bộ lọc an toàn từ chối thì API tự chạy lại bằng model dự phòng.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      messages: [
        {
          role: 'user',
          content: [
            ...images.map((data: string) => ({ type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/jpeg' as const, data } })),
            { type: 'text', text: prompt },
          ],
        },
      ],
    });
    return Response.json(message);
  } catch (e) {
    // Chi tiết chỉ ghi ở máy chủ (xem bằng `wrangler tail`): người dùng không sửa được key hay số dư.
    console.error('Claude API', e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    if (e instanceof Anthropic.RateLimitError) return fail(429, 'rate_limit');
    if (e instanceof Anthropic.AuthenticationError) return fail(502, 'server_key_invalid');
    if (e instanceof Anthropic.APIError && e.status === 529) return fail(529, 'overloaded');
    return fail(502, 'upstream_unreachable');
  }
}

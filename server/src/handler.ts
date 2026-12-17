// Máy chủ trung gian: giữ API key, chỉ nhận đúng kiểu yêu cầu mà app GymFood gửi.
import Anthropic from '@anthropic-ai/sdk';

export interface Env {
  ANTHROPIC_API_KEY: string;
  /** Các mã truy cập, cách nhau bằng dấu phẩy. Mỗi người một mã để thu hồi riêng được. */
  ACCESS_CODES: string;
  /** Giới hạn số lần gọi theo mã (xem wrangler.toml). */
  LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

export const MODELS = ['claude-sonnet-5-5', 'claude-opus-5-5'];
export const MAX_IMAGES = 4;
const MAX_BYTES = 12_000_000;
const MAX_PROMPT = 20_000;
const MAX_SCHEMA = 8_000;

export type Create = (key: string, params: Anthropic.Beta.MessageCreateParamsNonStreaming) => Promise<unknown>;

const createMessage: Create = (key, params) => new Anthropic({ apiKey: key }).beta.messages.stream(params).finalMessage();

// Lỗi trả về cùng dạng với Claude API để app đọc chung một kiểu.
const fail = (status: number, message: string) => Response.json({ error: { message } }, { status });

export async function handle(request: Request, env: Env, create: Create = createMessage): Promise<Response> {
  if (request.method !== 'POST' || new URL(request.url).pathname !== '/v1/analyze') return fail(404, 'not_found');

  const code = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '';
  const codes = (env.ACCESS_CODES ?? '').split(',').map((c) => c.trim()).filter(Boolean);
  if (!code || !codes.includes(code)) {
    // Đoán mã sai cũng bị đếm, theo địa chỉ gọi, không thì dò mã được thoải mái.
    const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
    if (env.LIMITER && !(await env.LIMITER.limit({ key: `bad:${ip}` })).success) return fail(429, 'rate_limit');
    return fail(401, 'bad_code');
  }
  if (env.LIMITER && !(await env.LIMITER.limit({ key: code })).success) return fail(429, 'rate_limit');

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return fail(413, 'too_large');
  let input: any;
  try {
    input = JSON.parse(raw);
  } catch {
    return fail(400, 'bad_json');
  }
  const { prompt, images, schema, model } = input ?? {};
  const valid =
    typeof prompt === 'string' &&
    prompt.length > 0 &&
    prompt.length <= MAX_PROMPT &&
    Array.isArray(images) &&
    images.length <= MAX_IMAGES &&
    images.every((i: unknown) => typeof i === 'string' && i.length > 0) &&
    typeof schema === 'object' &&
    schema !== null &&
    // Schema của app chỉ vài KB; lớn hơn là đang nhét lời nhắc vào chỗ không bị giới hạn.
    JSON.stringify(schema).length <= MAX_SCHEMA &&
    MODELS.includes(model);
  if (!valid) return fail(400, 'bad_request');

  try {
    const message = await create(env.ANTHROPIC_API_KEY, {
      model,
      max_tokens: 16000,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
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
    if (e instanceof Anthropic.RateLimitError) return fail(429, 'rate_limit');
    // Khóa của máy chủ sai thì không được báo 401, kẻo app tưởng mã truy cập sai.
    if (e instanceof Anthropic.AuthenticationError) return fail(502, 'server_key_invalid');
    if (e instanceof Anthropic.APIError && e.status) return fail(e.status, e.message);
    return fail(502, 'upstream_unreachable');
  }
}

// Bản chạy trên điện thoại: gọi thẳng Claude API bằng khóa của bạn.
import { getApiKey } from '../secret';

export interface AskInput {
  prompt: string;
  /** Ảnh JPEG dạng base64 (không kèm tiền tố data:). */
  images: string[];
  schema: object;
  model: string;
}

export const needsApiKey = true;

export async function maxImages(): Promise<number> {
  return 4;
}

export async function askJson({ prompt, images, schema, model }: AskInput): Promise<unknown> {
  const key = await getApiKey();
  if (!key) throw new Error('no_key');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120_000);
  let response: Response;
  let body: any;
  try {
    response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2026-10-21',
      },
      body: JSON.stringify({
        model,
        max_tokens: 16000,
        output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
        messages: [
          {
            role: 'user',
            content: [
              ...images.map((data) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })),
              { type: 'text', text: prompt },
            ],
          },
        ],
      }),
    });
    body = await response.json().catch(() => null);
  } catch {
    throw new Error(controller.signal.aborted ? 'timeout' : 'network');
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    if (response.status === 401) throw new Error('bad_key');
    if (response.status === 429) throw new Error('rate_limit');
    if (response.status === 529) throw new Error('overloaded');
    throw new Error(body?.error?.message ?? `HTTP ${response.status} (Claude API)`);
  }
  if (body?.stop_reason === 'refusal') throw new Error('refused');
  if (body?.stop_reason === 'max_tokens') throw new Error('truncated');
  const text = body?.content?.find((c: any) => c.type === 'text')?.text;
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('unreadable_reply');
  }
}

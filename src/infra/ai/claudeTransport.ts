// Gọi Claude: qua máy chủ trung gian nếu có địa chỉ, không thì gọi thẳng bằng khóa của bạn.
import type { AiTransport, AskInput, Credentials } from '../../services/ports.ts';
import { allowedServer } from '../../services/serverRules.ts';
import { ANTHROPIC_URL, ANTHROPIC_VERSION, MAX_IMAGES, MAX_TOKENS, PROXY_PATH } from './contract.ts';

export function buildProxyRequest(server: string, code: string, { prompt, images, schema, model }: AskInput) {
  return {
    url: `${server}${PROXY_PATH}`,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${code}` },
    body: { prompt, images, schema, model },
  };
}

export function buildDirectRequest(apiKey: string, { prompt, images, schema, model }: AskInput) {
  return {
    url: ANTHROPIC_URL,
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': ANTHROPIC_VERSION },
    body: {
      model,
      max_tokens: MAX_TOKENS,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
      messages: [
        {
          role: 'user',
          content: [...images.map((data) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })), { type: 'text', text: prompt }],
        },
      ],
    },
  };
}

/** Lấy JSON trong câu trả lời; ném refused, truncated, unreadable_reply. */
export function readReply(body: any): unknown {
  if (body?.stop_reason === 'refusal') throw new Error('refused');
  if (body?.stop_reason === 'max_tokens') throw new Error('truncated');
  const text = body?.content?.find((c: any) => c.type === 'text')?.text;
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('unreadable_reply');
  }
}

export function createClaudeTransport({
  credentials,
  fetch,
  timeoutMs = 120_000,
}: {
  credentials: Pick<Credentials, 'getServerUrl' | 'getAccessCode' | 'getApiKey'>;
  fetch: typeof globalThis.fetch;
  timeoutMs?: number;
}): AiTransport {
  return {
    maxImages: async () => MAX_IMAGES,
    async askJson(input) {
      const server = await credentials.getServerUrl();
      if (server && !allowedServer(server)) throw new Error('bad_server');
      const key = server ? await credentials.getAccessCode() : await credentials.getApiKey();
      if (!key) throw new Error('no_key');
      const request = server ? buildProxyRequest(server, key, input) : buildDirectRequest(key, input);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      let response: Response;
      let body: any;
      try {
        response = await fetch(request.url, { method: 'POST', signal: controller.signal, headers: request.headers, body: JSON.stringify(request.body) });
        body = await response.json().catch(() => null);
      } catch {
        throw new Error(controller.signal.aborted ? 'timeout' : 'network');
      } finally {
        clearTimeout(timer);
      }

      if (!response.ok) {
        if (response.status === 401) throw new Error(server ? 'bad_code' : 'bad_key');
        if (response.status === 429) throw new Error('rate_limit');
        if (response.status === 529) throw new Error('overloaded');
        throw new Error(body?.error?.message ?? `HTTP ${response.status} (Claude API)`);
      }
      return readReply(body);
    },
  };
}

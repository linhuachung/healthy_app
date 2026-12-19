// Gọi Claude qua máy chủ của GymFood. Máy chủ giữ API key; app tự xin mã cho máy lúc mở app, người dùng không phải nhập gì.
import type { AiTransport, Credentials } from '../../services/ports.ts';
import { allowedServer } from '../../services/serverRules.ts';
import { MAX_IMAGES, PROXY_PATH, REGISTER_PATH } from './contract.ts';

/** Các mã lỗi máy chủ trả về mà app có câu giải thích riêng. */
const KNOWN = ['rate_limit', 'daily_limit', 'service_full', 'overloaded', 'server_key_invalid'];

function failure(status: number, body: any): Error {
  const message = body?.error?.message;
  if (KNOWN.includes(message)) return new Error(message);
  if (status === 429) return new Error('rate_limit');
  if (status === 529) return new Error('overloaded');
  return new Error('upstream_unreachable');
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
  credentials: Credentials;
  fetch: typeof globalThis.fetch;
  timeoutMs?: number;
}): AiTransport {
  async function post(url: string, token: string, body: object) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const headers: Record<string, string> = { 'content-type': 'application/json' };
      if (token) headers.authorization = `Bearer ${token}`;
      const response = await fetch(url, { method: 'POST', signal: controller.signal, headers, body: JSON.stringify(body) });
      return { ok: response.ok, status: response.status, body: (await response.json().catch(() => null)) as any };
    } catch {
      throw new Error(controller.signal.aborted ? 'timeout' : 'network');
    } finally {
      clearTimeout(timer);
    }
  }

  // Hai việc cùng lúc (chụp món và quét nhãn) thì chỉ xin mã một lần.
  let pending: Promise<string> | null = null;
  function register(server: string): Promise<string> {
    pending ??= (async () => {
      const reply = await post(`${server}${REGISTER_PATH}`, '', {});
      const token = reply.body?.token;
      if (!reply.ok || typeof token !== 'string' || !token) throw failure(reply.status, reply.body);
      await credentials.setToken(token);
      return token;
    })().finally(() => {
      pending = null;
    });
    return pending;
  }

  return {
    maxImages: async () => MAX_IMAGES,
    async connect() {
      try {
        const server = await credentials.getServerUrl();
        if (server && allowedServer(server) && !(await credentials.getToken())) await register(server);
      } catch {
        // Mất mạng hay máy chủ bận: im lặng, askJson xin lại khi cần.
      }
    },
    async askJson(input) {
      const server = await credentials.getServerUrl();
      if (!server) throw new Error('no_server');
      if (!allowedServer(server)) throw new Error('bad_server');
      const ask = (token: string) => post(`${server}${PROXY_PATH}`, token, input);
      let reply = await ask((await credentials.getToken()) || (await register(server)));
      // Máy chủ đổi chữ ký thì mã cũ hết hiệu lực: xin mã mới và gửi lại một lần.
      if (reply.status === 401) reply = await ask(await register(server));
      if (!reply.ok) throw failure(reply.status, reply.body);
      return readReply(reply.body);
    },
  };
}

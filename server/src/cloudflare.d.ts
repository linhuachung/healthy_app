// Phần nhỏ của Cloudflare Workers mà máy chủ này dùng, để khỏi kéo cả gói kiểu.
declare module 'cloudflare:workers' {
  export interface DurableObjectState {
    storage: { sql: { exec(query: string, ...values: (string | number)[]): { toArray(): Record<string, unknown>[] } } };
  }
  export class DurableObject {
    constructor(ctx: DurableObjectState, env: unknown);
    protected ctx: DurableObjectState;
  }
}

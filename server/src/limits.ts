// Hạn mức mỗi ngày, để không ai tiêu hết tiền API của chủ app.
export interface Limit {
  /** Mã lỗi trả cho app khi hết. */
  name: 'daily_limit' | 'service_full';
  key: string;
  max: number;
}

export function firstOver(limits: Limit[], used: (key: string) => number, cost: number): Limit['name'] | null {
  return limits.find((l) => used(l.key) + cost > l.max)?.name ?? null;
}

/** Ngày theo giờ Việt Nam, dạng 2026-12-19. */
export const dayKey = (now: number) => new Date(now + 7 * 3600_000).toISOString().slice(0, 10);

/** Số trong wrangler.toml; ghi sai thì dùng số mặc định, không bao giờ thành không giới hạn. */
export function limitFrom(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return value && Number.isFinite(n) && n >= 0 ? n : fallback;
}

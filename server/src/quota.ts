// Sổ đếm lượt trong ngày. Chỉ có một Durable Object nên việc kiểm tra và cộng không bị chen ngang.
import { DurableObject, type DurableObjectState } from 'cloudflare:workers';
import { firstOver, type Limit } from './limits.ts';

export class Quota extends DurableObject {
  constructor(ctx: DurableObjectState, env: unknown) {
    super(ctx, env);
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS counts (day TEXT, key TEXT, n INTEGER, PRIMARY KEY (day, key))');
  }

  /** Còn lượt ở mọi hạn mức thì cộng và trả null; không thì trả tên hạn mức đã hết và không cộng gì. */
  take(day: string, limits: Limit[], cost: number): Limit['name'] | null {
    const sql = this.ctx.storage.sql;
    const used = (key: string) => Number(sql.exec('SELECT n FROM counts WHERE day = ? AND key = ?', day, key).toArray()[0]?.n ?? 0);
    const over = firstOver(limits, used, cost);
    if (over) return over;
    sql.exec('DELETE FROM counts WHERE day < ?', day);
    for (const { key } of limits) sql.exec('INSERT INTO counts VALUES (?, ?, ?) ON CONFLICT (day, key) DO UPDATE SET n = n + excluded.n', day, key, cost);
    return null;
  }
}

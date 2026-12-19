// Gợi ý mức tạ cho lần tập này dựa vào lần trước.
import { exercise } from './exercises.ts';
import type { Item, LoggedSet, Session } from './types.ts';

export const lastOf = (id: string, sessions: Session[]) => {
  for (const s of sessions) {
    const found = s.exercises.find((e) => e.id === id && e.sets.length);
    if (found) return found;
  }
  return undefined;
};

export type Advice = 'first' | 'up' | 'more' | 'hold';

/** Đủ set và set nào cũng chạm rep cao nhất thì tăng tạ; chưa thì giữ mức cũ. */
export function advise(item: Item, sessions: Session[]): { advice: Advice; sets: LoggedSet[] } {
  const last = lastOf(item.id, sessions);
  const fresh = (kg: number, reps: (i: number) => number) => Array.from({ length: item.sets }, (_, i) => ({ kg, reps: reps(i) }));
  if (!last) return { advice: 'first', sets: fresh(0, () => item.min) };

  const e = exercise(item.id);
  const same = (i: number) => last.sets[Math.min(i, last.sets.length - 1)];
  const full = last.sets.length >= Math.min(item.sets, last.planned) && last.sets.every((s) => s.reps >= item.max);
  // Mỗi set cộng từ mức của chính nó: lần trước 62,5/62,5/60 thì hôm nay 65/65/62,5, không phải 65 cả ba.
  if (full && e.step > 0 && last.sets.some((s) => s.kg > 0)) {
    return { advice: 'up', sets: Array.from({ length: item.sets }, (_, i) => ({ kg: same(i).kg > 0 ? same(i).kg + e.step : 0, reps: item.min })) };
  }
  const short = last.sets.some((s) => s.reps < item.min);
  return { advice: short ? 'hold' : 'more', sets: Array.from({ length: item.sets }, (_, i) => ({ ...same(i) })) };
}

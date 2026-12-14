// Cân nặng và số đo: chỉ tính toán, không có chữ cho người dùng.
import type { Goal } from './types';

export const MEASURES = ['weightKg', 'waistCm', 'chestCm', 'armCm', 'thighCm'] as const;
export type Measure = (typeof MEASURES)[number];
export type BodyEntry = { at: number } & Partial<Record<Measure, number>>;

/** Khoảng hợp lý, chặn gõ nhầm (vd. 700 kg). */
export const RANGE: Record<Measure, [number, number]> = {
  weightKg: [25, 350],
  waistCm: [30, 250],
  chestCm: [40, 250],
  armCm: [10, 80],
  thighCm: [20, 120],
};
export const inRange = (key: Measure, value: number) => value >= RANGE[key][0] && value <= RANGE[key][1];

const DAY = 86_400_000;
const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/** Mỗi ngày một dòng: ghi thêm trong ngày thì gộp vào. Mới nhất đứng trước. */
export function record(entries: BodyEntry[], values: Partial<Record<Measure, number>>, now: number): BodyEntry[] {
  const today = entries.find((e) => sameDay(e.at, now));
  return [{ ...today, ...values, at: now }, ...entries.filter((e) => !sameDay(e.at, now))].sort((a, b) => b.at - a.at);
}

/** Thêm cân nặng lấy từ Apple Health / Health Connect. Số bạn đã ghi trong app được giữ nguyên. */
export function mergeWeights(entries: BodyEntry[], samples: { at: number; weightKg: number }[]): BodyEntry[] {
  let next = entries;
  // Mới nhất trước: mỗi ngày chỉ lấy lần cân cuối.
  for (const s of [...samples].sort((a, b) => b.at - a.at)) {
    if (!inRange('weightKg', s.weightKg)) continue;
    const day = next.find((e) => sameDay(e.at, s.at));
    if (day?.weightKg !== undefined) continue;
    const merged = { ...day, at: day?.at ?? s.at, weightKg: Math.round(s.weightKg * 10) / 10 };
    next = [merged, ...next.filter((e) => e !== day)];
  }
  return next === entries ? entries : [...next].sort((a, b) => b.at - a.at);
}

export const latest = (entries: BodyEntry[], key: Measure) => entries.find((e) => e[key] !== undefined)?.[key];

/** Tốc độ đổi cân (kg/tuần) trong 28 ngày gần nhất. Cần ít nhất 3 lần cân cách nhau 10 ngày. */
export function weeklyChange(entries: BodyEntry[], now: number): number | null {
  const points = entries.filter((e) => e.weightKg !== undefined && now - e.at <= 28 * DAY).map((e) => [(e.at - now) / DAY, e.weightKg as number]);
  if (points.length < 3) return null;
  const xs = points.map((p) => p[0]);
  if (Math.max(...xs) - Math.min(...xs) < 10) return null;
  const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
  const mx = mean(xs);
  const my = mean(points.map((p) => p[1]));
  const slope = points.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  return Math.round(slope * 7 * 100) / 100;
}

export type Pace = 'good' | 'slow' | 'fast' | 'up' | 'down';

/** So tốc độ đổi cân (% cân nặng mỗi tuần) với mục tiêu. */
export function pace(goal: Goal, kgPerWeek: number, weightKg: number): Pace {
  const percent = (kgPerWeek / weightKg) * 100;
  if (goal === 'cut') return percent > -0.2 ? 'slow' : percent < -1 ? 'fast' : 'good';
  if (goal === 'bulk') return percent < 0.1 ? 'slow' : percent > 0.5 ? 'fast' : 'good';
  return percent > 0.25 ? 'up' : percent < -0.25 ? 'down' : 'good';
}

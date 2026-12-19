// Cân nặng và số đo: chỉ tính toán, không có chữ cho người dùng.
import { DAY_MS as DAY, HISTORY_DAYS, sameDay } from '../shared/dates.ts';
import type { Goal } from '../shared/goal.ts';
import { parseAmount } from '../shared/numbers.ts';

export const MEASURES = ['weightKg', 'waistCm', 'chestCm', 'armCm', 'thighCm'] as const;
export type Measure = (typeof MEASURES)[number];
/** `noImport`: người dùng đã xóa cân ngày này, đồng bộ Health không được đưa nó trở lại. */
export type BodyEntry = { at: number; noImport?: boolean } & Partial<Record<Measure, number>>;

export const hasMeasure = (e: BodyEntry) => MEASURES.some((k) => e[k] !== undefined);
export const removeEntry = (entries: BodyEntry[], at: number): BodyEntry[] =>
  entries.flatMap((e) => (e.at !== at ? [e] : e.weightKg === undefined ? [] : [{ at, noImport: true }]));

/** Khoảng hợp lý, chặn gõ nhầm (vd. 700 kg). */
export const RANGE: Record<Measure, [number, number]> = {
  weightKg: [25, 350],
  waistCm: [30, 250],
  chestCm: [40, 250],
  armCm: [10, 80],
  thighCm: [20, 120],
};
export const inRange = (key: Measure, value: number) => value >= RANGE[key][0] && value <= RANGE[key][1];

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
    if (day?.weightKg !== undefined || day?.noImport) continue;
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

/** Các điểm vẽ biểu đồ cân nặng 90 ngày, cũ nhất đứng trước. */
export const chartPoints = (entries: BodyEntry[], now: number) => entries.filter((e) => e.weightKg !== undefined && now - e.at <= HISTORY_DAYS * DAY).reverse();

/** Đọc form số đo. Một ô ngoài khoảng hợp lý thì bỏ cả lần lưu (null). */
/** Ô đầu tiên có số ngoài khoảng hợp lý (hoặc không đọc được), để báo đúng ô và đúng khoảng. */
const typedNumber = (input = '') => parseAmount(input, Number.MAX_SAFE_INTEGER).value;

export const badMeasures = (draft: Partial<Record<Measure, string>>): { key: Measure; min: number; max: number }[] =>
  MEASURES.filter((k) => draft[k]?.trim() && !inRange(k, typedNumber(draft[k]))).map((key) => ({ key, min: RANGE[key][0], max: RANGE[key][1] }));

export function parseMeasureDraft(draft: Partial<Record<Measure, string>>): Partial<Record<Measure, number>> | null {
  const values: Partial<Record<Measure, number>> = {};
  for (const key of MEASURES.filter((k) => draft[k]?.trim())) {
    const value = typedNumber(draft[key]);
    if (!inRange(key, value)) return null;
    values[key] = value;
  }
  return values;
}

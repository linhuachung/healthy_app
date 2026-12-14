import type { Dish, Goal, LabelResult, Meal, Nutrition, Profile } from './types';

export const COOKING_METHODS = ['chiên', 'xào', 'hấp', 'luộc', 'nấu', 'nướng', 'kho', 'hầm', 'trộn', 'sống', 'khác'];

let counter = 0;
export const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const num = (v: unknown) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
};
export const parseNumber = num;

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
const round1 = (n: number) => Math.round(n * 10) / 10;

export function totals(dishes: Dish[]): Nutrition {
  const sum = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const d of dishes) {
    if (d.removed) continue;
    sum.kcal += d.kcal;
    sum.protein += d.protein;
    sum.carbs += d.carbs;
    sum.fat += d.fat;
  }
  return { kcal: Math.round(sum.kcal), protein: round1(sum.protein), carbs: round1(sum.carbs), fat: round1(sum.fat) };
}

/** Đổi khối lượng thì calo và macro đổi theo tỷ lệ. */
export function scaleDish(d: Dish, grams: number): Dish {
  if (d.grams <= 0 || grams <= 0) return { ...d, grams };
  const k = grams / d.grams;
  return {
    ...d,
    grams,
    kcal: Math.round(d.kcal * k),
    protein: round1(d.protein * k),
    carbs: round1(d.carbs * k),
    fat: round1(d.fat * k),
  };
}

/** Tên để gợi ý khi sửa một món: lần sửa trước, gợi ý của AI, rồi món hay ăn. */
export function renameSuggestions(dish: Dish, meals: Meal[], max = 6): string[] {
  const hints = buildHints(meals, 0);
  const past = hints.corrections.filter((c) => dish.aiName !== undefined && normName(c.from) === normName(dish.aiName)).map((c) => c.to);
  const seen = new Set([normName(dish.name)]);
  return [...past, ...(dish.alternatives ?? []), ...hints.frequent]
    .filter((n) => {
      const key = normName(n);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, max);
}

/**
 * Đổi tên nhanh. Tên đã từng có trong nhật ký thì lấy lại dinh dưỡng cũ theo khẩu phần này;
 * chưa có thì đánh dấu stale để hỏi lại Claude.
 */
export function renameDish(dish: Dish, name: string, meals: Meal[]): Dish {
  const past = [...meals]
    .sort((a, b) => b.createdAt - a.createdAt)
    .flatMap((m) => m.dishes)
    .find((d) => d.id !== dish.id && !d.removed && !d.stale && d.grams > 0 && d.kcal > 0 && normName(d.name) === normName(name));
  const base: Dish = { ...dish, name, unsure: false, manual: undefined };
  if (!past || dish.grams <= 0) return { ...base, stale: true };
  const { kcal, protein, carbs, fat } = scaleDish(past, dish.grams);
  return { ...base, method: past.method, ingredients: past.ingredients, kcal, protein, carbs, fat, stale: false };
}

export const normName = (s: string) => s.normalize('NFC').toLocaleLowerCase('vi').replace(/\s+/g, ' ').trim();

/** true = app đúng, false = bạn phải sửa, undefined = không tính. */
export function dishOutcome(d: Dish): boolean | undefined {
  if (d.aiName === undefined) return d.missedByApp && d.removed !== 'wrong' ? false : undefined;
  if (d.removed === 'wrong') return false;
  return normName(d.name) === normName(d.aiName);
}

export function accuracy(meals: Meal[], limit = 100): { correct: number; total: number } {
  const outcomes = [...meals]
    .sort((a, b) => b.createdAt - a.createdAt)
    .flatMap((m) => m.dishes.map(dishOutcome))
    .filter((o): o is boolean => o !== undefined)
    .slice(0, limit);
  return { correct: outcomes.filter(Boolean).length, total: outcomes.length };
}

export interface Hints {
  corrections: { from: string; to: string }[];
  frequent: string[];
  refs: { thumb: string; names: string[] }[];
}

/** Những gì app "học" từ các lần bạn sửa, gửi kèm ở lần chụp sau. */
export function buildHints(meals: Meal[], maxRefs = 3): Hints {
  const newest = [...meals].sort((a, b) => b.createdAt - a.createdAt);
  const corrections = new Map<string, { from: string; to: string }>();
  const counts = new Map<string, number>();
  const refs: Hints['refs'] = [];
  for (const meal of newest) {
    let corrected = false;
    for (const d of meal.dishes) {
      if (!d.removed) counts.set(d.name, (counts.get(d.name) ?? 0) + 1);
      if (dishOutcome(d) === false) {
        corrected = true;
        if (d.aiName !== undefined && d.removed !== 'wrong') {
          const key = `${normName(d.aiName)}>${normName(d.name)}`;
          if (!corrections.has(key)) corrections.set(key, { from: d.aiName, to: d.name });
        }
      }
    }
    if (corrected && meal.thumb && refs.length < maxRefs) {
      const names = meal.dishes.filter((d) => d.removed !== 'wrong' && d.missedByApp !== false).map((d) => d.name);
      if (names.length) refs.push({ thumb: meal.thumb, names });
    }
  }
  const frequent = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([n]) => n);
  return { corrections: [...corrections.values()].slice(0, 30), frequent, refs };
}

export function parseDishes(raw: unknown): Dish[] {
  const dishes = (raw as { dishes?: unknown })?.dishes;
  if (!Array.isArray(dishes)) throw new Error('bad_data');
  return dishes
    .map((x): Dish => {
      const name = str(x?.name);
      return {
        id: newId(),
        name,
        aiName: name,
        method: str(x?.method) || 'khác',
        grams: Math.round(num(x?.grams)),
        baseGrams: Math.round(num(x?.grams)),
        kcal: Math.round(num(x?.kcal)),
        protein: round1(num(x?.protein)),
        carbs: round1(num(x?.carbs)),
        fat: round1(num(x?.fat)),
        ingredients: list(x?.ingredients),
        unsure: x?.unsure === true,
        alternatives: list(x?.alternatives).filter((a) => normName(a) !== normName(name)).slice(0, 3),
      };
    })
    .filter((d) => d.name);
}

export function parseEstimate(raw: unknown): Nutrition & { ingredients: string[] } {
  const x = raw as Record<string, unknown> | null;
  if (!x || typeof x !== 'object' || x.kcal === undefined) throw new Error('estimate_failed');
  return {
    kcal: Math.round(num(x.kcal)),
    protein: round1(num(x.protein)),
    carbs: round1(num(x.carbs)),
    fat: round1(num(x.fat)),
    ingredients: list(x.ingredients),
  };
}

export function parseLabel(raw: unknown): LabelResult {
  const x = raw as any;
  if (!x || typeof x !== 'object' || typeof x.readable !== 'boolean') {
    throw new Error('bad_data');
  }
  const value = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? round1(v) : -1);
  const p = x.per100 ?? {};
  return {
    readable: x.readable,
    product: str(x.product),
    rating: x.rating === 'good' || x.rating === 'limit' ? x.rating : 'ok',
    summary: str(x.summary),
    reasons: list(x.reasons),
    ingredients: list(x.ingredients),
    flags: list(x.flags),
    per100: {
      kcal: value(p.kcal),
      protein: value(p.protein),
      carbs: value(p.carbs),
      sugar: value(p.sugar),
      fat: value(p.fat),
      satFat: value(p.satFat),
      sodiumMg: value(p.sodiumMg),
    },
  };
}

/** Mifflin-St Jeor, có ngưỡng an toàn. Chỉ là điểm bắt đầu để tự chỉnh. */
export type TargetNote = { key: 'under18' | 'lowBmi' } | { key: 'floor'; kcal: number };

export function suggestTargets(p: Profile, goal: Goal): { kcal: number; protein: number; notes: TargetNote[] } {
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  const tdee = bmr * p.activity;
  const floor = p.sex === 'male' ? 1500 : 1200;
  const bmi = p.weightKg / (p.heightCm / 100) ** 2;
  const notes: TargetNote[] = [];
  let delta = goal === 'cut' ? -Math.min(500, tdee * 0.2) : goal === 'lean' ? -200 : goal === 'bulk' ? 300 : 0;
  if (delta < 0 && (p.age < 18 || bmi < 18.5)) {
    delta = 0;
    notes.push({ key: p.age < 18 ? 'under18' : 'lowBmi' });
  }
  let kcal = tdee + delta;
  if (kcal < floor) {
    kcal = floor;
    notes.push({ key: 'floor', kcal: floor });
  }
  const perKg = goal === 'maintain' ? 1.6 : goal === 'bulk' ? 1.8 : 2;
  return { kcal: Math.round(kcal / 10) * 10, protein: Math.round(p.weightKg * perKg), notes };
}

export function dayKey(ts: number): string {
  const d = new Date(ts);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

// App "học" từ các lần người dùng sửa: gợi ý tên, độ đúng, gợi ý gửi kèm cho Claude.
import { normName } from './names.ts';
import { scaleDish } from './nutrition.ts';
import type { Dish, Meal } from './types.ts';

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
  // Số người dùng đã gõ mà chưa được tính lại thì giữ, không để tên mới ghi đè.
  const manual = dish.stale && dish.manual && Object.keys(dish.manual).length ? dish.manual : undefined;
  const base: Dish = { ...dish, name, unsure: false, manual };
  if (!past || dish.grams <= 0) return { ...base, ...manual, stale: true };
  const { kcal, protein, carbs, fat } = scaleDish(past, dish.grams);
  return { ...base, method: past.method, ingredients: past.ingredients, kcal, protein, carbs, fat, ...manual, stale: false, manual: undefined };
}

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

// Cộng và đổi khẩu phần.
import { round1 } from '../shared/numbers.ts';
import type { Dish, Nutrition } from './types.ts';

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

// Quy số trên 100 g về phần đã ăn.
import { createMeal } from '../meals/meals.ts';
import type { Meal } from '../meals/types.ts';
import { newId } from '../shared/ids.ts';
import type { LabelResult } from './types.ts';

/** `per100` -1 (nhãn không ghi) tính là 0. Làm tròn 1 chữ số. */
export const portionOf = (per100: number, grams: number) => Math.round(Math.max(0, per100) * grams) / 100;

export const canAddToDiary = (label: LabelResult | null) => Boolean(label?.readable && label.per100.kcal >= 0);

export const missingMacros = (label: LabelResult | null) => (label ? (['protein', 'carbs', 'fat'] as const).filter((k) => label.per100[k] < 0) : []);

export function mealFromLabel(label: LabelResult, grams: number, thumb: string | undefined, fallbackName: string): Meal {
  const { per100 } = label;
  return createMeal(
    [
      {
        id: newId(),
        name: label.product || fallbackName,
        method: 'khác',
        grams,
        kcal: Math.round(portionOf(per100.kcal, grams)),
        protein: portionOf(per100.protein, grams),
        carbs: portionOf(per100.carbs, grams),
        fat: portionOf(per100.fat, grams),
        ingredients: [],
      },
    ],
    thumb,
  );
}

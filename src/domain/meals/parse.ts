// Đọc câu trả lời của Claude về món ăn. Không tin gì trong đó: thiếu thì điền mặc định.
import { newId } from '../shared/ids.ts';
import { list, parseNumber as num, round1, str } from '../shared/numbers.ts';
import { normName } from './names.ts';
import type { Dish, Estimate } from './types.ts';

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

export function parseEstimate(raw: unknown): Estimate {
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

// Đọc câu trả lời của Claude về nhãn sản phẩm.
import { list, round1, str } from '../shared/numbers.ts';
import type { LabelResult } from './types.ts';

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
    ...(typeof x.liquid === 'boolean' ? { liquid: x.liquid } : {}),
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

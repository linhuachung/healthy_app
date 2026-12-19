// Lưới chặn: số liệu thật trên nhãn có thể hạ xếp hạng của AI, không bao giờ nâng.
//
// Nguồn của các mốc (tra ngày 19/12/2026):
// - "Guide to creating a front of pack (FoP) nutrition label", Bộ Y tế Anh và FSA, bản 11/2016, bảng 2 (đồ ăn, trên 100 g)
//   và bảng 3 (đồ uống, trên 100 ml), cột HIGH. Muối 1,5 g = 600 mg natri; 0,75 g = 300 mg.
//   https://assets.publishing.service.gov.uk/media/5a80cd03ed915d74e33fc7c5/FoP_Nutrition_labelling_UK_guidance.pdf
// - Đường trong đồ uống dùng hai bậc của Soft Drinks Industry Levy (5 g và 8 g trên 100 ml), vì mốc 11,25 g của bảng 3 để lọt nước cola.
//   https://www.gov.uk/guidance/check-if-your-drink-is-liable-for-the-soft-drinks-industry-levy
// Đây là mốc tham khảo, chưa có chuyên gia dinh dưỡng duyệt cho app.
import type { LabelResult } from './types.ts';

type Rating = LabelResult['rating'];
export type GuardMetric = 'sugar' | 'fat' | 'satFat' | 'sodiumMg';
export interface GuardNote {
  metric: GuardMetric;
  value: number;
  limit: number;
  kind: 'high' | 'drinkSugarHigh' | 'drinkSugarMid';
}
export interface Guarded {
  rating: Rating;
  /** Các số làm app hạ hạng; trống nếu không hạ, hoặc hạ vì thiếu số. */
  notes: GuardNote[];
  /** Hạ vì nhãn không ghi đường, chất béo bão hòa lẫn natri. */
  missing: boolean;
}

const FOOD_HIGH = { sugar: 22.5, fat: 17.5, satFat: 5, sodiumMg: 600 };
const DRINK_HIGH = { fat: 8.75, satFat: 2.5, sodiumMg: 300 };
export const DRINK_SUGAR = { mid: 5, high: 8 };
const ORDER: Rating[] = ['limit', 'ok', 'good'];

/** Không biết là đồ ăn hay đồ uống, nhưng loãng, ngọt, gần như không có gì ngoài đường: giống nước ngọt. */
const looksLikeSoda = (p: LabelResult['per100']) => p.sugar >= DRINK_SUGAR.high && p.kcal >= 0 && p.kcal <= 60 && p.protein < 1 && p.fat < 0.5;

export function guardLabel({ rating, per100, liquid }: Pick<LabelResult, 'rating' | 'per100' | 'liquid'>): Guarded {
  const soda = liquid === undefined && looksLikeSoda(per100);
  const limits: Partial<Record<GuardMetric, number>> = liquid || soda ? DRINK_HIGH : FOOD_HIGH;
  const notes = (Object.entries(limits) as [GuardMetric, number][])
    .filter(([metric, limit]) => per100[metric] > limit)
    .map(([metric, limit]): GuardNote => ({ metric, value: per100[metric], limit, kind: 'high' }));
  let cap: Rating = notes.length > 1 ? 'limit' : notes.length ? 'ok' : 'good';

  if ((liquid || soda) && per100.sugar >= DRINK_SUGAR.mid) {
    const high = per100.sugar >= DRINK_SUGAR.high;
    notes.unshift({ metric: 'sugar', value: per100.sugar, limit: high ? DRINK_SUGAR.high : DRINK_SUGAR.mid, kind: high ? 'drinkSugarHigh' : 'drinkSugarMid' });
    // Chỉ đoán là nước ngọt thì hạ một bậc thôi.
    if (high && liquid) cap = 'limit';
    else if (cap === 'good') cap = 'ok';
  }
  if (ORDER.indexOf(cap) < ORDER.indexOf(rating)) return { rating: cap, notes, missing: false };
  if (rating === 'good' && per100.sugar < 0 && per100.satFat < 0 && per100.sodiumMg < 0) return { rating: 'ok', notes: [], missing: true };
  return { rating, notes: [], missing: false };
}

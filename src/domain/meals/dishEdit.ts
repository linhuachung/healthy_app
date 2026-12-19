// Quy tắc của màn sửa món: khi nào phải hỏi lại Claude, số nào người dùng tự gõ.
import { newId } from '../shared/ids.ts';
import { parseAmount, round1 } from '../shared/numbers.ts';
import { normName } from './names.ts';
import { scaleDish } from './nutrition.ts';
import type { Dish, Nutrition } from './types.ts';

export const NUMBERS = ['kcal', 'protein', 'carbs', 'fat'] as const;
/** Giới hạn trên của số tự gõ: quá thì coi là gõ nhầm và bỏ qua, app tự tính. */
export const MAX_TYPED = { kcal: 20000, protein: 2000, carbs: 2000, fat: 2000 } as const;

export type TypedProblem = 'invalid' | 'tooBig' | 'zeroKcal';

/**
 * Ô nào trong "Tự nhập số" không dùng được. Ô trống là để app tự tính nên không có lỗi.
 * Calo 0 mà món có protein/carb/fat lớn hơn 0 thì mâu thuẫn: từ chối thay vì lưu "0 kcal" cho cơm.
 * `auto` là số app tính sẵn (đã nhân theo gram), dùng khi ô macro không gõ.
 */
export function typedProblems(typed: DishForm['typed'], auto?: Nutrition): Partial<Record<keyof Nutrition, TypedProblem>> {
  const problems: Partial<Record<keyof Nutrition, TypedProblem>> = {};
  const values: Partial<Record<keyof Nutrition, number>> = {};
  for (const key of NUMBERS) {
    const v = typed[key];
    if (v === undefined || v.trim() === '') continue;
    const { value, error } = parseAmount(v, MAX_TYPED[key]);
    if (error === 'tooBig') problems[key] = 'tooBig';
    else if (error) problems[key] = 'invalid';
    else values[key] = value;
  }
  const macros = (['protein', 'carbs', 'fat'] as const).reduce((sum, k) => sum + (problems[k] ? 0 : (values[k] ?? auto?.[k] ?? 0)), 0);
  if (values.kcal === 0 && macros > 0) problems.kcal = 'zeroKcal';
  return problems;
}

/** Calo suy từ protein, carb, fat đang hiện trong form (4, 4, 9 kcal mỗi gram). null khi có ô lỗi hoặc chưa có macro nào. Chỉ chạy khi người dùng bấm. */
export function kcalFromMacros(typed: DishForm['typed'], auto?: Nutrition): number | null {
  const problems = typedProblems(typed, auto);
  if (problems.protein || problems.carbs || problems.fat) return null;
  const grams = (key: 'protein' | 'carbs' | 'fat') => (typed[key]?.trim() ? parseAmount(typed[key], MAX_TYPED[key]).value : (auto?.[key] ?? 0));
  return Math.round(grams('protein') * 4 + grams('carbs') * 4 + grams('fat') * 9) || null;
}

/** Số cho dòng tóm tắt ở Sửa món: ô đang báo lỗi thì hiện số app tính, không lặp lại "-5". */
export const previewText = (typed: string | undefined, auto: string, problem: TypedProblem | undefined) => (problem ? auto : (typed ?? auto));

export interface DishForm {
  name: string;
  method: string;
  /** Khối lượng đã đọc ra số (gram). */
  weight: number;
  /** Chỉ những ô người dùng đã gõ. */
  typed: Partial<Record<keyof Nutrition, string>>;
  /** Chỉ dùng khi thêm món mới. */
  inPhoto: boolean;
}

/** `dish` undefined nghĩa là thêm món mới; `opened` là bản món lúc mở màn sửa. */
export function buildEditedDish(dish: Dish | undefined, opened: Dish | undefined, form: DishForm): { dish: Dish; recalculate: boolean } {
  const { name, method, weight, typed, inPhoto } = form;
  // Ô bị xóa trống coi như không gõ, để app tự tính.
  // Món còn chờ tính lại thì số đã gõ ở lần sửa trước vẫn là số của người dùng, không được mất khi mở sửa lại.
  const keep: Partial<Nutrition> = dish?.stale ? { ...dish.manual } : {};
  for (const key of NUMBERS) {
    const v = typed[key];
    if (v === undefined || v.trim() === '') continue;
    const { value, error } = parseAmount(v, MAX_TYPED[key]);
    if (!error) keep[key] = round1(value);
  }
  const scaled = dish && weight > 0 ? scaleDish(dish, weight) : dish;
  const renamed = !opened || normName(opened.name) !== normName(name) || opened.method !== method;
  const current: Dish = scaled ?? { id: newId(), name: '', method, grams: weight, kcal: 0, protein: 0, carbs: 0, fat: 0, ingredients: [], missedByApp: inPhoto };
  const recalculate = (renamed || Boolean(dish?.stale)) && Object.keys(keep).length < NUMBERS.length;
  return { dish: { ...current, ...keep, name: name.trim(), method, grams: weight, unsure: false, stale: recalculate, manual: recalculate ? keep : undefined }, recalculate };
}

/** Chạm tên gợi ý: đã chỉnh cách nấu hoặc gõ số thì lưu cả form, không thì chỉ đổi tên. */
export const hasEdits = (opened: Dish | undefined, method: string, typed: DishForm['typed']) =>
  method !== opened?.method || Object.values(typed).some((v) => v?.trim());

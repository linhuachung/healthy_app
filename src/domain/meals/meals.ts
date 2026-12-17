// Thao tác trên danh sách bữa ăn (mới nhất đứng trước). Hàm thuần, không sửa mảng cũ.
import { dayKey } from '../shared/dates.ts';
import { newId } from '../shared/ids.ts';
import { normName } from './names.ts';
import { scaleDish, totals } from './nutrition.ts';
import type { Dish, Estimate, Meal } from './types.ts';

/** `at` là lúc chụp: chờ AI qua nửa đêm thì bữa vẫn thuộc ngày chụp. */
export function createMeal(dishes: Dish[], thumb?: string, at = Date.now()): Meal {
  return thumb === undefined ? { id: newId(), createdAt: at, dishes } : { id: newId(), createdAt: at, thumb, dishes };
}

export const patchDish = (meals: Meal[], mealId: string, dishId: string, patch: (d: Dish) => Dish): Meal[] =>
  meals.map((m) => (m.id === mealId ? { ...m, dishes: m.dishes.map((d) => (d.id === dishId ? patch(d) : d)) } : m));

/** Thay món cùng id, chưa có thì thêm vào cuối bữa. */
export const upsertDish = (meals: Meal[], mealId: string, dish: Dish): Meal[] =>
  meals.map((m) => {
    if (m.id !== mealId) return m;
    const exists = m.dishes.some((d) => d.id === dish.id);
    return { ...m, dishes: exists ? m.dishes.map((d) => (d.id === dish.id ? dish : d)) : [...m.dishes, dish] };
  });

export const removeMeal = (meals: Meal[], id: string): Meal[] => meals.filter((m) => m.id !== id);
export const restoreMeal = (meals: Meal[], meal: Meal): Meal[] => [...meals, meal].sort((a, b) => b.createdAt - a.createdAt);

/**
 * Ghép kết quả ước lượng lại vào món đang chờ. `asked` là bản món lúc gửi đi.
 * Trong lúc chờ mà người dùng đổi tên hoặc cách nấu lần nữa thì bỏ kết quả cũ.
 */
export function applyEstimate(current: Dish, asked: Dish, estimate: Estimate): Dish {
  if (normName(current.name) !== normName(asked.name) || current.method !== asked.method || !current.stale) return current;
  const fresh: Dish = { ...current, ...estimate, ...asked.manual, grams: asked.grams, stale: false, manual: undefined };
  // Số mới gõ trong lúc chờ thắng ước lượng; số đã gửi đi cùng yêu cầu thì vẫn co theo khẩu phần.
  const typedSince = Object.fromEntries(Object.entries(current.manual ?? {}).filter(([k, v]) => asked.manual?.[k as keyof typeof asked.manual] !== v));
  return { ...scaleDish(fresh, current.grams), ...typedSince };
}

/** Nhóm theo ngày, giữ thứ tự của danh sách vào. */
export function groupByDay(meals: Meal[]): Map<string, Meal[]> {
  const days = new Map<string, Meal[]>();
  for (const meal of meals) {
    const key = dayKey(meal.createdAt);
    days.set(key, [...(days.get(key) ?? []), meal]);
  }
  return days;
}

/** Các ngày có bữa ăn trong `span` ngày lịch ngay trước hôm nay (không kể hôm nay), mới nhất trước. */
export function earlierDays(meals: Meal[], now: number, span = 14): [string, Meal[]][] {
  const window = new Set<string>();
  for (let back = 1; back <= span; back++) {
    const d = new Date(now);
    d.setDate(d.getDate() - back);
    window.add(dayKey(d.getTime()));
  }
  return [...groupByDay(meals).entries()].filter(([day]) => window.has(day));
}

export const dayTotals = (meals: Meal[], ts: number) => totals(meals.filter((m) => dayKey(m.createdAt) === dayKey(ts)).flatMap((m) => m.dishes));

/** Tổng các bữa trước `meal` trong cùng ngày. */
export const totalsBefore = (meals: Meal[], meal: Meal) =>
  totals(meals.filter((m) => dayKey(m.createdAt) === dayKey(meal.createdAt) && m.createdAt < meal.createdAt).flatMap((m) => m.dishes));

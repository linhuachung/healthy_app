// Gợi ý ăn gì cho phần calo và protein còn lại. Số là ước lượng cho một phần thường gặp.
import { newId } from '../shared/ids.ts';
import type { Dish, Meal } from './types.ts';

export type FoodKind = 'meal' | 'protein' | 'carb' | 'side';

export interface Food {
  id: string;
  kind: FoodKind;
  grams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Chỉ có ở món lấy từ nhật ký của bạn. */
  name?: string;
}

const food = (id: string, kind: FoodKind, grams: number, kcal: number, protein: number, carbs: number, fat: number): Food => ({ id, kind, grams, kcal, protein, carbs, fat });

export const FOODS: Food[] = [
  food('chicken_breast', 'protein', 150, 240, 46, 0, 5),
  food('boiled_eggs', 'protein', 100, 150, 13, 1, 10),
  food('egg_whites', 'protein', 130, 65, 14, 1, 0),
  food('greek_yogurt', 'protein', 170, 130, 15, 8, 4),
  food('whey', 'protein', 30, 120, 24, 3, 2),
  food('tofu', 'protein', 200, 160, 17, 4, 9),
  food('steamed_fish', 'protein', 150, 180, 33, 0, 5),
  food('salmon', 'protein', 150, 310, 31, 0, 20),
  food('shrimp', 'protein', 150, 150, 32, 1, 2),
  food('beef_veg', 'protein', 200, 300, 28, 10, 16),
  food('lean_pork', 'protein', 120, 220, 34, 0, 9),
  food('rice', 'carb', 150, 195, 4, 43, 1),
  food('brown_rice', 'carb', 150, 170, 4, 36, 2),
  food('sweet_potato', 'carb', 200, 180, 3, 41, 0),
  food('oats', 'carb', 50, 190, 7, 33, 4),
  food('banana', 'side', 120, 105, 1, 27, 0),
  food('boiled_veg', 'side', 200, 60, 4, 10, 1),
  food('milk', 'side', 250, 150, 8, 12, 8),
  food('almonds', 'side', 30, 175, 6, 6, 15),
  food('pho', 'meal', 600, 450, 25, 60, 12),
  food('bun_cha', 'meal', 500, 600, 28, 70, 22),
  food('com_tam', 'meal', 450, 650, 30, 80, 23),
  food('banh_mi_egg', 'meal', 200, 420, 16, 48, 18),
  food('spring_rolls', 'meal', 240, 270, 15, 38, 5),
  food('chicken_salad', 'meal', 300, 320, 35, 12, 14),
];

/** Món bạn đã ăn từ 2 lần trở lên, lấy số của lần gần nhất. */
export function favourites(meals: Meal[]): Food[] {
  const seen = new Map<string, { dish: Dish; count: number }>();
  for (const meal of [...meals].sort((a, b) => b.createdAt - a.createdAt)) {
    for (const dish of meal.dishes) {
      if (dish.removed || dish.stale || dish.kcal <= 0) continue;
      const key = dish.name.trim().toLowerCase();
      const entry = seen.get(key);
      if (entry) entry.count++;
      else seen.set(key, { dish, count: 1 });
    }
  }
  return [...seen.entries()]
    .filter(([, e]) => e.count >= 2)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8)
    .map(([key, { dish }]) => ({ id: `mine:${key}`, kind: 'meal', name: dish.name, grams: dish.grams, kcal: dish.kcal, protein: dish.protein, carbs: dish.carbs, fat: dish.fat }));
}

export interface Option {
  foods: Food[];
  kcal: number;
  protein: number;
}

const goesWith = (a: Food, b: Food) => !(a.kind === 'meal' && b.kind === 'meal') && !(a.kind === b.kind) && !((a.kind === 'meal' && b.kind === 'carb') || (a.kind === 'carb' && b.kind === 'meal'));

/** Tối đa 3 lựa chọn không trùng món; `page` để xem loạt khác. */
export function suggest(kcalLeft: number, proteinLeft: number, extra: Food[] = [], page = 0): Option[] {
  if (kcalLeft < 100) return [];
  const all = [...extra, ...FOODS];
  const target = Math.min(kcalLeft, 700);
  const need = Math.max(0, Math.min(proteinLeft, 50));
  const options: (Option & { score: number })[] = [];
  const consider = (foods: Food[]) => {
    const kcal = foods.reduce((n, f) => n + f.kcal, 0);
    const protein = foods.reduce((n, f) => n + f.protein, 0);
    if (kcal > kcalLeft + 50) return;
    const fit = 1 - Math.abs(kcal - target) / target;
    const score = fit + (need ? (Math.min(protein, need) / need) * 1.5 : 0) + (foods.some((f) => f.name) ? 0.15 : 0);
    options.push({ foods, kcal, protein, score });
  };
  all.forEach((a, i) => {
    consider([a]);
    all.slice(i + 1).forEach((b) => goesWith(a, b) && consider([a, b]));
  });
  options.sort((a, b) => b.score - a.score);

  const used = new Set<string>();
  const distinct: Option[] = [];
  for (const { score, ...o } of options) {
    if (o.foods.some((f) => used.has(f.id))) continue;
    o.foods.forEach((f) => used.add(f.id));
    distinct.push(o);
  }
  if (!distinct.length) return [];
  const pages = Math.ceil(distinct.length / 3);
  const at = (page % pages) * 3;
  return distinct.slice(at, at + 3);
}

/** Đổi các món được chọn thành món trong nhật ký. */
export const dishesFromFoods = (foods: Food[], nameOf: (f: Food) => string): Dish[] =>
  foods.map((f) => ({ id: newId(), name: nameOf(f), method: 'khác', grams: f.grams, kcal: f.kcal, protein: f.protein, carbs: f.carbs, fat: f.fat, ingredients: [] }));

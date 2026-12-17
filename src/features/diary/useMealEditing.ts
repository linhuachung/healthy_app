// Sửa món trong một bữa, và hỏi lại Claude khi đổi tên hoặc cách nấu.
import { useState } from 'react';
import { renameDish } from '../../domain/meals/learning.ts';
import { applyEstimate, patchDish, upsertDish } from '../../domain/meals/meals.ts';
import type { Dish, Meal } from '../../domain/meals/types.ts';
import type { Settings } from '../../domain/settings/settings.ts';
import { useServices } from '../../services/ServicesContext';

export function useMealEditing(setMeals: (patch: (all: Meal[]) => Meal[]) => void, getContext: () => { meals: Meal[]; settings: Settings }) {
  const { ai, haptics } = useServices();
  /** id các món đang tính lại (lặp lại được nếu bấm nhiều lần). */
  const [busy, setBusy] = useState<string[]>([]);
  const [error, setError] = useState('');

  async function recalculate(mealId: string, dish: Dish) {
    setError('');
    setBusy((b) => [...b, dish.id]);
    try {
      const estimate = await ai.estimateDish(dish.name, dish.method, dish.grams, getContext().settings);
      setMeals((all) => patchDish(all, mealId, dish.id, (current) => applyEstimate(current, dish, estimate)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'estimate_failed');
    } finally {
      setBusy((b) => b.filter((_, i) => i !== b.indexOf(dish.id)));
    }
  }

  function saveDish(mealId: string, dish: Dish, needsRecalculation: boolean) {
    setMeals((all) => upsertDish(all, mealId, dish));
    if (needsRecalculation) recalculate(mealId, dish);
  }

  return {
    busy,
    error,
    clearError: () => setError(''),
    recalculate,
    saveDish,
    rename(mealId: string, dish: Dish, name: string) {
      const next = renameDish(dish, name, getContext().meals);
      haptics.select();
      saveDish(mealId, next, Boolean(next.stale));
    },
  };
}

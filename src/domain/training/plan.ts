// Khung lịch theo mục tiêu, số buổi, chỗ tập.
import type { Goal } from '../shared/goal.ts';
import { options } from './exercises.ts';
import type { Days, Item, Place, PlanDay, Role, Session, Swaps } from './types.ts';

/** [nhóm động tác, chọn bài thứ mấy, vai trò trong buổi] */
type Slot = [string, number, Role];

const TEMPLATES: Record<string, Slot[]> = {
  full_a: [['squat', 0, 'main'], ['hpush', 0, 'main'], ['hpull', 0, 'main'], ['hinge', 0, 'assist'], ['side', 0, 'iso'], ['core', 0, 'core']],
  full_b: [['hinge', 1, 'main'], ['vpush', 0, 'main'], ['vpull', 0, 'main'], ['hpush', 1, 'assist'], ['lunge', 0, 'assist'], ['biceps', 0, 'iso']],
  full_c: [['incline', 0, 'main'], ['squat', 1, 'assist'], ['hpull', 1, 'assist'], ['vpull', 1, 'assist'], ['ham', 0, 'iso'], ['triceps', 0, 'iso']],
  upper_a: [['hpush', 0, 'main'], ['hpull', 0, 'main'], ['incline', 0, 'assist'], ['vpull', 0, 'assist'], ['side', 0, 'iso'], ['biceps', 0, 'iso'], ['triceps', 0, 'iso']],
  lower_a: [['squat', 0, 'main'], ['hinge', 0, 'assist'], ['lunge', 0, 'assist'], ['ham', 0, 'iso'], ['calf', 0, 'iso'], ['core', 0, 'core']],
  upper_b: [['vpush', 0, 'main'], ['vpull', 1, 'main'], ['hpush', 1, 'assist'], ['hpull', 1, 'assist'], ['rear', 0, 'iso'], ['biceps', 2, 'iso'], ['triceps', 1, 'iso']],
  lower_b: [['hinge', 1, 'main'], ['squat', 1, 'assist'], ['glute', 0, 'assist'], ['quad', 0, 'iso'], ['calf', 0, 'iso'], ['core', 1, 'core']],
  push_a: [['hpush', 0, 'main'], ['vpush', 1, 'assist'], ['incline', 0, 'assist'], ['side', 0, 'iso'], ['triceps', 0, 'iso']],
  pull_a: [['vpull', 0, 'main'], ['hpull', 0, 'assist'], ['hpull', 1, 'assist'], ['rear', 0, 'iso'], ['biceps', 0, 'iso']],
  push_b: [['vpush', 0, 'main'], ['incline', 1, 'assist'], ['hpush', 2, 'assist'], ['side', 1, 'iso'], ['triceps', 1, 'iso']],
  pull_b: [['hpull', 0, 'main'], ['vpull', 1, 'assist'], ['hpull', 2, 'assist'], ['rear', 1, 'iso'], ['biceps', 2, 'iso']],
};
TEMPLATES.legs_a = TEMPLATES.lower_a;
TEMPLATES.legs_b = TEMPLATES.lower_b;

const SPLITS: Record<Days, string[]> = {
  3: ['full_a', 'full_b', 'full_c'],
  4: ['upper_a', 'lower_a', 'upper_b', 'lower_b'],
  5: ['upper_a', 'lower_a', 'push_b', 'pull_b', 'legs_b'],
  6: ['push_a', 'pull_a', 'legs_a', 'push_b', 'pull_b', 'legs_b'],
};

/** [số set, rep thấp nhất, rep cao nhất, giây nghỉ] */
const RX: Record<Goal, Record<Role, [number, number, number, number]>> = {
  bulk: { main: [4, 6, 10, 150], assist: [3, 8, 12, 90], iso: [3, 10, 15, 75], core: [3, 10, 15, 60] },
  cut: { main: [3, 6, 10, 120], assist: [3, 8, 12, 90], iso: [2, 12, 15, 60], core: [3, 10, 15, 45] },
  lean: { main: [3, 8, 12, 120], assist: [3, 10, 12, 75], iso: [3, 12, 15, 60], core: [3, 10, 15, 45] },
  maintain: { main: [3, 6, 10, 120], assist: [2, 8, 12, 90], iso: [2, 10, 15, 60], core: [2, 10, 15, 45] },
};

/** Phút cardio vừa sức mỗi tuần. */
export const CARDIO: Record<Goal, number> = { bulk: 60, cut: 150, lean: 90, maintain: 150 };

export function buildPlan(goal: Goal, days: Days, place: Place, swaps: Swaps = {}): PlanDay[] {
  return SPLITS[days].map((id) => {
    const used = new Set<string>();
    const items: Item[] = [];
    for (const [pattern, variant, role] of TEMPLATES[id]) {
      const list = options(pattern, place);
      const free = list.map((_, i) => list[(variant + i) % list.length]).find((e) => !used.has(e.id));
      if (!free) continue;
      const swapped = list.find((e) => e.id === swaps[free.id] && !used.has(e.id));
      const chosen = swapped ?? free;
      used.add(chosen.id);
      let [sets, min, max, rest] = RX[goal][role];
      if (chosen.kind === 'time') [min, max] = [30, 60];
      else if (chosen.kind === 'body') [min, max] = [8, 15];
      items.push({ id: chosen.id, base: free.id, sets, min, max, rest });
    }
    return { id, items };
  });
}

/** Buổi tiếp theo là buổi đứng sau buổi vừa tập, không gắn với thứ trong tuần. */
export function nextDay(plan: PlanDay[], sessions: Session[]): number {
  for (const s of sessions) {
    const at = plan.findIndex((d) => d.id === s.dayId);
    if (at >= 0) return (at + 1) % plan.length;
  }
  return 0;
}

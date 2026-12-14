// Lịch tập: thư viện bài, khung lịch theo mục tiêu, gợi ý mức tạ. Không có chữ cho người dùng (chữ ở i18n.ts).
import type { Goal } from './types';

export type Place = 'gym' | 'home';
export type Kind = 'weight' | 'body' | 'time';
export type Role = 'main' | 'assist' | 'iso' | 'core';
export type Days = 3 | 4 | 5 | 6;

export interface Exercise {
  id: string;
  pattern: string;
  places: Place[];
  kind: Kind;
  /** Mỗi lần tăng bao nhiêu kg. */
  step: number;
}

const GYM: Place[] = ['gym'];
const HOME: Place[] = ['home'];
const BOTH: Place[] = ['gym', 'home'];
const ex = (pattern: string, id: string, places: Place[], step = 2.5, kind: Kind = 'weight'): Exercise => ({ id, pattern, places, step, kind });

/** Trong cùng một nhóm động tác, bài đứng trước là lựa chọn mặc định. */
export const EXERCISES: Exercise[] = [
  ex('squat', 'back_squat', GYM, 5),
  ex('squat', 'leg_press', GYM, 5),
  ex('squat', 'goblet_squat', BOTH),
  ex('squat', 'hack_squat', GYM, 5),
  ex('hinge', 'rdl', GYM, 5),
  ex('hinge', 'deadlift', GYM, 5),
  ex('hinge', 'db_rdl', BOTH),
  ex('hinge', 'back_extension', GYM, 2.5, 'body'),
  ex('hinge', 'single_leg_rdl', HOME),
  ex('lunge', 'bulgarian', BOTH),
  ex('lunge', 'db_lunge', BOTH),
  ex('lunge', 'step_up', BOTH),
  ex('glute', 'hip_thrust', GYM, 5),
  ex('glute', 'glute_bridge', HOME),
  ex('quad', 'leg_extension', GYM),
  ex('quad', 'wall_sit', HOME, 0, 'time'),
  ex('ham', 'leg_curl', GYM),
  ex('ham', 'towel_curl', HOME, 0, 'body'),
  ex('calf', 'machine_calf', GYM, 5),
  ex('calf', 'db_calf', HOME),
  ex('hpush', 'bench', GYM),
  ex('hpush', 'floor_press', HOME),
  ex('hpush', 'db_bench', GYM),
  ex('hpush', 'chest_press', GYM),
  ex('hpush', 'push_up', BOTH, 0, 'body'),
  ex('incline', 'incline_db', GYM),
  ex('incline', 'incline_bar', GYM),
  ex('incline', 'decline_push_up', HOME, 0, 'body'),
  ex('vpush', 'ohp', GYM),
  ex('vpush', 'db_shoulder_press', BOTH),
  ex('vpush', 'machine_shoulder', GYM),
  ex('vpush', 'pike_push_up', HOME, 0, 'body'),
  ex('side', 'lateral_raise', BOTH, 1),
  ex('side', 'cable_lateral', GYM, 1),
  ex('rear', 'face_pull', GYM),
  ex('rear', 'reverse_fly', BOTH, 1),
  ex('vpull', 'lat_pulldown', GYM),
  ex('vpull', 'pull_up', GYM, 2.5, 'body'),
  ex('vpull', 'assisted_pull_up', GYM, 0, 'body'),
  ex('vpull', 'db_pullover', HOME),
  ex('hpull', 'barbell_row', GYM),
  ex('hpull', 'cable_row', GYM),
  ex('hpull', 'db_row', BOTH),
  ex('hpull', 'supported_row', GYM),
  ex('biceps', 'db_curl', BOTH, 1),
  ex('biceps', 'bar_curl', GYM),
  ex('biceps', 'hammer_curl', BOTH, 1),
  ex('triceps', 'pushdown', GYM),
  ex('triceps', 'overhead_ext', BOTH),
  ex('triceps', 'skull_crusher', GYM),
  ex('triceps', 'bench_dip', HOME, 0, 'body'),
  ex('core', 'plank', BOTH, 0, 'time'),
  ex('core', 'knee_raise', GYM, 0, 'body'),
  ex('core', 'cable_crunch', GYM),
  ex('core', 'dead_bug', BOTH, 0, 'body'),
  ex('core', 'reverse_crunch', BOTH, 0, 'body'),
];

const byId = new Map(EXERCISES.map((e) => [e.id, e]));
export const exercise = (id: string): Exercise => byId.get(id) ?? { id, pattern: '', places: BOTH, kind: 'weight', step: 2.5 };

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

export interface Item {
  id: string;
  /** Bài mặc định của chỗ này, để nhớ lựa chọn đổi bài. */
  base: string;
  sets: number;
  min: number;
  max: number;
  rest: number;
}

export interface PlanDay {
  id: string;
  items: Item[];
}

export type Swaps = Record<string, string>;

const options = (pattern: string, place: Place) => EXERCISES.filter((e) => e.pattern === pattern && e.places.includes(place));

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

/** Bài kế tiếp trong cùng nhóm, bỏ qua bài đã có trong buổi. Trả về chính nó nếu không còn bài nào khác. */
export function nextOption(id: string, place: Place, taken: string[]): string {
  const list = options(exercise(id).pattern, place);
  const at = list.findIndex((e) => e.id === id);
  for (let i = 1; i < list.length; i++) {
    const e = list[(at + i) % list.length];
    if (!taken.includes(e.id)) return e.id;
  }
  return id;
}

export interface LoggedSet {
  kg: number;
  reps: number;
}

export interface Session {
  id: string;
  startedAt: number;
  finishedAt: number;
  dayId: string;
  exercises: { id: string; planned: number; sets: LoggedSet[] }[];
}

export interface ActiveSet {
  kg: string;
  reps: string;
  done: boolean;
}

export interface ActiveExercise extends Omit<Item, 'sets'> {
  planned: number;
  sets: ActiveSet[];
}

export interface Active {
  id: string;
  startedAt: number;
  dayId: string;
  exercises: ActiveExercise[];
  rest?: { until: number };
}

export interface Training {
  days: Days;
  place: Place;
  /** Để trống thì theo mục tiêu trong Cài đặt. */
  goal?: Goal;
  swaps: Swaps;
  /** Mới nhất trước. */
  sessions: Session[];
  active?: Active;
  cardio: { at: number; minutes: number }[];
}

export const EMPTY_TRAINING: Training = { days: 3, place: 'gym', swaps: {}, sessions: [], cardio: [] };

/** Buổi tiếp theo là buổi đứng sau buổi vừa tập, không gắn với thứ trong tuần. */
export function nextDay(plan: PlanDay[], sessions: Session[]): number {
  for (const s of sessions) {
    const at = plan.findIndex((d) => d.id === s.dayId);
    if (at >= 0) return (at + 1) % plan.length;
  }
  return 0;
}

export const lastOf = (id: string, sessions: Session[]) => {
  for (const s of sessions) {
    const found = s.exercises.find((e) => e.id === id && e.sets.length);
    if (found) return found;
  }
  return undefined;
};

export type Advice = 'first' | 'up' | 'more' | 'hold';

/** Đủ set và set nào cũng chạm rep cao nhất thì tăng tạ; chưa thì giữ mức cũ. */
export function advise(item: Item, sessions: Session[]): { advice: Advice; sets: LoggedSet[] } {
  const last = lastOf(item.id, sessions);
  const fresh = (kg: number, reps: (i: number) => number) => Array.from({ length: item.sets }, (_, i) => ({ kg, reps: reps(i) }));
  if (!last) return { advice: 'first', sets: fresh(0, () => item.min) };

  const e = exercise(item.id);
  const top = Math.max(...last.sets.map((s) => s.kg));
  const same = (i: number) => last.sets[Math.min(i, last.sets.length - 1)];
  const full = last.sets.length >= Math.min(item.sets, last.planned) && last.sets.every((s) => s.reps >= item.max);
  if (full && top > 0 && e.step > 0) return { advice: 'up', sets: fresh(top + e.step, () => item.min) };
  const short = last.sets.some((s) => s.reps < item.min);
  return { advice: short ? 'hold' : 'more', sets: Array.from({ length: item.sets }, (_, i) => ({ ...same(i) })) };
}

export function startSession(day: PlanDay, sessions: Session[], id: string, now: number): Active {
  return {
    id,
    startedAt: now,
    dayId: day.id,
    exercises: day.items.map(({ sets, ...item }) => ({
      ...item,
      planned: sets,
      sets: advise({ ...item, sets }, sessions).sets.map((s) => ({ kg: s.kg ? String(s.kg) : '', reps: String(s.reps), done: false })),
    })),
  };
}

const num = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1000) : 0;
};

/** Chỉ giữ set đã tick và có số rep. Không có set nào thì coi như không tập. */
export function finishSession(active: Active, now: number): Session | null {
  const exercises = active.exercises
    .map((e) => ({ id: e.id, planned: e.planned, sets: e.sets.filter((s) => s.done && num(s.reps) > 0).map((s) => ({ kg: num(s.kg), reps: Math.round(num(s.reps)) })) }))
    .filter((e) => e.sets.length);
  return exercises.length ? { id: active.id, startedAt: active.startedAt, finishedAt: now, dayId: active.dayId, exercises } : null;
}

/** 0 giờ thứ Hai của tuần chứa `now`. */
export function weekStart(now: number): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export const setCount = (s: Session) => s.exercises.reduce((n, e) => n + e.sets.length, 0);
export const volume = (s: Session) => s.exercises.reduce((n, e) => n + (exercise(e.id).kind === 'time' ? 0 : e.sets.reduce((m, set) => m + set.kg * set.reps, 0)), 0);

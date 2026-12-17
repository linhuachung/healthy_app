// Thư viện bài tập. Tên và hướng dẫn ở i18n (khóa exercises).
import type { Exercise, Kind, Place } from './types.ts';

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

export const options = (pattern: string, place: Place) => EXERCISES.filter((e) => e.pattern === pattern && e.places.includes(place));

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

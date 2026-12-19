// Buổi đang tập: bắt đầu, ghi set, tick, đổi bài, nghỉ, kết thúc. Hàm thuần, không sửa dữ liệu cũ.
import { parseAmount, parseSetNumber as num } from '../shared/numbers.ts';
import { exercise, nextOption } from './exercises.ts';
import { advise } from './progress.ts';
import type { Active, ActiveExercise, LoggedSet, Place, PlanDay, Session } from './types.ts';

type Format = (n: number) => string;

/** Giới hạn một ô: gõ quá thì báo lỗi, không lặng lẽ cắt. */
export const MAX_KG = 1000;
export const MAX_REPS = 1000;
export const MAX_SECONDS = 3600;
export type SetProblem = 'empty' | 'invalid' | 'tooBig';

/**
 * Ô kg/rep của một set có dùng được không. null = dùng được (hoặc được phép để trống).
 * Kg bắt buộc với bài có tạ, tùy chọn với bài thể trọng; rep (giây) luôn bắt buộc.
 * Ô trống là 'empty'; có gõ mà không đọc được hoặc bằng 0 là 'invalid'; quá giới hạn là 'tooBig'.
 */
export function checkSet(id: string, field: 'kg' | 'reps', value: string): SetProblem | null {
  const kind = exercise(id).kind;
  const required = field === 'reps' || kind === 'weight';
  if (!value.trim()) return required ? 'empty' : null;
  const { value: n, error } = parseAmount(value, field === 'kg' ? MAX_KG : kind === 'time' ? MAX_SECONDS : MAX_REPS);
  if (error === 'tooBig') return 'tooBig';
  if (error) return 'invalid';
  return n > 0 || !required ? null : 'invalid';
}

/** Giới hạn trên của ô (để báo lỗi nêu đúng số). */
export const maxFor = (id: string, field: 'kg' | 'reps') => (field === 'kg' ? MAX_KG : exercise(id).kind === 'time' ? MAX_SECONDS : MAX_REPS);

/**
 * Bản nháp buổi tập đang lưu: ô không dùng được (-5, abc, 99999) bị xóa trống và set đó bỏ tick,
 * để mở lại app không gặp lại số rác. Ô trống hợp lệ giữ nguyên.
 */
export function sanitizeActive(active: Active): Active {
  const clean = (id: string, field: 'kg' | 'reps', v: string) => {
    const p = checkSet(id, field, v);
    return p === 'invalid' || p === 'tooBig' ? '' : v;
  };
  return {
    ...active,
    exercises: active.exercises.map((e) => ({
      ...e,
      sets: e.sets.map((s) => {
        const kg = exercise(e.id).kind === 'time' ? s.kg : clean(e.id, 'kg', s.kg);
        const reps = clean(e.id, 'reps', s.reps);
        return kg === s.kg && reps === s.reps ? s : { ...s, kg, reps, done: false };
      }),
    })),
  };
}
/** Số kg điền sẵn đi qua `fmt` để cùng dấu thập phân với phần còn lại của app (42,5). */
/**
 * Số kg để điền sẵn và hiện lịch sử. `fmt` làm tròn 1 chữ số (21,25 thành 21,3) nên chỉ mượn dấu thập phân của nó.
 * Tối đa 2 chữ số lẻ, vì 3 chữ số sẽ bị đọc là phân cách hàng nghìn.
 */
export const formatKg = (n: number, fmt: Format) => String(Math.round(n * 100) / 100).replace('.', fmt(0.5).includes(',') ? ',' : '.');
const toInput = (fmt: Format) => (s: LoggedSet) => ({ kg: s.kg ? formatKg(s.kg, fmt) : '', reps: String(s.reps), done: false });

export function startSession(day: PlanDay, sessions: Session[], id: string, now: number, fmt: Format = String): Active {
  return {
    id,
    startedAt: now,
    dayId: day.id,
    exercises: day.items.map(({ sets, ...item }) => ({ ...item, planned: sets, sets: advise({ ...item, sets }, sessions).sets.map(toInput(fmt)) })),
  };
}

/** Chỉ giữ set đã tick và có số rep. Không có set nào thì coi như không tập. */
export function finishSession(active: Active, now: number): Session | null {
  const exercises = active.exercises
    .map((e) => ({ id: e.id, planned: e.planned, sets: e.sets.filter((s) => s.done && num(s.reps) > 0).map((s) => ({ kg: num(s.kg), reps: Math.round(num(s.reps)) })) }))
    .filter((e) => e.sets.length);
  return exercises.length ? { id: active.id, startedAt: active.startedAt, finishedAt: now, dayId: active.dayId, exercises } : null;
}

export const setCount = (s: Session) => s.exercises.reduce((n, e) => n + e.sets.length, 0);
export const volume = (s: Session) => s.exercises.reduce((n, e) => n + (exercise(e.id).kind === 'time' ? 0 : e.sets.reduce((m, set) => m + set.kg * set.reps, 0)), 0);

/** Buổi mới xong chưa tới nửa số set: hỏi lại trước khi lưu, vì lưu là chuyển sang buổi tiếp theo. */
export function isShort(active: Active): boolean {
  const sets = active.exercises.flatMap((e) => e.sets);
  return sets.filter((s) => s.done).length * 2 < sets.length;
}

export const isDone = (e: ActiveExercise) => e.sets.every((s) => s.done);

export const patchExercise = (a: Active, i: number, patch: (e: ActiveExercise) => ActiveExercise): Active => ({
  ...a,
  exercises: a.exercises.map((e, j) => (j === i ? patch(e) : e)),
});

/** Gõ số ở một set thì các set chưa tập phía sau đang giống nó đổi theo (chỉ với kg). */
export function typeIntoSet(e: ActiveExercise, at: number, field: 'kg' | 'reps', value: string): ActiveExercise {
  const before = e.sets[at][field];
  // Sửa một set đã tick thành số không dùng được thì bỏ tick, để không lọt vào lịch sử.
  const stillValid = checkSet(e.id, field, value) === null;
  return { ...e, sets: e.sets.map((s, j) => (j === at ? { ...s, [field]: value, done: s.done && stillValid } : field === 'kg' && j > at && !s.done && s.kg === before ? { ...s, [field]: value } : s)) };
}

export type TickResult =
  | { missing: 'kg' | 'reps'; problem: SetProblem }
  | {
      apply: (a: Active, now: number) => Active;
      /** Vừa tick xong set cuối của bài này: mở bài chưa xong tiếp theo (-1 nếu hết). */
      openNext?: number;
    };

/** Tick hoặc bỏ tick một set. Tick thì bắt đầu nghỉ, trừ set cuối cùng của cả buổi. */
export function toggleSet(active: Active, i: number, at: number): TickResult {
  const e = active.exercises[i];
  const set = e.sets[at];
  if (!set.done) {
    // Bài có tạ mà bỏ trống kg thì lần sau không gợi ý được. Bài tính giờ không có ô kg.
    for (const field of exercise(e.id).kind === 'time' ? (['reps'] as const) : (['kg', 'reps'] as const)) {
      const problem = checkSet(e.id, field, set[field]);
      if (problem) return { missing: field, problem };
    }
  }
  const sets = e.sets.map((s, j) => (j === at ? { ...s, done: !s.done } : s));
  const finishedExercise = sets.every((s) => s.done);
  const lastOfAll = finishedExercise && active.exercises.every((x, j) => j === i || isDone(x));
  return {
    apply: (a, now) => ({
      ...a,
      rest: !set.done && !lastOfAll ? { until: now + e.rest * 1000 } : undefined,
      exercises: a.exercises.map((x, j) => (j === i ? { ...x, sets } : x)),
    }),
    openNext: !set.done && finishedExercise ? active.exercises.findIndex((x, j) => j !== i && !isDone(x)) : undefined,
  };
}

/** Đổi sang bài khác cùng nhóm. Trả null nếu không còn bài nào khác. */
export function swapExercise(active: Active, i: number, place: Place, sessions: Session[], fmt: Format = String) {
  const e = active.exercises[i];
  const id = nextOption(e.id, place, active.exercises.map((x) => x.id));
  if (id === e.id) return null;
  const kind = exercise(id).kind;
  // Khoảng rep đi theo loại bài mới.
  const range = kind === 'time' ? { min: 30, max: 60 } : kind === 'body' ? { min: 8, max: 15 } : exercise(e.id).kind === 'weight' ? { min: e.min, max: e.max } : { min: 8, max: 12 };
  const sets = advise({ ...e, ...range, id, sets: e.planned }, sessions).sets;
  return { base: e.base, id, apply: (x: ActiveExercise): ActiveExercise => ({ ...x, ...range, id, sets: sets.map(toInput(fmt)) }) };
}

export const addSet = (e: ActiveExercise): ActiveExercise => ({ ...e, sets: [...e.sets, { ...e.sets[e.sets.length - 1], done: false }] });
export const dropSet = (e: ActiveExercise): ActiveExercise => ({ ...e, sets: e.sets.slice(0, -1) });
export const extendRest = (a: Active): Active => (a.rest ? { ...a, rest: { until: a.rest.until + 15000 } } : a);
export const clearRest = (a: Active): Active => ({ ...a, rest: undefined });

/** Quên bấm Xong buổi thì sau 3 tiếng vẫn để máy tự tắt màn hình. */
export const shouldKeepAwake = (active: Active | undefined, inWorkout: boolean, now: number) => Boolean(active && inWorkout && now - active.startedAt < 3 * 3_600_000);

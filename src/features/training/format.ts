// Chữ hiển thị của lịch tập. Thuần TypeScript, test bằng node được.
import { exercise } from '../../domain/training/exercises.ts';
import { formatKg, maxFor, type SetProblem } from '../../domain/training/session.ts';
import type { LoggedSet } from '../../domain/training/types.ts';
import type { Strings } from '../../i18n/index.ts';

export const minutesSeconds = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Tên ngày tập. Thêm A/B/C khi trong lịch có hai buổi cùng loại, hoặc khi buổi không còn nằm trong lịch (đã đổi giáo án) để khỏi mất chữ. */
export function dayTitle(t: Strings, dayId: string, planIds: string[]) {
  const base = dayId.replace(/_[abc]$/, '');
  const twins = planIds.filter((id) => id.replace(/_[abc]$/, '') === base).length > 1;
  const lettered = base !== dayId && (twins || !planIds.includes(dayId));
  return `${t.train.days_[base] ?? base}${lettered ? ` ${dayId.slice(-1).toUpperCase()}` : ''}`;
}

/** Câu báo khi tick set mà ô kg/rep chưa dùng được: đúng ô, đúng lý do (trống, không đọc được, quá lớn). */
export function setProblemText(t: Strings, id: string, field: 'kg' | 'reps', problem: SetProblem) {
  const seconds = exercise(id).kind === 'time';
  if (problem === 'empty') return field === 'kg' ? t.train.needKg : t.train.needReps;
  if (problem === 'tooBig') return t.train.setTooBig(`${t.fmt(maxFor(id, field))} ${field === 'kg' ? t.train.kg : seconds ? t.train.seconds : t.train.reps}`);
  return field === 'kg' ? t.train.kgInvalid : seconds ? t.train.secondsInvalid : t.train.repsInvalid;
}

export const exerciseName = (t: Strings, id: string) => t.exercises[id]?.[0] ?? id;

/** "40 kg × 8, 8, 7" hoặc "12, 10, 9" khi không có tạ. */
export function describeSets(t: Strings, id: string, sets: LoggedSet[]) {
  const unit = exercise(id).kind === 'time' ? ` ${t.train.seconds}` : '';
  const groups: { kg: number; reps: number[] }[] = [];
  for (const s of sets) {
    const last = groups[groups.length - 1];
    if (last && last.kg === s.kg) last.reps.push(s.reps);
    else groups.push({ kg: s.kg, reps: [s.reps] });
  }
  return groups.map((g) => `${g.kg ? `${formatKg(g.kg, t.fmt)} kg × ` : ''}${g.reps.join(', ')}${unit}`).join('; ');
}

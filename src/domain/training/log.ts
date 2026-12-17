// Sổ tập: cardio, lịch sử, thống kê tuần.
import { weekStart } from '../shared/dates.ts';
import type { Session, Training } from './types.ts';

export const addCardio = (t: Training, minutes: number, at: number): Training => ({ ...t, cardio: [...t.cardio.slice(-200), { at, minutes }] });
export const undoCardio = (t: Training): Training => ({ ...t, cardio: t.cardio.slice(0, -1) });
export const removeSession = (t: Training, id: string): Training => ({ ...t, sessions: t.sessions.filter((x) => x.id !== id) });
export const completeSession = (t: Training, session: Session): Training => ({ ...t, active: undefined, sessions: [session, ...t.sessions] });

export function weekSummary(t: Training, now: number) {
  const since = weekStart(now);
  const cardio = t.cardio.filter((x) => x.at >= since);
  return {
    sessions: t.sessions.filter((s) => s.startedAt >= since).length,
    cardio,
    minutes: cardio.reduce((n, x) => n + x.minutes, 0),
  };
}

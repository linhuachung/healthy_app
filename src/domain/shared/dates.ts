// Mọi phép tính ngày, tuần dùng giờ địa phương của máy.
export const DAY_MS = 86_400_000;
/** Cân nặng chỉ xem và đồng bộ trong 90 ngày gần nhất. */
export const HISTORY_DAYS = 90;

export function dayKey(ts: number): string {
  const d = new Date(ts);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/** 0 giờ thứ Hai của tuần chứa `now`. */
export function weekStart(now: number): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

/** Đầu ngày của hôm nay và 6 ngày trước, cũ nhất đứng trước. */
export function lastSevenDays(now = Date.now()): { start: Date; end: Date }[] {
  return [6, 5, 4, 3, 2, 1, 0].map((back) => {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - back);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, end: back ? end : new Date(now) };
  });
}

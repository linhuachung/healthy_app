// Định dạng số và tên tháng dùng cho chữ hiển thị.
const number = (decimal: string, group: string) => (n: number) => {
  const [whole, part] = String(Math.round(n * 10) / 10).split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, group) + (part ? decimal + part : '');
};
export const viNumber = number(',', '.');
export const enNumber = number('.', ',');
export const two = (n: number) => String(n).padStart(2, '0');
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Giờ trong ngày, tính theo giờ máy (không phụ thuộc Intl/locale của máy). 07:30 */
export const viClock = (ts: number) => {
  const d = new Date(ts);
  return `${two(d.getHours())}:${two(d.getMinutes())}`;
};
/** 7:30 AM */
export const enClock = (ts: number) => {
  const d = new Date(ts);
  return `${d.getHours() % 12 || 12}:${two(d.getMinutes())} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
};
/** Số ít khi n = 1, còn lại số nhiều (tiếng Anh). 1 set, 2 sets. */
export const plural = (n: number, one: string, many: string = `${one}s`) => `${n} ${n === 1 ? one : many}`;

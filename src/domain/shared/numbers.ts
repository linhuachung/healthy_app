// Đọc số và chữ từ dữ liệu không tin được (người dùng gõ, Claude trả về).
/** Số dương, chấp nhận dấu phẩy thập phân; không đọc được thì 0. */
export const parseNumber = (v: unknown) => {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
export const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
export const round1 = (n: number) => Math.round(n * 10) / 10;

/** Số trong ô kg / rep lúc đang tập, chặn trên 1000 để gõ nhầm không phá thống kê. */
export const parseSetNumber = (s: string) => {
  // Đọc giống lúc kiểm ô (`checkSet`), để "1.000" không được kiểm là 1000 mà ghi là 1.
  return Math.min(parseAmount(s, Number.MAX_SAFE_INTEGER).value, 1000);
};

/** Một khẩu phần quá 5 kg thì coi là gõ nhầm. */
export const MAX_GRAMS = 5000;

export type AmountParse = { value: number; error?: 'empty' | 'invalid' | 'tooBig' };
export type GramsParse = { grams: number; error?: AmountParse['error'] };

/**
 * Đọc một số người dùng gõ. Khác `parseNumber`: "1.500" và "1,500" (đúng 3 chữ số sau dấu,
 * phần đầu không bắt đầu bằng 0) là một nghìn rưỡi chứ không phải 1,5; "1,5" vẫn là 1,5.
 * Quá `max` thì báo lỗi thay vì lặng lẽ cắt.
 */
export function parseAmount(input: string, max: number): AmountParse {
  const s = input.trim().replace(/\s/g, '');
  if (!s) return { value: 0, error: 'empty' };
  let plain: string;
  if (/^[1-9]\d{0,2}([.,]\d{3})+$/.test(s)) plain = s.replace(/[.,]/g, '');
  else if (/^[1-9]\d{0,2}(\.\d{3})+,\d+$/.test(s)) plain = s.replace(/\./g, '').replace(',', '.');
  else if (/^[1-9]\d{0,2}(,\d{3})+\.\d+$/.test(s)) plain = s.replace(/,/g, '');
  else if (/^\d+([.,]\d+)?$/.test(s)) plain = s.replace(',', '.');
  else return { value: 0, error: 'invalid' };
  const n = Number(plain);
  if (!Number.isFinite(n)) return { value: 0, error: 'invalid' };
  if (n > max) return { value: 0, error: 'tooBig' };
  return { value: n };
}

/** Số gram nguyên, tối đa `MAX_GRAMS`. Gõ 0 (hoặc nhỏ hơn nửa gram) là số không dùng được, không phải ô trống. */
export function parseGrams(input: string): GramsParse {
  const { value, error } = parseAmount(input, MAX_GRAMS);
  if (error) return { grams: 0, error };
  const grams = Math.round(value);
  return grams > 0 ? { grams } : { grams: 0, error: 'invalid' };
}

// Địa chỉ máy chủ nào được chấp nhận. Dùng cho cả màn Cài đặt và adapter gọi Claude.
declare const __DEV__: boolean | undefined;

/** Chỉ nhận https. Riêng bản debug cho phép http tới máy tính đang chạy emulator, để test e2e. */
export function allowedServer(url: string): boolean {
  if (url.startsWith('https://')) return true;
  const dev = typeof __DEV__ !== 'undefined' && __DEV__ === true;
  return dev && /^http:\/\/(10\.0\.2\.2|localhost)(:\d+)?$/.test(url);
}

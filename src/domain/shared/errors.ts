// Mã lỗi của app. Lỗi ném ra là `new Error(mã)`; chữ hiển thị nằm ở src/i18n (khóa errors).
// Thêm mã mới: thêm ở đây VÀ ở cả vi.ts, en.ts (test/i18n.test.mjs kiểm tra).
export const ERROR_CODES = [
  'no_server', 'bad_server', 'server_key_invalid', 'upstream_unreachable', 'timeout', 'network', 'rate_limit', 'daily_limit', 'service_full', 'overloaded', 'refused', 'truncated',
  'unreadable_reply', 'bad_data', 'estimate_failed', 'health_unavailable', 'health_denied', 'camera_denied', 'image_failed',
  'photo_failed', 'unknown', 'bad_image', 'analyze_failed', 'barcode_missing', 'barcode_busy', 'bad_backup', 'backup_failed',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

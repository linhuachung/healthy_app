/**
 * Địa chỉ máy chủ của GymFood (thư mục server/), `npm run setup` trong server/ tự điền.
 * Phải điền trước khi build bản phát hành, nếu không các phần dùng AI sẽ báo chưa sẵn sàng.
 * Không bao giờ đặt API key trong app: ai có file cài cũng lấy ra được.
 */
export const SERVER_URL: string = '';

/** Bản debug gọi máy chủ giả trên máy tính đang chạy emulator (e2e/mock-server.mjs). */
export const DEV_SERVER_URL = 'http://10.0.2.2:8787';

# ADR-0006: Sức khỏe tách theo nền tảng bằng đuôi file của Metro

Ngày: 14/12/2026. Trạng thái: đã áp dụng.

## Quyết định
`infra/health/health.ios.ts` (HealthKit), `health.android.ts` (Health Connect), `health.d.ts` (chỉ kiểu cho TypeScript). Chỉ `createServices.ts` import, và ghi `'../infra/health/health'` không đuôi.

## Lý do
Thư viện của nền tảng này không được nạp trên nền tảng kia; `Platform.select` vẫn đóng gói cả hai.

## Lưu ý
Không bao giờ tạo `health.ts`: nó che mất hai file theo nền tảng.

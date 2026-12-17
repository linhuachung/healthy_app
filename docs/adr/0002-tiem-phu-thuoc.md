# ADR-0002: Tiêm phụ thuộc bằng React context, không dùng thư viện

Ngày: 14/12/2026. Trạng thái: đã áp dụng.

## Quyết định
`createServices()` tạo một đối tượng `Services` một lần; `ServicesProvider` đưa xuống; màn hình gọi `useServices()`.

## Lý do
React context đủ cho khoảng chục cổng, không thêm phụ thuộc, không cần decorator hay reflect-metadata.

## Hệ quả
Thiếu provider thì `useServices` ném lỗi ngay. Code ngoài React (domain) không lấy được cổng — đúng ý đồ.

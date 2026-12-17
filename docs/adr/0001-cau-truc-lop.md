# ADR-0001: Domain thuần, ports/adapters, giao diện theo tính năng

Ngày: 14/12/2026. Trạng thái: đã áp dụng.

## Bối cảnh
`App.tsx` chứa cả điều hướng, lưu trữ, gọi AI và quy tắc sửa món; các màn hình dài 200–450 dòng trộn tính toán với giao diện và gọi thẳng thư viện. Chủ dự án yêu cầu tách theo SOLID để bảo trì lâu dài.

## Quyết định
`domain` (thuần) ← `services/ports` ← `infra`; giao diện chia theo tính năng; `app` ghép lại. Luật import được test kiểm tra.

## Đã cân nhắc
- Chia theo loại (`components/`, `hooks/`, `utils/`): sửa một tính năng phải nhảy khắp nơi.
- Clean Architecture đầy đủ (use case, repository cho từng thực thể): quá nhiều lớp cho app cỡ này.

## Hệ quả
Nhiều file nhỏ hơn, có thêm bước khai cổng khi cần thư viện mới. Quy tắc nghiệp vụ test được bằng node.

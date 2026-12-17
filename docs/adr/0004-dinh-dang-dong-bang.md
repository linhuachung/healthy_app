# ADR-0004: Đóng băng định dạng lưu trữ và giao tiếp

Ngày: 14/12/2026. Trạng thái: đã áp dụng.

## Quyết định
Khóa AsyncStorage, tên Keychain, file sao lưu `version: 1`, hợp đồng máy chủ và mã lỗi không đổi khi tái cấu trúc. Test so mẫu (`backup.golden`, `prompts`), test lưu trữ và test hợp đồng canh giữ.

## Hệ quả
Muốn đổi định dạng thì tăng version hoặc khóa mới, viết bước chuyển đổi, cập nhật PERSISTENCE.md.

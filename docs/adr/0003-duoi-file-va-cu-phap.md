# ADR-0003: Import có đuôi .ts và chỉ dùng cú pháp xóa được

Ngày: 14/12/2026. Trạng thái: đã áp dụng.

## Bối cảnh
Test chạy bằng `node --experimental-strip-types`, không cần Jest hay bước build. Node chỉ xóa kiểu, không biên dịch, và đòi đuôi file khi import tương đối.

## Quyết định
- File node nạp ghi đuôi `.ts`, dùng `import type` cho kiểu.
- Bật `erasableSyntaxOnly` (cấm `enum`, `namespace`, tham số thuộc tính).
- File `.tsx` import không đuôi như thường; Metro xử lý được cả hai.

## Hệ quả
Test nhanh, không cấu hình. Đổi lại phải nhớ quy tắc đuôi file (test kiến trúc nhắc).

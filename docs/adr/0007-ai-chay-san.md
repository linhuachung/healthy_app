# ADR-0007: AI chạy sẵn, người dùng không nhập gì

Ngày: 19/12/2026. Trạng thái: đã chọn. Thay cho cách cũ (người dùng dán API key hoặc mã truy cập).

## Bối cảnh

Bản trước bắt người dùng dán Claude API key. Trong vòng thử với 10 người dùng giả định, đây là chỗ nhiều người bỏ cuộc nhất, và chủ dự án xác định đây là lỗi chí mạng. Đặt key vào app thì không được: ai có file cài cũng lấy ra được.

## Quyết định

- API key chỉ nằm trên máy chủ (`server/`, Cloudflare Workers).
- Mở app là app gọi `POST /v1/register` ngầm (`ai.connect()` trong `Shell`) và nhận mã ẩn danh có chữ ký. Lúc đó mất mạng thì im lặng, lần phân tích đầu tự xin lại. Máy chủ không lưu danh sách mã.
- App chỉ gửi **việc** (`AiTask`) và ảnh. Máy chủ kiểm tra bằng `readTask` rồi tự dựng câu dặn và schema bằng `buildTask`, nên không dùng máy chủ để hỏi chuyện khác được.
- Hạn mức ngày theo máy, theo mạng và tổng, đếm trong một Durable Object. Thiếu cấu hình thì máy chủ ngừng, không chạy kiểu không hạn mức.

## Hệ quả

- Chủ app trả toàn bộ phí API. `TOTAL_DAILY` là trần chi tiêu; hết trần thì mọi người phải đợi hôm sau.
- Ai cũng xin được mã mới, nên hạn mức theo máy không chặn được người cố tình. Hạn mức theo mạng và tổng mới là chốt chặn. Muốn chặt hơn thì thêm Play Integrity / App Attest.
- Nhiều người sau cùng một mạng di động (CGNAT) dùng chung hạn mức mạng.
- Đổi câu dặn chỉ cần đưa máy chủ lên lại. Thêm loại việc mới thì phải đưa máy chủ lên trước khi phát hành app.
- Máy chủ phải chạy thì phần AI mới dùng được; gõ tay, lịch tập, cân nặng vẫn chạy khi không có máy chủ.

# Kiểm thử vòng 4: chạy trọn bộ flow Maestro (17/12/2026)

Máy: `emulator-5554` (driver Maestro 7001), APK đã cài sẵn (cập nhật lúc 19:05:51 ngày 17/12), máy chủ AI giả cổng 8787.

```sh
LOGS=D:/dev/run1217 e2e/run-flows.sh emulator-5554 7001 e2e/flows/meal e2e/flows/label e2e/flows/training e2e/flows/shell
```

## Kết quả

**36/36 PASS, 0 FAIL**, tất cả đạt ngay lần thử đầu. Số lần rớt adb: **0**. Tổng thời gian: **32 phút 58 giây** (19:06 đến 19:39).

| Khu | Số flow | Kết quả | Flow |
| --- | --- | --- | --- |
| meal | 10 | 10 PASS | add-dish-keyboard, background-toast, capture-edit-delete, errors-bad, errors-limit, errors, manual-kcal-kept, suggestions, typed-validation-macro, typed-validation |
| label | 7 | 7 PASS | add-to-diary, ai-error-bad-code, ai-error-limit, barcode-typed, gram-input, gram-zero, max-photos |
| training | 11 | 11 PASS | cardio, english-plurals, kg-prefill, last-set, plan-editor, rest-notification, resume-discard, set-entry, set-validation, third-day-title, title-keeps-a |
| shell | 8 | 8 PASS | back, body-range-message, body, clock-and-old-days, health-denied, restore-english, settings-keyboard, settings-profile |

## Lỗi

Không có flow nào rớt, nên không có lỗi app thật mới, flow sai hay chập chờn môi trường cần phân loại. Không sửa flow, seed hay mã nguồn.

`shell/health-denied` (từng được ghi là cần xem lại trong `TESTING.md`) đạt, và flow có assert câu "Chưa cho phép đọc dữ liệu sức khỏe...". Flow này chỉ phủ trường hợp từ chối toàn bộ quyền, chưa phủ cấp quyền một phần.

## Ngoài phạm vi lượt này

- Các mục kiểm bằng mắt trong `NEXT_SESSION.md` (cỡ chữ lớn, định dạng số, giờ tiếng Anh) không làm.
- iOS, Claude API thật, quét mã vạch bằng camera, Apple Health chưa kiểm.

Log từng flow: `D:/dev/run1217/`, kết quả thô: `D:/dev/run1217/result.txt`.

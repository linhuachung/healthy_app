# Lỗi đã biết

## Từ vòng 5 (19/12/2026)

- Thông báo hết giờ nghỉ ở set đầu: đã sửa trong mã (xin quyền sớm, kiểm lại giờ). Cần máy thật có khóa màn hình để chắc.
- Ai cố tình gõ đúng 2.200 kcal và 130 g mà không điền hồ sơ thì vẫn thấy dải "chưa đặt mục tiêu".
- Nhãn chụp bằng ảnh: đồ uống hay đồ ăn là do AI nói; AI nói sai thì lưới chặn dùng sai bảng mốc.
- Sữa có đường tự nhiên trên 5 g/100 ml bị giữ ở "Vừa phải" (thuế của Anh miễn cho đồ uống từ 75% sữa, app không biết tỉ lệ sữa).
- Chụp xong rồi app bị tắt hẳn khi đang nhận diện: mất ảnh đó (D01).
- Đang sửa món mà bấm Back thì bỏ thay đổi, không hỏi lại. Hủy lúc đang nhận diện không ngắt được yêu cầu đã gửi, vẫn trừ lượt.
- Khôi phục sao lưu: bấm đôi có thể hiện lỗi giả; file rỗng vẫn khôi phục được (xóa sạch dữ liệu, có hiện "0 bữa ăn"); file từ bản app mới hơn bị báo là "không phải bản sao lưu".
- Chưa có trang quyền riêng tư và nút xóa toàn bộ dữ liệu. **Phải có trước khi đưa app cho người ngoài.**

Các lỗi này **có từ trước** đợt tách module. Đợt đó cố ý giữ nguyên hành vi nên chưa sửa. Sửa thì làm riêng, kèm test.

## Lỗi do tester tìm ra, chưa sửa (15/12/2026)

Tất cả đã có từ trước đợt tách module.

Đã sửa, kèm test `test/inputValidation.test.mjs` (chưa xem trên máy):
- E1: ô Calo/Protein/Carb/Fat báo lỗi bằng chữ và không lưu; calo 0 cho món có macro bị từ chối (`typedProblems`, `dishEdit.ts`).
- E2: gram `0` báo "không đọc được" như các lỗi gram khác (`parseGrams`), nút Lưu khóa thật.
- E6: kg/rep có giới hạn và câu báo đúng ngữ cảnh (`checkSet`, `session.ts`); bản nháp không giữ ô rác (`sanitizeActive`, lọc ở `repository.ts`).
- E8: ô tự nhập dùng `t.fmt` (vi: `0,6`).
- Câu báo số đo ngoài khoảng nêu tên ô và khoảng hợp lệ.

Còn lại: chưa có test giao diện cho thông báo lỗi (chỉ test hàm thuần và câu chữ). Giới hạn kg 1.000 / rep 1.000 / giây 3.600 là chọn tạm, chỉnh ở `MAX_KG`, `MAX_REPS`, `MAX_SECONDS`.


## Cần xác minh: từ chối quyền sức khỏe

Đã rà logic: `useHealthSync` không làm lọt lỗi từ chối (xem `syncHealth.ts`). Nhưng adapter Android trước đây chỉ kiểm `requestPermission` trả danh sách không rỗng, nên chỉ cấp quyền ghi hoặc quyền còn sót vẫn qua, rồi đọc có thể ra 0. Đã thêm kiểm `getGrantedPermissions` trước khi đọc. Vẫn cần thử lại trên emulator với Health Connect đã xóa quyền (flow `e2e/flows/shell/health-denied.yaml`); nếu quyền còn sót thật thì số 0 là đúng.

## Đã sửa, cần xem trên máy (15/12/2026, chưa chạy emulator)

- Nút "Lưu địa chỉ" bị bàn phím che: `useKeyboardScroll` (`src/ui/hooks`) cuộn ô đang gõ lên đầu khi bàn phím mở. Kiểm bằng cách mở Cài đặt, bấm ô địa chỉ máy chủ, xem nút Lưu có hiện.
- Khởi động nguội nháy: thêm `values-v31/styles.xml` (`windowSplashScreenBackground`, vì Android 12+ bỏ qua `windowBackground`) và nền LaunchScreen iOS cùng màu `#0C2630`. Chưa xem trên máy; khung "biểu tượng mặc định" của splash hệ thống vẫn còn.
- Thông báo hết giờ nghỉ: biểu tượng nhỏ `ic_stat_gymfood` (quả tạ một màu). Cảnh báo LogBox là "no background event handler has been set" của notifee, do app chưa đăng ký `onBackgroundEvent`; nay đã đăng ký hàm rỗng trong `workoutDevice.ts`.

## Cỡ chữ hệ thống lớn (E3, E4, E5, E7 của vòng 2)

- Đã sửa trong mã, chưa xem trên máy: thanh tab (minHeight, nhãn 1 dòng, co chữ, tối đa 1,2x), nhãn `Field` (1 dòng, tối đa 1,2x), hàng nút thẻ bài tập (cho xuống dòng), dòng tóm tắt dinh dưỡng ở Sửa món (cho xuống dòng), tiêu đề màn Cân nặng (co theo hàng). Tái hiện để QE xem lại: `adb shell settings put system font_scale 1.5`.
- Đồng hồ calo (`DayDial`): các chữ trong đồng hồ đã `allowFontScaling={false}`, nên chưa rõ vì sao nhãn giờ đè số lớn ở 1,5; chưa đổi gì, cần QE xem lại ảnh `f1.png` (có thể do vị trí nhãn giờ khi một bữa chiếm cung dài).
- Chưa có `Text` chung với `maxFontSizeMultiplier` mặc định (`defaultProps` không dùng được với React 19); đặt riêng từng chỗ bố cục cố định.
- Số nhiều tiếng Anh dùng `plural()` trong `src/i18n/format.ts` (có test ở `test/trainingFormat.test.mjs`).
- `AndroidManifest.xml` `configChanges` thêm `density|fontScale|locale|layoutDirection`: đổi cỡ chữ không tạo lại Activity (cần build Android để kiểm).

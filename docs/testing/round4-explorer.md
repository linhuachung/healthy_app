# Kiểm thử thăm dò vòng 4 (QE explorer, 17/12/2026)

Máy: `emulator-5560` (Android 15, 1080x2400), APK debug cài lúc 19:05 ngày 17/12, máy chủ AI giả cổng 8787. Ảnh ở `D:/dev/qe-explorer4/` (ngoài repo). Không sửa `src/`, không build.

Lưu ý: trong lúc test (19:11), `src/domain/shared/numbers.ts` và `src/domain/training/session.ts` được sửa ở nơi khác. Kết quả dưới đây là của APK đã cài, không phải mã mới nhất.

## 1. Mục 4 của vòng 3

| Mục | Kết quả | Ghi chú và ảnh |
| --- | --- | --- |
| E3.1 "Set 1/2/3" cỡ chữ 1,5 | ĐẠT | en và vi, không gãy. `c1_workout_15.png`, `c1_workout_vi15.png` |
| R1 giờ tiếng Anh trên mặt số | ĐẠT với số còn lại 4 chữ số (cỡ 1,0 và 1,5); CÒN LỖI khi dưới 1.000 (B2) | `c3_dial_en_10.png`, `c3_dial_en_15.png`, `t_diary.png` |
| R2 câu báo sau đổi bài | ĐẠT | `c4_before.png`, `c4_after.png` |
| R3 mục tiêu `1.800` | ĐẠT | Lưu ra "1.800 kcal". `abc`, `0`, `-5`, `2.5.000`, `99999999`: chữ đỏ, nút khóa. `1,800` được hiểu là 1800. `c2_goal_card.png` |
| R4 "Vòng ngực (cm)" cỡ 1,3 và 1,5 | ĐẠT | `c5_body_13.png`, `c5_body_15.png` |

Đã đặt lại cỡ chữ 1,0.

## 2. Lỗi

### B1. Gõ kg `1.000` rồi tick: lịch sử ghi 1 kg (nặng, trên APK này)

- Tái hiện (1 lần): vi, buổi tập, set 1 gõ kg `1.000`, rep `10`, tick, Xong buổi. Lịch sử: "1 set, 10 kg tổng", mở ra là "1 kg × 10". File sao lưu cũng ghi `"kg":1`.
- Ảnh `w2.png` (lúc tick), `w4.png` (lịch sử).
- File nghi ngờ: `src/domain/shared/numbers.ts` (`parseSetNumber`), `src/domain/training/session.ts`. Mã hiện tại (sửa lúc 19:11) đọc ô giống lúc kiểm, có vẻ đã sửa; cần build lại và kiểm.

### B2. Nhãn giờ trên đồng hồ calo vẫn đè số lớn khi số còn 3 chữ số (xấu)

- Tái hiện: ghi 3 bữa (580, 580, 135 kcal) với mục tiêu 1.800, còn 505. Nhãn "7:21 PM" (en) hoặc "19:21" (vi) đè chữ số "5". "7:25 PM" còn chạm kim mốc hiện tại. Cả giao diện sáng và tối.
- Ảnh `t_diary.png`, `t_dial_505_vi.png`.
- File nghi ngờ: `src/features/diary/dialLabels.ts`, `DayDial.tsx`. Khi số có tối đa 3 ký tự, cỡ chữ là 80 thay vì 64 nên đỉnh số cao hơn `NUMBER_TOP = 130` (suy từ mã).

### B3. Rời app lúc đang phân tích thì lượt đó báo "Không kết nối được" (trung bình)

- Tái hiện (2/2): mã `slow` (trả lời sau 8 giây), Chụp món, chọn ảnh, bấm Home, đợi 10–12 giây, mở lại: "Không kết nối được. Kiểm tra lại mạng." Để app ở trước mặt rồi Thử lại thì thành công.
- Ảnh `i_home_resume2.png`, `i_home_retry.png`; đối chứng `i_fg_retry.png`.
- Nguyên nhân chưa xác minh. Phỏng đoán: Android 15 chặn mạng của app ở nền. Claude thật mất hàng chục giây nên người dùng dễ gặp. Câu báo hiện tại đổ cho mạng.
- File liên quan: `src/features/capture/useCaptureJob.ts`, lớp gọi Claude trong `src/infra/`.

### B4. Nút Back của Android trong buổi tập nhảy về Nhật ký (thấp)

- Tái hiện: Lịch tập, Bắt đầu tập, bấm Back hệ thống: ra Nhật ký. Nút quay lại trong app thì về màn Lịch tập. Mở lại tab Lịch tập vẫn còn trong buổi, không mất dữ liệu.
- Ảnh `w_back.png`.
- File nghi ngờ: `src/app/useAndroidBack.ts` (không biết trạng thái `inWorkout` của `TrainScreen`).

## 3. Đã chạy, không thấy lỗi

- Cân nặng và số đo: `72,5` lưu được; eo `8..0` báo đúng ô và khoảng; còn sau `force-stop`.
- Buổi đang tập còn sau `force-stop`; xin quyền thông báo, thanh nghỉ chạy.
- Sửa món: tên trống thì Lưu khóa; tên dài; gram `1.500` ra 1500 g; tự nhập calo `1.200` và protein `12,5`.
- Xóa bữa hiện toast có Hoàn tác (chưa bấm kịp, không kiểm được Hoàn tác).
- Chụp món: chuyển tab lúc đang chờ, toast "Tìm thấy 2 món".
- Nhãn: ảnh từ thư viện; gram `-5`, `0`, `5001` báo đúng; `150` cộng +135 kcal và thêm vào nhật ký.
- Mã vạch: từ chối quyền camera vẫn gõ tay được; có chữ cái thì nút Tra khóa; `12345678` ra sản phẩm.
- Sao lưu (file không chứa mã truy cập), khôi phục file hỏng bị từ chối, khôi phục file đúng trả lại cả ngôn ngữ, giao diện; còn sau `force-stop`.
- Giao diện sáng + English: Nhật ký, Lịch tập, Quét nhãn không thấy lỗi khác ngoài B2.
- `logcat`: không có crash, ANR hay lỗi `ReactNativeJS`; chỉ có `FrameTracker ... IME_INSETS` của hệ thống.

Chưa làm: camera quét mã vạch và chụp ảnh thật, Health Connect, xoay màn hình ở màn app, mất mạng (đã làm ở vòng 3).

## 4. Trạng thái để lại trên máy

vi, giao diện tối, cỡ chữ 1,0, máy chủ giả với mã `test`, một buổi "Toàn thân B" đang dở, `accelerometer_rotation` đặt 1. Trong `/sdcard/Download` có `gymfood-qe.json`, `gymfood-bad.json`; trong `/sdcard/Pictures` có thêm `food1.png`.

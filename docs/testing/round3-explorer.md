# Kiểm thử thăm dò vòng 3 (QE explorer, 15–16/12/2026)

Máy: `emulator-5560`, APK vòng 3 (debug), máy chủ AI giả cổng 8787. Ảnh ở `D:/dev/qe-explorer3/` (ngoài repo). Từ giữa vòng: tái hiện được lỗi thì sửa ngay trong `src/`, thêm test.

## 1. Kiểm lại lỗi vòng 2

| Lỗi | Kết quả | Ghi chú và ảnh |
| --- | --- | --- |
| E1 số tự nhập không hợp lệ | ĐÃ SỬA | Calo `-5`, `abc`, `99999`, số 22 chữ số, `0`; Protein `99999`, `abc`; Carb `-3`: chữ đỏ, Lưu khóa, màn không đóng. `e1_tapsave.png` |
| E2 gram `0` | ĐÃ SỬA | Chữ đỏ, Lưu khóa. `e2_g0.png` |
| E4 tiêu đề "Weight and measurements" | ĐÃ SỬA | Xuống hai dòng, không cắt. `e4_1.png` |
| E6 kg `99999` / `-5` / `abc` | ĐÃ SỬA | Tick bị từ chối, câu báo đúng; sau `am force-stop` bản nháp không còn ô rác. `e6_b.png`, `e6_d.png` |
| E8 ô Fat dấu phẩy | ĐÃ SỬA | vi hiện `0,6` |
| E3.1 nút trong thẻ bài tập (1,5) | SỬA NỬA CHỪNG, đã sửa nốt | "Swap exercise" xuống dòng đúng; "Set 2"/"Set 3" vẫn gãy đôi (`e3_ws.png`). Sửa `ExerciseCard.tsx` (1 dòng, tối đa 1,2x) |
| E3.2 Sửa món (1,5) | ĐÃ SỬA | `e3_dish.png` |
| E3.3 thanh tab (1,5) | ĐÃ SỬA | `e7_1.png` |
| E3.4 đồng hồ calo | CHƯA SỬA, đã sửa | Xem R1 |
| E3 ô Tuổi/Chiều cao/Cân nặng | ĐÃ SỬA | `e3_prof.png` |
| E5 số nhiều | ĐÃ SỬA | "Workout saved, 1 set", lịch sử "3 min, 1 set" (`e5_2.png`); câu khôi phục dùng cùng `plural()` |
| E7 đổi cỡ chữ | ĐÃ SỬA | Cùng PID, không có `Running` mới, giữ tab Lịch tập |

## 2. Lỗi mới

### R1. Nhãn giờ trên đồng hồ calo đè số lớn (xấu) — đã sửa trong mã
- Tái hiện (cỡ chữ 1,5 và 1,0, mở lại app): English (giờ 12h), một bữa 580 kcal, mở Nhật ký. Nhãn "9:11 PM" đè chữ số đầu của "1,620". Không phụ thuộc cỡ chữ. Ảnh `dial10.png`, `e3_diary.png`.
- Sửa: `src/features/diary/dialLabels.ts` (mới), `DayDial.tsx`; test `test/dialLabels.test.mjs`.

### R3. Cài đặt: gõ mục tiêu "1.800" thì lưu thành 2 kcal (nặng) — đã sửa trong mã
- Tái hiện (2 lần): vi, Cài đặt, ô "Calo mỗi ngày" gõ `1.800`, Lưu mục tiêu: thẻ trên cùng hiện "2 kcal". Gõ `2.500` hiện "3 kcal". `99999999` cũng được nhận (đọc từ mã). Ảnh `t2.png`.
- Nguyên nhân: `manualTargetsPatch` dùng `parseNumber` (parseFloat), dấu chấm nghìn thành dấu thập phân.
- Sửa: `parseTarget` trong `src/domain/settings/targets.ts` (đọc như ô gram, chặn trên 20.000 kcal / 2.000 g), `GoalCard.tsx` hiện chữ đỏ, thêm khóa `settings.targetInvalid` (en, vi); test trong `test/rules.test.mjs`.

### R4. Nhãn ô số đo bị cắt "Vòng ngực (c..." khi chữ lớn (xấu) — đã sửa trong mã
- Tái hiện (2 lần): vi, cỡ chữ 1,3 và 1,5, màn Cân nặng và số đo. Mất đơn vị. Hệ quả của `numberOfLines={1}` thêm khi sửa E3. Ảnh `L_body.png`, `L_body15.png`.
- Sửa: `src/ui/components/Field.tsx` (`adjustsFontSizeToFit`, tối thiểu 0,75). Chỉ là giao diện, không có test đơn vị.

## 3. Kịch bản đã chạy, không lỗi

- Khóa màn hình giữa lúc nghỉ 2:00: thông báo "Rest is over" vẫn nổ khi máy đang ngủ; mở khóa thấy thanh "Rest is over", số phút đúng.

### R2. Câu báo thiếu số của bài cũ còn nguyên sau khi đổi bài (sai, thấp) — đã sửa trong mã
- Tái hiện (2 lần liền): buổi tập, để trống kg, tick set 1 (hiện "Enter the weight before ticking the set."), bấm Swap exercise. Câu báo vẫn nằm dưới set 1 của bài mới, kể cả bài thể trọng "Back extension" vốn không bắt buộc kg. Ảnh `sw2.png`, `sw3.png`.
- Sửa: `src/features/training/WorkoutScreen.tsx` (`swap` xóa `missing`). Trạng thái của component, không có test đơn vị.
- Thêm set hàng loạt (bài đầu lên 15 set, buổi 30 set): thanh tiến độ và số đếm đúng, không crash.
- Đổi bài nhiều lần liên tiếp (ngoài R2).
- Tắt Wi-Fi và dữ liệu khi chụp món và khi tra mã vạch: "Không kết nối được. Kiểm tra lại mạng."; bật lại, Thử lại: lưu đúng một bữa.
- Đổi ngôn ngữ lúc AI đang phân tích: màn đang chờ đổi chữ ngay, kết quả vẫn lưu.
- Ảnh PNG 8000x6000 (24 MB): phân tích và lưu được, PSS khoảng 362 MB, không crash.
- Xóa bữa rồi Hoàn tác; bỏ cả hai món: bữa còn "Chưa có món", nhật ký hiện đúng.
- Mã vạch gõ tay `12345678` (có sản phẩm), `99999999999999`, `00000000` ("Không tìm thấy sản phẩm này"); 7 chữ số thì nút Tra chưa nhận.
- Giao diện sáng, tiếng Việt, cỡ chữ 1,3: Cài đặt, Nhật ký, Chụp món, Quét nhãn và kết quả, Bữa ăn, Sửa món, Cân nặng, Lịch tập, Đổi lịch, buổi tập. Ngoài R4 không thấy chữ lọt hay mất tương phản. Ghi nhận nhỏ, không sửa: nút "Thêm món" xuống hai dòng.
- `logcat -s ReactNativeJS:* AndroidRuntime:E`: chỉ có dòng `Running "GymFood"`, không lỗi.

## 4. Cần kiểm trên APK mới

| Mục | Cách kiểm |
| --- | --- |
| E3.1 "Set 2", "Set 3" | cỡ chữ 1,5, màn buổi tập: không gãy đôi |
| R1 nhãn giờ đồng hồ calo | English, một bữa, nhãn nằm trên số lớn, không chạm cung |
| R2 câu báo sau đổi bài | tick khi trống kg rồi Swap exercise: câu báo mất |
| R3 mục tiêu "1.800" | lưu ra 1.800; `abc`, `99999999` có chữ đỏ, nút khóa |
| R4 nhãn "Vòng ngực (cm)" | cỡ chữ 1,3 và 1,5: đủ chữ |

`npm run typecheck` sạch, `npm test` 104/104 đạt.

Chưa làm được: kéo-thả/vuốt xóa (không thấy app có cử chỉ này trên các màn đã đi qua), quét mã vạch bằng camera. "Ăn gì tiếp?" không thử lại được vì đã vượt mục tiêu calo nên nút ẩn.

Lưu ý công cụ: lúc đang đếm giờ nghỉ, `uiautomator dump` thất bại và trả file cũ; xóa file trước mỗi lần dump. Maestro trên 5560 thỉnh thoảng rớt "device offline".

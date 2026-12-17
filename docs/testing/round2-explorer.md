# Kiểm thử thăm dò vòng 2 (QE explorer, 15/12/2026)

Máy: `emulator-5560`, APK vòng 2 (debug), máy chủ AI giả cổng 8787. Ảnh và dữ liệu thử ở `D:/dev/qe-explorer/` (ngoài repo). Không sửa `src/`, không commit.
Chỉ ghi lỗi đã tái hiện ít nhất 2 lần. `logcat -s ReactNativeJS:* AndroidRuntime:E` sau cả buổi: **không có lỗi, cảnh báo hay crash** (chỉ có dòng `Running "GymFood"` mỗi lần mở lại).

## Lỗi mới

### E1. Số tự nhập (calo/macro) không hợp lệ bị bỏ qua im lặng (mức: sai, trung bình)
- Tái hiện: Sửa món, "Tự nhập số", ô Calo gõ `-5`, `abc`, `99999` hoặc `9999999999999999999999` (hoặc ô Protein gõ `99999`), bấm Lưu.
- Mong đợi: báo lỗi như ô "Số gram" ("Tối đa 5.000 gram…", "Số gram không đọc được…").
- Thực tế: màn sửa đóng như đã lưu, số cũ giữ nguyên, không có thông báo. Cả 4 giá trị cho cùng kết quả; `5000` và `1500` lưu được, `1,5` lưu thành 1,5 kcal.
- Thêm: Calo `0` lưu được ("0 kcal" cho món có 57 g carb) mà không cảnh báo (tái hiện 2 lần).
- Nghi ngờ: `src/features/diary/DishEditor.tsx` (khối `manual`), `src/domain/meals/dishEdit.ts`.

### E2. Số gram `0` làm nút Lưu xám nhưng không giải thích (mức: xấu)
- Tái hiện (2 lần, vi và en): Sửa món, ô gram gõ `0`.
- Mong đợi: thông báo đỏ như với `-5` / `99999`.
- Thực tế: không có thông báo; nút Lưu xám, bấm không có gì xảy ra, bản xem trước vẫn hiện số cũ (260/600 kcal). Cây truy cập (uiautomator) vẫn báo nút `enabled=true`.
- Ảnh: `g0.png`. Nghi ngờ: `DishEditor.tsx`, `dishEdit.ts` (nhánh số gram 0).

### E3. Đổi cỡ chữ hệ thống 1,5 làm vỡ bố cục (mức: xấu, 4 chỗ)
Tái hiện: `adb shell settings put system font_scale 1.5`, đi qua các màn (tiếng Anh).
1. Màn buổi tập: hàng "Add set / Remove set / Swap exercise" tràn khỏi màn, "Swap exercise" bị cắt (bounds 699..1080). Ảnh `f2.png`. `src/features/training/ExerciseCard.tsx`. "Set 2", "Set 3" cũng xuống dòng.
2. Sửa món: dòng "kcal, 5 g protein, 57 g carbs, 0.6 g fat" bị cắt ở mép phải. Ảnh `f6.png`. `DishEditor.tsx`.
3. Thanh tab: "Scan label" xuống hai dòng, đẩy biểu tượng lên đè vạch chỉ tab; "Settings" chạm mép. `src/app/TabBar.tsx:52` (`height: 54` cố định).
4. Đồng hồ calo (Nhật ký): nhãn giờ "8:34 PM" đè lên số lớn "1,280". Ảnh `f1.png`. `DayDial.tsx`.
Thêm: ô Tuổi / Chiều cao / Cân nặng (Cài đặt) lệch hàng vì nhãn xuống dòng (`f3.png`).

### E4. Tiêu đề màn "Cân nặng và số đo" bị cắt khi bật tiếng Anh (mức: xấu)
- Tái hiện (2 lần): đổi sang English, Nhật ký, "Weight and measurements". Tiêu đề chạy ra khỏi mép phải ("Weight and measuremen"). Ảnh `bd2.png`, `bd4.png`. Tiếng Việt vừa. `src/features/body/BodyScreen.tsx:65` (tiêu đề không `numberOfLines` / không co chữ).

### E5. Số nhiều sai trong tiếng Anh: "1 sets", "1 workouts", "1 meals" (mức: xấu)
- Tái hiện (3 chỗ, mỗi chỗ ≥2 lần): xong buổi tập 1 set: "Workout saved, 1 sets" và lịch sử "5 min, 1 sets"; xác nhận khôi phục: "The file has 1 meals, 1 workouts and 30 measurements".
- Nghi ngờ: `src/i18n/en.ts:225` (`saved`), `:224` (`sets`), `:345` (`confirm`).

### E6. Kg 99999 hiện đủ nhưng lưu thành 1000 kg (mức: sai nhỏ)
- Tái hiện (2 lần): trong buổi, gõ `99999` vào ô kg, tick set (được tick, không cảnh báo), xong buổi. Lịch sử ghi "8,000 kg total" (8 rep × 1000), không phải 799.992. Chặn trên có nhưng ngầm; ô vẫn hiện 99999 đến cuối buổi.
- `-5` và `abc` bị chặn khi tick bằng "Enter the weight before ticking the set." (câu này sai ngữ cảnh vì người dùng đã nhập). Bản nháp vẫn giữ nguyên `-5` / `abc` qua `am force-stop`.
- Nghi ngờ: `src/features/training/SetInput.tsx`, `src/domain/training/` (bước làm sạch khi xong buổi).

### E7. Đổi cỡ chữ làm Activity tạo lại, về tab Nhật ký (mức: thấp)
- Tái hiện (2 lần): đang ở tab Lịch tập hoặc Cài đặt, đổi `font_scale`: app về tab Nhật ký (log có thêm `Running "GymFood"`). `AndroidManifest.xml:29`, `configChanges` thiếu `fontScale`. Dữ liệu và buổi tập đang dở không mất.

### E8. Ô prefill trong "Tự nhập số" dùng dấu chấm ở ngôn ngữ vi (mức: rất thấp)
- Tái hiện (2 lần): vi, Sửa món, Tự nhập số: Fat hiện `0.6` khi cả màn hiện `0,6 g fat`. Gõ lại vẫn đọc đúng. Giống N3 (kg) trong `training.md`, nhưng ở màn món. Nghi ngờ: `DishEditor.tsx`.

## Ghi nhận (không tính lỗi, hoặc đã có trong tài liệu)

- Cân nặng: `700` và `24.9` báo "One of those numbers doesn't look right." (đúng, nhưng không nêu khoảng 25 đến 350). `72,5`, `72.55` (làm tròn 72.6), `25`, `350` lưu được; ghi nhiều lần trong ngày gộp thành một dòng. Biểu đồ 2 và 30 điểm vẽ đúng; một điểm 350 kg ép các điểm còn lại thành đường phẳng và lời khuyên thành "gaining about 14 kg a week" (số hợp lệ theo luật, chỉ ghi lại).
- Gram: `1.500` thành 1500 g, `1,5` thành 1,5 g, `1.5` thành 1,5 g (không nhất quán với `1.500` nhưng chấp nhận được), `-5` / `abc` / `1e3` / `1.5.5` báo lỗi, từ `5001` báo "Tối đa 5.000". Số 22 chữ số không làm vỡ ô gram.
- Sao lưu: xuất ra `gymfood-2026-12-15.json` (không chứa key/mã); file cắt dở báo "That file isn't a GymFood backup."; `meals` sai kiểu báo cùng câu; một bữa thiếu trường bị bỏ âm thầm (hộp xác nhận ghi "0 meals"); `settings` rác (`goal: banana`, `kcalTarget: -5`, `lang: xx`, `theme: neon`) khôi phục không vỡ, về mặc định. Xuất, xóa, khôi phục khớp từng món. File sau khi sửa tay Protein không chứa `manual` (đã có trong ghi chú meal.md).
- Dữ liệu lớn: 90 bữa × 4 món (2 MB) khôi phục được; cuộn qua lại 16 lượt: 209 khung, 1,44% giật (bản debug), p95 27 ms. Khi vượt mục tiêu 5 lần ("8,840 kcal over") nhãn giờ trên vòng chạm chữ "kcal over", chỉ xấu.
- Giao diện sáng + English: Cài đặt, Nhật ký, Bữa ăn, Sửa món, Chụp món, Quét nhãn (kết quả), Gợi ý, Lịch tập, Sửa lịch, Tập, Cân nặng: **không lọt chữ Việt** (ngoài dữ liệu máy chủ giả trả về: tên món, lý do, "nguyên liệu"). Tương phản ổn.
- Lỗi mạng: địa chỉ `http://10.0.2.2:9999` (không ai nghe) cho "Can't connect. Check your network." kèm Try again / Take another / Discard photo. Tốt.
- `am force-stop` giữa lúc AI đang phân tích: mở lại không có bữa ma, tab Chụp món về trạng thái nghỉ. `am force-stop` giữa buổi tập: buổi, kg, set đã tick còn nguyên.
- Đổi giáo án (gym sang home) giữa buổi: buổi đang tập giữ bài cũ, thẻ "Resume your workout" vẫn hiện.
- Xoay màn hình: khóa dọc (`screenOrientation=portrait`), `user_rotation=1` không đổi gì.
- Android Back: ở Nhật ký thoát app (đúng quy tắc); khi bàn phím mở chỉ đóng bàn phím.
- Chưa thử được: khóa màn hình lúc hết giờ nghỉ, tắt Wi-Fi/dữ liệu, thêm/bớt set hàng loạt (tọa độ nút dịch chuyển, adb không đủ tin cậy), quét mã vạch. Lưu ý công cụ: `uiautomator dump` đôi khi trả lại hộp thoại quyền cũ sau khi nó đã đóng.

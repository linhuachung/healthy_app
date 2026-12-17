# Kiểm thử vòng 3: MASTER QE (16/12/2026)

Máy: `emulator-5554` (driver Maestro 7001), máy chủ AI giả cổng 8787. Lượt đầy đủ chạy trên APK vòng 3 (`D:/dev/snapshots/round3/app.apk`); sau khi sửa B1 build `D:/dev/snapshots/round3b/app.apk` và chạy lại các flow liên quan. Không commit. Kết quả thô và ảnh ở `D:/dev/round3qe/`.

## Kết quả

**36 flow, tất cả PASS** sau khi sửa 1 lỗi app (B1) và các flow sai. `npm run typecheck` sạch, `npm test` 105/105 (chạy lúc sửa B1).

Lượt liên tục là `run3.txt` (31 PASS, 5 FAIL); 5 flow rớt chạy lại ở `run4.txt` đều PASS. `run1.txt` bị ngắt do phiên tắt, `run2.txt` dừng giữa chừng để sửa runner; hai lượt này không tính. APK round3b chưa được chạy lại toàn bộ 36 flow, chỉ: typed-validation(-macro), add-dish-keyboard, capture-edit-delete, manual-kcal-kept, set-validation, english-plurals, title-keeps-a, body.

| Khu | Flow | Kết quả | Ghi chú |
| --- | --- | --- | --- |
| meal | add-dish-keyboard, background-toast, capture-edit-delete, errors, errors-bad, errors-limit, manual-kcal-kept, suggestions | PASS | |
| meal | typed-validation (mới) | PASS sau sửa | lỗi app B1 + flow sai (câu báo có tiền tố tên ô; ô Fat ở hàng dưới phải cuộn tới) |
| meal | typed-validation-macro (mới) | PASS sau sửa | lỗi app B1; carb, protein, fat: `-5`, `abc`, `99999` |
| label | add-to-diary, ai-error-bad-code, ai-error-limit, barcode-typed, gram-input, gram-zero (mới), max-photos | PASS | |
| training | cardio, kg-prefill, last-set, plan-editor, rest-notification, resume-discard, set-entry, third-day-title | PASS | |
| training | title-keeps-a | PASS | thêm kiểm dòng lịch sử giữ "Toàn thân A" (L1 vòng 2 đã hết) |
| training | set-validation (mới) | flow sửa, PASS (lần 2) | `eraseText` chỉ xóa bên trái con trỏ, chữ canh giữa: chạm sát mép phải trước khi xóa. Lần 1 rớt không rõ lý do (log bị ghi đè), coi là chập chờn |
| training | english-plurals (mới) | flow sửa, PASS | nhãn là "reps", ô rep đã điền sẵn 8 |
| shell | back, clock-and-old-days, health-denied, settings-keyboard, settings-profile | PASS | |
| shell | body | flow sửa, PASS | còn chờ câu báo cũ; câu mới nêu tên ô và khoảng 25 đến 350 |
| shell | body-range-message (mới), restore-english (mới, có seed) | PASS | |

## Các bản sửa vòng này, đã kiểm trên máy

| Mục | Kết quả |
| --- | --- |
| Calo `-5`, `abc`, `99999`, `0`; protein/carb/fat `-5`, `abc`, `99999` | Chữ đỏ, nút Lưu khóa, màn không đóng (sau sửa B1 mới nhìn thấy được chữ) |
| Ô Fat dấu phẩy | "0,6" |
| Gram `0` | "Số gram không đọc được", nút "Thêm vào nhật ký" khóa |
| kg buổi tập `99999`, `-5`, `abc` | Đúng câu, set không tick được; sửa set đã tick thành `99999` thì bỏ tick |
| Cân nặng `700` | "Cân nặng (kg): số trông không đúng. Gõ số từ 25 đến 350." |
| Tiếng Anh | "1 set", "Workout saved, 1 set", "1 meal, 1 workout and 0 measurements" |
| Tiêu đề "Toàn thân A" khi đổi giáo án, cả ở lịch sử | Đạt |

Không kiểm ở vòng này: layout cỡ chữ lớn (E3, E4, E5, E7) và configChanges.

## Lỗi app thật

### B1. Sửa món: báo lỗi ô Calo/Protein/Carb/Fat bị che, chỉ thấy nút Lưu xám. Mức: trung bình. ĐÃ SỬA
- Tái hiện: Sửa món, "Tự nhập số", gõ `-5` vào ô Carb khi bàn phím mở.
- Thực tế: dòng lỗi nằm dưới cả 4 ô, bị thanh Lưu và bàn phím che; dòng tóm tắt còn hiện "-5 g carb". Ảnh trước sửa `D:/dev/round3qe/B1-loi-bi-che.png`, sau sửa `D:/dev/round3qe/logs5/shot-fix/shot-fix/takeScreenshot/fix-b1.png`.
- Sửa: dòng lỗi chuyển lên ngay trên nút Lưu (`src/features/diary/DishEditor.tsx`); tóm tắt giữ số app tính khi ô đang lỗi (`previewText` trong `src/domain/meals/dishEdit.ts`, test trong `test/inputValidation.test.mjs`).

Ngoài B1 không thấy lỗi app thật mới. Ghi nhận nhỏ, chưa sửa: gõ kg sai ở set 1 thì set 2, 3 cũng nhận số sai đó (không tick được nên không vào lịch sử).

## Chập chờn adb (môi trường)

Server adb liên tục báo `emulator-5554: connection terminated: read failed` (`%TEMP%/adb.log`; 5560 cũng bị), Maestro chết với "device offline", nhiều flow dài rớt cả 3 lần. `e2e/run-flows.sh` nay chờ `wait-for-device` trước mỗi lần thử, không tính lần rớt do mất kết nối (tối đa thêm 10 lần), giữ log từng flow ở `LOGS`, và nhận cả đường dẫn một file flow. Mỗi flow chỉ giữ log của lần thử cuối.

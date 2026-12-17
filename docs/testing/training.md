# Kiểm thử E2E: Lịch tập và màn đang tập

Ngày 14-15/12/2026 (giờ của máy ảo). Máy: `emulator-5554`, Android 15, 1080x2400.

Bản đã thử: phần lớn ca chạy trên `D:/dev/snapshots/refactored/app.apk` (bản trước đợt sửa). Sau khi phiên làm việc khởi động lại, các ca Back và bàn phím được chạy lại trên bản mới `D:/dev/snapshots/fixed/app.apk`, và toàn bộ flow Maestro cũng chạy lại trên bản này. Bản baseline `D:/dev/snapshots/baseline/app.apk` chỉ dùng để so khi có lỗi.

Ảnh chụp: `D:/dev/snapshots/tester3/` (cột Bằng chứng ghi tên file, bỏ đuôi `.png`). "-" nghĩa là chỉ đọc từ cây giao diện hoặc từ `dumpsys`, không lưu ảnh riêng. Máy chủ AI không dùng đến (tab Lịch tập không gọi mạng).

**Tổng 65 ca: 54 đạt, 4 không đạt (P7 và R11 còn; R13 và F11 chỉ lỗi ở bản cũ, bản `fixed` đã đạt), 7 chưa kiểm thử** (cộng thêm 2 ca số bàn phím/Back đã chạy lại ở bản mới, ghi ở R13, F12, F13). Không có lỗi nào do đợt tách module: lỗi tên buổi `full_c` có y nguyên ở baseline.

## Lịch và chỉnh lịch

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| P1 | Mặc định: Lean body, 3 buổi/tuần, phòng gym, "Buổi tiếp theo" là Toàn thân A (6 bài) | Đạt | 01-train, 07-plan-default | |
| P2 | "Đổi lịch": đổi mục tiêu, số buổi, chỗ tập; tiêu đề, bài tập, mục tiêu cardio (60/90/150) và khối "Cách tập" đổi theo | Đạt | 03-editor-bulk-6-home | |
| P3 | Lịch 6 buổi ở nhà: 6 buổi Ngực-vai-tay sau / Lưng-tay trước / Chân, A và B; mở từng buổi xem bài; ghi chú "Ở nhà cần một cặp tạ đơn..." | Đạt | 04-how, 05-preview | |
| P4 | Khi mục tiêu tập khác mục tiêu ăn: hiện dòng "Phần ăn uống đang tính theo mục tiêu Lean body" | Đạt | 04-how | |
| P5 | Tắt hẳn app rồi mở lại: lịch (Tăng cơ, 6 buổi, ở nhà) còn nguyên | Đạt | 06-after-restart, `plan-editor.yaml` | |
| P6 | Đổi lịch khi đang có buổi dở: tên buổi lấy theo buổi đang tập (mất hậu tố "A" vì lịch mới không có twin) | Đạt (theo thiết kế, ghi chú N1) | - | |
| P7 | Lịch 3 buổi: buổi thứ ba có tên tiếng Việt | **Không đạt (L1)** | 41-fullc, 66-fullc-workout, 70-history-fullc | Cũng lỗi (80-base-fullc) |

## Buổi tiếp theo, tuần, cardio

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| N1 | Tập xong A thì "Buổi tiếp theo" thành B; xóa buổi thì tuần giảm | Đạt | 43-finished, 63-deleted | |
| N2 | Có buổi dở: ẩn "Bắt đầu tập" và "Tập buổi này", hiện "Tập tiếp buổi đang dở" | Đạt | 37-back-overview, 39-preview-active | |
| N3 | "Tập buổi này" ở một buổi khác trong lịch bắt đầu đúng buổi đó | Đạt | 46-previewA, 47-second-A | |
| W1 | Tuần này: 0/3 → 1/3 → 2/3 buổi, thanh tiến độ đổi theo; xóa buổi thì giảm lại | Đạt | 43-finished, 63-deleted | |
| W2 | Cardio +10/+20/+30 cộng dồn (60/90), "Bỏ lần vừa ghi" lùi từng lần | Đạt | 08-cardio60, `cardio.yaml` | |
| W3 | Cardio vượt mục tiêu vẫn cộng (120/90), không chặn | Đạt (ghi chú N2) | 09-cardio-over | |
| W4 | Tuần đổi vào thứ Hai | Chưa kiểm thử | | |

## Nhập set và kiểm tra số

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| S1 | Tick set bài có tạ khi kg trống: "Điền số kg rồi mới tick được.", không tick | Đạt | 11-needkg, `set-entry.yaml` | |
| S2 | Xóa rep rồi tick: "Điền số rep rồi mới tick được." | Đạt | 14-needreps | |
| S3 | Rep = 0 cũng bị chặn như trống | Đạt | 15-reps0 | |
| S4 | Gõ kg ở set 1 thì kg lan xuống set 2, 3; gõ lại ở set 2 thì set 3 đi theo, set 1 giữ nguyên | Đạt | 12-kg40, 13-kg45 | |
| S5 | Gõ "42,5" (dấu phẩy) được chấp nhận, tick được, lịch sử ghi "42,5 kg" | Đạt | 16-comma, 45-history-open | |
| S6 | Bài thân người (Hít đất, nhãn "kg thêm") tick được khi kg trống | Đạt | 36-pushup-ticked | |
| S7 | Bài tính giờ (Plank, cột "giây", không có ô kg) tick được | Đạt | `last-set.yaml` | |
| S8 | Bỏ tick một set: số set giảm lại, đồng hồ nghỉ và báo thức bị hủy | Đạt | 28-untick | |
| S9 | Gợi ý lần đầu ("chọn mức tạ..."), "Lần trước: 42,5 kg × 10; 45 kg × 8, 8" và "Giữ mức cũ" | Đạt | 47-second-A | |
| S10 | Lần trước đủ rep cao nhất ở mọi set (45 kg × 12,12,12): lần sau tự điền 50 kg × 8 và "hôm nay tăng tạ" | Đạt | 52-advice-up | |
| S11 | Lần trước có set dưới rep thấp nhất (3 rep): "Giữ mức này đến khi set nào cũng đủ rep." | Đạt | 53-advice-hold | |
| S12 | Giá trị điền sẵn hiển thị "42.5" (dấu chấm) dù người dùng gõ "42,5" | Đạt (ghi chú N3, mức rất thấp) | 47-second-A | |
| S13 | Tick xong set cuối của một bài thì bài đó thu lại có dấu tick và mở bài chưa xong kế tiếp | Đạt | 32-ex-done, 49-after | |
| S14 | Giới hạn 6 ký tự ô nhập, chặn trên 1000 kg | Chưa kiểm thử | | |

## Đồng hồ nghỉ và thông báo

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| R1 | Tick set thì hiện "Nghỉ m:ss" đúng thời gian của bài (2:00, 1:15, 1:00) | Đạt | 18-rest, 29-set2-rest | |
| R2 | "+15 giây": đồng hồ và báo thức hệ thống cùng dời 15 giây (22:45:39 → 22:45:54) | Đạt | 20-plus15, 23-plus15 | |
| R3 | "Bỏ qua": thanh nghỉ mất, báo thức bị hủy | Đạt | 30-skipped | |
| R4 | Tick set cuối cùng của cả buổi: không bắt đầu nghỉ | Đạt | `last-set.yaml` | |
| R5 | Hết giờ: thanh đổi thành "Hết giờ nghỉ" + "Đóng"; tự biến mất sau 60 giây | Đạt | 26-closed, 77-restbar-gone, 78-restbar-gone | |
| R6 | Thoát app rồi mở lại giữa lúc nghỉ: đồng hồ vẫn đếm tiếp đúng (còn 0:42) | Đạt | 22-resumed | |
| R7 | Lần tick đầu hỏi quyền thông báo (Allow) | Đạt | 17-first-tick | |
| R8 | Khóa màn hình (tắt màn) rồi hết giờ: thông báo "Hết giờ nghỉ" được đăng (kênh `rest`, mức HIGH, `dumpsys notification`) | Đạt (máy ảo không có khóa màn hình bảo mật, chưa thử màn khóa thật) | 24-locked, 25-lockscreen | |
| R9 | Bấm thông báo ở thanh trạng thái: đưa app về lại đúng màn đã rời | Đạt | 75-shade, 76-from-notification | |
| R10 | Bấm "Xong buổi" hoặc "Bỏ buổi" trong lúc nghỉ: báo thức bị hủy | Đạt | 56-discarded, 69-finished | |
| R11 | Hết giờ khi đang mở app: Android vẫn bật thông báo nổi đè lên màn hình, dù comment trong mã ghi "đang mở app thì không cần hiện" | **Lỗi nhẹ (L4)** | 51-fg-after | Cùng mã (`src/device/rest.ts` cũ), chưa chạy lại trên máy |
| R12 | Từ chối quyền thông báo thì đồng hồ trong app vẫn chạy | Chưa kiểm thử | | |
| R13 | Bàn phím đang mở (vừa gõ rep rồi bấm tick): thanh nghỉ bị bàn phím che mất | **Không đạt ở bản cũ (L2), Đạt ở bản mới** | 67-kb-hides-rest (cũ), 92-new-kb-rest (mới) | Bản baseline không dựng được bàn phím thật nên không xác nhận lại |

## Màn hình sáng, rung, Health

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| D1 | Trong màn đang tập cửa sổ có cờ `KEEP_SCREEN_ON`; ra màn tổng quan thì cờ mất | Đạt | `dumpsys window` (1 rồi 0) | |
| D2 | Giới hạn 3 giờ kể từ lúc bắt đầu | Chưa kiểm thử | | |
| D3 | Rung khi tick, khi hết giờ, khi xong buổi | Chưa kiểm thử | | |
| D4 | Ghi buổi tập vào Health Connect khi xong buổi | Chưa kiểm thử (chưa cấp quyền `WRITE_EXERCISE`, `health.saveWorkout` lỗi thì bị bỏ qua) | | |

## Thêm, bớt, đổi bài

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| A1 | "Thêm set": tổng 18 thành 19, set mới sao chép kg/rep của set cuối, chưa tick | Đạt | 31-addset | |
| A2 | "Bớt set" bỏ set cuối (19 về 18) | Đạt | `set-entry.yaml` | |
| A3 | "Đổi bài" chỉ hiện khi bài chưa tick set nào; bấm lần lượt đổi qua cùng nhóm: Bench, Tạ đơn, Máy, rồi Hít đất | Đạt | 33-swap1, 33-swap4, 34-swap-pushup | |
| A4 | Đổi sang bài thân người thì cột đổi thành "kg thêm" và khoảng rep thành 8–15 | Đạt | 34-swap-pushup | |
| A5 | Lựa chọn đổi bài được nhớ: buổi A lần sau và bản xem trước đều dùng Hít đất | Đạt | 46-previewA | |
| A6 | Sau khi tick một set của bài, nút "Đổi bài" biến mất | Đạt | 36-pushup-ticked | |
| A7 | "Bớt set" ẩn khi set cuối đã tick | Chưa kiểm thử | | |

## Xong buổi, bỏ buổi, tập tiếp, bền dữ liệu

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| F1 | Chưa tick set nào: "Xong buổi" bị vô hiệu và có dòng "Chưa tick set nào nên chưa có gì để lưu." | Đạt | 55-nothing | |
| F2 | Xong buổi: chỉ giữ set đã tick (4 set), hiện "Đã lưu buổi tập, 4 set", về màn tổng quan | Đạt | 43-finished | |
| F3 | Lịch sử: "14/12/2026, 9 phút, 4 set, 1.145 kg tổng" (42,5×10 + 45×8×2 = 1.145), mở ra thấy chi tiết từng bài | Đạt | 44-history, 45-history-open | |
| F4 | Lịch sử trống có dòng hướng dẫn | Đạt | `set-entry.yaml` | |
| F5 | Xóa buổi: bấm hai lần ("Bấm lần nữa để xóa"); thu gọn rồi mở lại thì trạng thái xác nhận đặt lại | Đạt | 62-confirm-del, 63-deleted | |
| F6 | "Bỏ buổi này" khi chưa tick: bỏ ngay | Đạt | 56-discarded | |
| F7 | "Bỏ buổi này" khi đã tick: đổi thành "Bấm lần nữa để bỏ, các set đã tick sẽ mất", bấm lần hai mới bỏ | Đạt | 59-confirm, `resume-discard.yaml` | |
| F8 | Nút `‹` trong màn tập về tổng quan, buổi vẫn còn, có "Tập tiếp buổi đang dở" | Đạt | 37-back-overview | |
| F9 | Tắt hẳn app giữa buổi: mở lại vào Lịch tập thấy đúng buổi dở (4 set, bài đã đổi, tick còn nguyên) | Đạt | 40-restart-active | |
| F10 | Chuyển sang tab khác rồi về: màn tập và đồng hồ nghỉ còn nguyên | Đạt | 73-othertab, 74-back-tab | |
| F11 | Android Back ở bản cũ: màn tập và màn tổng quan đều thoát app | **Không đạt ở bản cũ (L3)** | 19-nokb, 79-hwback | Baseline cũng thoát (84-base-kb3) |
| F12 | Android Back ở bản mới: lần 1 đóng bàn phím, lần 2 từ màn tập về tab Nhật ký (buổi vẫn dở, vào lại Lịch tập thấy ngay màn tập), Back ở màn tổng quan về Nhật ký, Back ở Nhật ký thoát app | Đạt (ghi chú N4) | 93-back-workout | |
| F13 | Bản mới: ô kg/rep ở bài dưới cùng nằm trên bàn phím khi gõ | Đạt | 91-new-kb-low | |

## Lỗi và bước tái hiện

### L1. Buổi thứ ba của lịch 3 buổi hiện chữ `full_c` (mức: trung bình, còn)

1. Xóa dữ liệu, mở Lịch tập (mặc định 3 buổi).
2. Cuộn xuống "Các buổi trong lịch": hàng thứ ba ghi `full_c` thay vì "Toàn thân C".
3. Tập xong A rồi B: "Buổi tiếp theo", tiêu đề màn tập và dòng lịch sử đều ghi `full_c`.

Nguyên nhân: `dayTitle` chỉ bỏ hậu tố `_a`/`_b` (regex `/_[ab]$/`) nên `full_c` không khớp khóa `days_.full` trong `vi.ts`. Nghi ở `src/features/training/format.ts:13-14` (hai dòng dùng `replace(/_[ab]$/, '')`). Mã cũ có y nguyên ở `src/screens/Workout.tsx:16-17`, baseline cũng vậy. Ảnh hưởng mọi người dùng lịch mặc định. Flow `third-day-title.yaml` tái hiện (hiện đang đỏ, đúng như mong đợi).

### L2. Bàn phím che thanh nghỉ và ô đang gõ (mức: cao ở bản cũ, đã sửa ở bản `fixed`)

1. Bản cũ: bắt đầu tập, mở bài dưới cùng (Nâng tạ đơn sang ngang), bấm ô kg: ô nằm sau bàn phím, gõ mà không thấy chữ (71-typed).
2. Gõ rep rồi bấm tick khi bàn phím còn mở: thanh "Nghỉ 1:56" và thanh tab bị che (67-kb-hides-rest).

Nghi ở `src/features/training/WorkoutScreen.tsx` (chỉ có `automaticallyAdjustKeyboardInsets`, là thuộc tính của iOS). Bản mới đã dùng `KeyboardAvoidingView`: ô gõ nằm ngay trên bàn phím và thanh nghỉ nằm trên bàn phím (91, 92). Lỗi tương tự ở màn Cài đặt đã được tester 1 ghi nhận.

### L3. Android Back thoát app thay vì lùi một màn (mức: trung bình, đã sửa ở bản `fixed`)

1. Bản cũ: đang ở màn tập (hoặc tổng quan Lịch tập), bấm Back của Android: ra màn hình chính của máy.

Baseline cũng thoát (không có `BackHandler`). Bản mới: xem F12.

### L4. Thông báo "Hết giờ nghỉ" vẫn nổi lên khi đang mở app (mức: thấp, còn)

1. Tick một set, ở lại trong app cho tới khi hết giờ.
2. Thông báo nổi (heads-up) hiện đè đầu màn hình cùng lúc với thanh "Hết giờ nghỉ" (51-fg-after); thông báo còn nằm trong ngăn thông báo cho tới khi chạm vào hoặc xóa (kể cả khi đã quay lại app hoặc bỏ tick).

Nghi ở `src/infra/feedback/workoutDevice.ts:12` và `:26`: `foregroundPresentationOptions` (`HIDDEN`) nằm trong `ios`, chỉ có tác dụng trên iOS, Android không có cách ẩn tương đương. Cùng mã trong `src/device/rest.ts` cũ nên chắc chắn baseline cũng vậy (chưa chạy lại trên máy). Nên hủy thông báo đã hiện khi app quay lại foreground, hoặc xác nhận đây là ý muốn.

## Ghi chú (không tính là lỗi)

- N1. Đổi lịch giữa buổi: tên buổi dở mất chữ "A" (hiện "Toàn thân") vì lịch mới không còn cặp A/B cùng loại. Comment trong `TrainScreen.tsx` nói đây là ý muốn.
- N2. Cardio và số buổi không có chặn trên, vượt mục tiêu vẫn hiện (120/90).
- N3. Điền sẵn kg bằng `String(number)` nên hiện "42.5" thay vì "42,5" như người dùng đã gõ (`src/domain/training/session.ts:7`, hàm `toInput`; mã cũ y vậy).
- N4. Ở bản mới Back từ màn tập về tab Nhật ký (theo quy tắc "tab khác về Nhật ký") chứ không về màn tổng quan Lịch tập; buổi vẫn dở và vào lại Lịch tập là thấy màn tập ngay. Nên xác nhận đây là ý muốn.
- Ở bản debug, khi hết giờ nghỉ hiện hộp "Open debugger to view warnings" (cảnh báo `[notifee] no background event handler has been set`). Chỉ có ở debug, che một phần thanh tab; không tính là lỗi bản phát hành.
- Biểu tượng nhỏ của thông báo là hình tròn trắng (chưa có icon riêng). Thông báo không chuyển thẳng vào màn tập mà chỉ đưa app về chỗ đã rời.
- Thiết bị đôi khi mất kết nối adb ("device offline") giữa các lần chạy Maestro (không liên quan app); đã khắc phục bằng khởi động lại máy ảo 5554 và chạy lại flow.

## Chưa kiểm thử

1. Tuần đổi vào thứ Hai (cần chỉnh đồng hồ máy).
2. Giới hạn 20 buổi trong lịch sử và 100 buổi lưu (`SESSIONS_KEPT`).
3. Giới hạn 3 giờ giữ màn hình sáng.
4. Rung (haptics) khi tick, hết giờ, xong buổi, xóa buổi.
5. Ghi buổi tập vào Health Connect (thiếu quyền) và đường dẫn khi bị từ chối.
6. Khóa màn hình thật (có PIN) và hiển thị thông báo trên màn khóa; từ chối quyền thông báo.
7. "Bớt set" ẩn khi set cuối đã tick; giới hạn 6 ký tự và 1000 kg của ô nhập.
8. Giao diện tiếng Anh, giao diện sáng, iOS.
9. Vuốt app khỏi danh sách gần đây trong lúc đang nghỉ (báo thức còn chạy khi `force-stop` thì bị hủy, đó là hành vi của Android).

## Sự cố khi thử

Thư mục tạm của phiên được dùng chung với tester của `emulator-5560`, và file helper `ui.py` của tôi bị họ ghi đè bằng bản trỏ vào 5560. Ba lệnh sau đó của tôi đã chạy trên máy 5560: hai thao tác vuốt cuộn lên đầu trang ở màn Nhật ký (không chạm nút nào vì "Xong buổi" và "Bỏ buổi này" không có ở đó) và hai ảnh chụp, đã xóa. Sau đó tôi chuyển helper sang thư mục riêng, cố định `emulator-5554`.

## Flow Maestro (`e2e/flows/training/`)

Mỗi flow xóa dữ liệu app (`setup.yaml` là flow con). Chạy đạt trên bản `fixed`, trừ `third-day-title.yaml` đỏ do L1. Cần `JAVA_TOOL_OPTIONS=-Dfile.encoding=UTF-8` để so chữ tiếng Việt trên Windows.

| Flow | Nội dung | Kết quả |
| --- | --- | --- |
| `plan-editor.yaml` | Đổi lịch, tắt mở lại app vẫn còn | Đạt |
| `cardio.yaml` | +10/+20/+30, bỏ lần vừa ghi | Đạt |
| `set-entry.yaml` | Kiểm tra kg/rep, kg lan xuống, nghỉ, thêm/bớt set, xong buổi, lịch sử, xóa | Đạt |
| `resume-discard.yaml` | Đổi bài, tắt app, tập tiếp, bỏ buổi hai lần | Đạt |
| `last-set.yaml` | Tick hết mọi bài (kể cả Plank) thì không hiện nghỉ | Đạt |
| `third-day-title.yaml` | Buổi 3 phải là "Toàn thân C" | **Đỏ (L1)** |

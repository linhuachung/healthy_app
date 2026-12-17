# Kiểm thử vòng 2: MASTER QE (15/12/2026)

Máy: `emulator-5554` (Android 15, cổng driver Maestro 7001), APK vòng 2 (debug), máy chủ AI giả cổng 8787. Không sửa `src/`, không commit. Ảnh chụp và dữ liệu thử ở `D:/dev/round2qe/` (ngoài repo); log Maestro ở `C:\Users\chung\.maestro\tests\2026-12-15_*`.

## 1. Kết quả chạy toàn bộ flow

Lệnh: `bash e2e/run-flows.sh emulator-5554 7001 e2e/flows/meal e2e/flows/label e2e/flows/training e2e/flows/shell` (kết quả thô: `D:/dev/round2-run.txt`).

**Lượt đầu rớt gần hết, nguyên nhân là môi trường, không phải app:** emulator-5554 không có ảnh nào trong thư viện nên mọi flow bấm "Photo taken on…" đều rớt. Đã đẩy `meal.png` vào `/sdcard/Pictures/` và quét media. Lượt sau mới có số liệu thật.

Lượt chạy đầy đủ cuối (29 flow, trong đó 9 là flow mới của vòng này) rồi chạy riêng từng flow rớt. Cột "Phân loại": PASS, **(a)** lỗi app thật, **(b)** flow sai/thiếu bước (đã sửa trong `e2e/`), **(c)** Maestro/adb chập chờn ("device offline", "device not found" trong `maestro.log`, tự hết khi chạy lại).

| Flow | Kết quả | Phân loại và ghi chú |
| --- | --- | --- |
| meal/add-dish-keyboard (mới) | PASS | |
| meal/background-toast | PASS | (b) trước đó rớt vì flow cần `-e CODE=slow` mà `run-flows.sh` không truyền. Đã đặt `env: CODE: slow` trong flow. Không phải "bấm tab hụt" |
| meal/capture-edit-delete | PASS khi chạy riêng (lần 2) | (c) rớt 3 lần liền khi chạy cả loạt, đều "device offline" giữa chừng; chạy riêng đạt |
| meal/errors | PASS | (b) trước chỉ chạy được với `-e CODE=...`, chạy trần thì không kiểm gì. Nay mặc định `CODE=empty` |
| meal/errors-bad, errors-limit (mới) | PASS | Gọi lại `errors.yaml` với `CODE=bad` / `limit` |
| meal/manual-kcal-kept (mới) | PASS | |
| meal/suggestions | PASS | |
| meal/setup.yaml (flow phụ) | sửa | (b) sau "Lưu địa chỉ"/"Lưu mã" màn còn cuộn xuống chỗ bàn phím vừa che, dòng xác nhận nằm trên màn hình nên `assertVisible` rớt. Đổi thành `scrollUntilVisible ... direction: UP`. Xem ghi chú UX ở mục 3 |
| label/add-to-diary | PASS | |
| label/ai-error-bad-code, ai-error-limit | PASS | |
| label/barcode-typed | PASS (lần 2) | (c) |
| label/gram-input (mới) | PASS | |
| label/max-photos | PASS | |
| training/cardio | PASS | (c) lần đầu rớt, lần 2 đạt |
| training/kg-prefill (mới, có seed) | PASS | |
| training/last-set | PASS khi chạy riêng (lần 2) | (c) |
| training/one-set | không phải flow | (b) là flow phụ cần `NAME`/`KG`, `last-set` gọi nó. Chạy riêng thì dừng ở màn Hôm nay vì thiếu biến và không ở trong buổi tập. Đã thêm vào danh sách bỏ qua của `run-flows.sh` |
| training/plan-editor | PASS khi chạy riêng | (c) |
| training/rest-notification (mới) | PASS | Chạy ~2,5 phút. Lần đầu rớt vì flow để khay thông báo mở, che app của flow sau (đã sửa: kết thúc bằng `pressKey: home`) |
| training/resume-discard | PASS khi chạy riêng | (c) lần rớt trong loạt là do khay thông báo còn mở từ `rest-notification` hoặc "device offline" |
| training/set-entry | PASS | |
| training/third-day-title | PASS | |
| training/title-keeps-a (mới) | **FAIL (đúng)** | **(a) lỗi app thật L1**, xem mục 2. Flow đỏ cho đến khi sửa `src/` |
| shell/back | PASS | |
| shell/body | PASS | |
| shell/clock-and-old-days (mới, có seed) | PASS | |
| shell/health-denied | PASS | (b) xem mục dưới. Thông báo từ chối đúng |
| shell/settings-keyboard (mới) | PASS | |
| shell/settings-profile | PASS (lần 2) | (b) "Giảm mỡ" nằm ngoài màn hình, đã thêm `scrollUntilVisible` (lên trước khi bấm, xuống sau khi mở lại app) |

**health-denied:** `setup.yaml` dùng `permissions: all: allow`, mà Maestro cấp luôn cả quyền `android.permission.health.*` đã khai trong manifest nên bấm "Đồng bộ" đi thẳng tới thẻ Bước chân (số 0). Đây là hành vi đúng của app khi quyền đã được cấp, không phải lỗi. Flow giờ tự `launchApp` với `permissions: all: deny`: bấm "Đồng bộ với ứng dụng Sức khỏe" ra màn Health Connect, "Go back" thì hiện đúng "Chưa cho phép đọc dữ liệu sức khỏe. Bật trong phần cài đặt quyền của máy.". Bản sửa kiểm `getGrantedPermissions` trong `infra/health/health.android.ts` hoạt động trên máy.

**Chập chờn Maestro/adb:** tăng rõ khi chạy flow dài. `maestro.log` ghi `Command failed (host:transport:emulator-5554): device offline` hoặc `device 'emulator-5554' not found` rồi flow chết, nhưng `adb devices` lúc rảnh luôn ổn định. Nghi do hai emulator cùng chạy Maestro song song. `run-flows.sh` nay thử tối đa 3 lần (trước là 2).

## 2. Lỗi app thật

### L1. Đổi giáo án giữa buổi vẫn mất chữ "A" ở tiêu đề (bản sửa chưa đủ). Mức: thấp
- Tái hiện: xóa dữ liệu; Lịch tập, "Bắt đầu tập" (tiêu đề "Toàn thân A"); "Quay lại"; "Đổi lịch", chọn "4 buổi", "Đóng"; "Tập tiếp buổi đang dở".
- Mong đợi: tiêu đề "Toàn thân A" (`dayTitle` trong `src/features/training/format.ts` có nhánh `!planIds.includes(dayId)` để thêm chữ khi buổi không còn trong lịch).
- Thực tế: "Toàn thân" (không chữ A). Ảnh: `D:/dev/round2qe/shots/title-a-fail.png`. Flow: `e2e/flows/training/title-keeps-a.yaml` (đang đỏ).
- Nguyên nhân (đọc mã): `src/features/training/TrainScreen.tsx` dòng ~71 truyền `ids = planIds.includes(active.dayId) ? planIds : [active.dayId]` vào `dayTitle`. Khi buổi không còn trong lịch thì `ids = [dayId]`, nên `planIds.includes(dayId)` luôn đúng và không bao giờ thêm chữ. Cách sửa: truyền thẳng `planIds`. `src/features/training/HistoryCard.tsx:48` có cùng mẫu (`planIds.includes(s.dayId) ? planIds : [s.dayId]`), nên dòng lịch sử của buổi đã đổi giáo án cũng thiếu chữ.

Ngoài L1, **không thấy lỗi app thật nào khác** trong 29 flow và các kiểm tra tay. Mọi flow rớt còn lại là (b) hoặc (c).

## 3. Kiểm lại các bản sửa mới trên máy

| Mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| Bàn phím bật khi bấm "Thêm món" | ĐẠT | Gõ ngay không bấm vào ô, chữ vào ô "Tên món". Flow `meal/add-dish-keyboard`; ảnh `shots/g2-error.png` |
| Gõ "1.500" gam → 1500 | ĐẠT | Màn sửa món: dòng "khoảng 1.500 g". Nhãn: "+1.350 kcal" (90 kcal/100 g). Flow `meal/add-dish-keyboard`, `label/gram-input` |
| "6000" gam → lỗi chữ đỏ | ĐẠT | "Tối đa 5.000 gram một lần. Kiểm tra lại số bạn gõ." màu đỏ, nút Lưu / "Thêm vào nhật ký" tắt. Ảnh `shots/g2-error.png` |
| "Lưu địa chỉ" không bị bàn phím che | ĐẠT | Bàn phím mở, nút ngay trên bàn phím; flow bấm nút mà không đóng bàn phím và địa chỉ được lưu. Ảnh `shots/kb-2-server-typed.png`. Flow `shell/settings-keyboard` |
| Calo gõ tay giữ khi đổi tên / đổi cách nấu | ĐẠT | Gõ 300 rồi đổi "Chiên": tổng 620, không phải 720. Gõ 100 rồi đổi tên: tổng 400, không phải 700. Flow `meal/manual-kcal-kept` |
| "Ngày cũ" 14 ngày lịch | ĐẠT | Bữa 14 ngày trước hiện (tiêu đề 01/12/2026), bữa 15 ngày trước ẩn. Ảnh `shots/seed-vi-list.png`. Flow `shell/clock-and-old-days` |
| Giờ đúng ngôn ngữ | ĐẠT | Tiếng Việt "07:30, 20 g protein"; English "7:30 AM, 20 g protein". Flow `shell/clock-and-old-days` |
| kg điền sẵn "42,5" | ĐẠT | Ô kg "42,5", dòng "Lần trước: 42,5 kg × 10", không còn "42.5". Flow `training/kg-prefill` |
| Tiêu đề giáo án giữ chữ A khi đổi giáo án giữa buổi | **KHÔNG ĐẠT** | Xem L1 |
| Thông báo hết giờ nghỉ (icon nhỏ) | ĐẠT | Khay thông báo hiện "GymFood, Hết giờ nghỉ" với biểu tượng nhỏ quả tạ (`ic_stat_gymfood`), không phải biểu tượng mặc định. `dumpsys notification`: `icon=Icon(typ=RESOURCE ... id=0x7f080077)`. Ảnh `shots/rest-notification.png`. Flow `training/rest-notification` (chỉ kiểm chữ; biểu tượng xem bằng mắt) |
| Khởi động nguội không nháy sáng | ĐẠT (còn một điểm nhỏ) | Chụp ngay sau `am start` (`shots/cold-1.png` đến `cold-6.png`): nền splash là xanh đậm `#0C2630` suốt, không có khung trắng. Nhưng splash hệ thống vẫn hiện biểu tượng mặc định (vòng tròn xanh nhạt với chữ A xanh), tức app chưa có biểu tượng riêng. Ảnh `shots/cold-2.png`. Không có flow (Maestro không chụp được khung splash) |

Ghi chú UX nhỏ (mức: rất thấp, không phải lỗi bản sửa): sau khi bấm "Lưu địa chỉ" hoặc "Lưu mã", màn Cài đặt giữ nguyên vị trí cuộn do `useKeyboardScroll` đã đẩy ô đang gõ lên đầu, nên dòng xác nhận ("Đang dùng: …", "Mã đã lưu…") nằm phía trên, ngoài màn hình; người dùng phải cuộn lên mới thấy. Ảnh `shots/meal-setup-code.png`, `shots/meal-setup-fail.png`.

## 4. Thay đổi trong `e2e/` và `docs/`

Flow mới: `meal/add-dish-keyboard`, `meal/manual-kcal-kept`, `meal/errors-bad`, `meal/errors-limit`, `label/gram-input`, `shell/settings-keyboard`, `shell/clock-and-old-days`, `training/kg-prefill`, `training/rest-notification`, `training/title-keeps-a` (đỏ vì L1).
Flow sửa: `meal/setup`, `meal/background-toast`, `meal/errors`, `shell/health-denied`, `shell/settings-profile`, `training/one-set` (chỉ ghi chú).
Công cụ mới: `e2e/seed-data.sh` (nhét sẵn bữa ăn / buổi tập vào AsyncStorage bằng `run-as` + `sqlite3`; phải có `PRAGMA user_version=1`, nếu không AsyncStorage xóa sạch dữ liệu giả), và `run-flows.sh` tự chạy `<flow>.seed.sh` trước flow, bỏ qua `one-set.yaml`, thử tối đa 3 lần. Hướng dẫn tương ứng ở `docs/TESTING.md`.

Chưa kiểm: iOS, camera thật, Apple Health, quyền Health Connect cấp một phần, màn lỗi đọc/ghi dữ liệu, rung, giữ sáng 3 giờ.

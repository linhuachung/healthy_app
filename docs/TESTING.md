# Kiểm thử GymFood

Có ba tầng. Tầng 1 và 2 chạy không cần thiết bị; tầng 3 cần máy ảo Android.

| Tầng | Lệnh | Phủ |
| --- | --- | --- |
| 1. Kiểu | `npm run typecheck` | `tsc --noEmit` |
| 2. Đơn vị / hợp đồng | `npm test`, `cd server && npm test` | `domain/`, adapter, quy tắc kiến trúc (`test/architecture.test.mjs`), hợp đồng máy chủ |
| 3. End-to-end | `e2e/run-flows.sh` (Maestro) | Chạy app thật trên emulator với máy chủ AI giả |

`npm run verify` gồm typecheck, test và đóng gói Metro cho cả hai nền tảng.

## Chuẩn bị máy ảo (Windows)

Công cụ ở `D:/dev` (xem [CONTEXT.md](CONTEXT.md) mục 5). Đặt `JAVA_HOME`, `ANDROID_HOME`, `GRADLE_USER_HOME`, `ANDROID_AVD_HOME`.

1. **Build APK debug có bundle JS nhúng sẵn** (không cần Metro). Đứng ở `D:/Projects/gymfood` (ổ đĩa viết hoa, nếu không Metro báo lỗi SHA-1):
   ```sh
   npx react-native bundle --platform android --dev true --entry-file index.js \
     --bundle-output android/app/src/main/assets/index.android.bundle \
     --assets-dest android/app/src/main/res
   cd android && ./gradlew assembleDebug -PreactNativeArchitectures=x86_64
   ```
   Build xong thì **chuyển file bundle nhúng ra khỏi `assets/`** để nó không lọt vào commit.
2. **Mở emulator**, mỗi lần một cái, với `-read-only -no-snapshot -no-window -memory 2560`. Mở nhiều cái cùng lúc thì một số cái kẹt ở ~122 MB. Thực tế chỉ ổn định với hai máy cùng AVD (cổng 5554 và 5560).
3. Cài APK: `adb -s emulator-5554 install -r app-debug.apk`, rồi `adb shell pm clear com.linhuachung.gymfood` để về trạng thái sạch.
4. **Máy chủ AI giả**: `node e2e/mock-server.mjs` (cổng 8787). Bản debug tự gọi `http://10.0.2.2:8787`, không nhập gì. Giả lỗi bằng `e2e/flows/shared/test-code.yaml` với CODE `bad` (máy chủ hỏng khóa), `limit`, `daily` (hết lượt ngày), `slow` (8 giây), `empty` (không có món), `soda` (nhãn nước ngọt mà AI chấm "Tốt").

## Chạy flow

```sh
e2e/run-flows.sh <emulator-id> <cổng driver> <thư mục flow>...
bash e2e/run-flows.sh emulator-5554 7001 e2e/flows/meal e2e/flows/training
bash e2e/run-flows.sh emulator-5560 7002 e2e/flows/label e2e/flows/shell
```

Mỗi flow in `PASS`, `PASS (lần 2)` (hoặc 3) hoặc `FAIL`. Mỗi emulator cần một cổng driver riêng.

Mẹo Windows:
- Cần `JAVA_TOOL_OPTIONS=-Dfile.encoding=UTF-8` (script đã đặt), nếu không Maestro lỗi với tiếng Việt.
- Maestro hay báo "device offline". Script thử mỗi flow 3 lần, lần rớt do mất kết nối không tính (tối đa thêm 10 lần). Đặt `LOGS=<thư mục>` để giữ log và ảnh của lần thử cuối; đối số có thể là thư mục hoặc một file flow.
- `eraseText` chỉ xóa bên trái con trỏ: với ô chữ canh giữa (kg/rep) thì `tapOn` với `point: "95%,50%"` trước.
- Emulator phải có ít nhất một ảnh trong thư viện (các flow chụp/quét chọn "Photo taken on…"). Máy mới chưa có thì đẩy `meal.png` vào `/sdcard/Pictures/` (`adb push`, nhớ `MSYS_NO_PATHCONV=1`) rồi quét media bằng `am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE`.
- Flow có file `<tên>.seed.sh` cùng thư mục (vd. `shell/clock-and-old-days.seed.sh`) được `run-flows.sh` chạy trước: nó gọi `e2e/seed-data.sh <máy> meals|training` để nhét dữ liệu vào AsyncStorage bằng `run-as` + `sqlite3` (cần `PRAGMA user_version=1`, nếu không AsyncStorage xóa sạch). Chạy tay flow loại này thì chạy seed trước.
- `takeScreenshot` trong flow chỉ ghi được vào thư mục kết quả của lượt chạy (`~/.maestro/tests/<ngày>/<flow>/takeScreenshot/`), đường dẫn tuyệt đối bị từ chối.
- Sau khi lưu địa chỉ/mã ở Cài đặt, màn còn cuộn xuống dưới: muốn assert dòng xác nhận phải `scrollUntilVisible ... direction: UP`.
- `setup.yaml` (mỗi thư mục), `pick-photo.yaml` và `training/one-set.yaml` là flow phụ, được flow khác gọi; script bỏ qua chúng.

## Bố cục

- `e2e/flows/<khu>/*.yaml`: flow Maestro, mỗi file một tình huống.
- `e2e/mock-server.mjs`: máy chủ AI giả.
- `docs/testing/*.md`: ca kiểm thử do bốn tester ghi (bữa ăn, nhãn/mã vạch, tập luyện, cân nặng + cài đặt + sao lưu + khung ứng dụng), kèm kết quả.

## Kết quả đợt kiểm thử tay (14–15/12/2026)

Bốn tester, mỗi người một emulator, mọi dữ liệu AI là dữ liệu giả.

| Khu | Đạt | Rớt | Chưa thử |
| --- | --- | --- | --- |
| Bữa ăn / nhật ký | 50 | 4 | 9 |
| Nhãn / mã vạch | 34 | 6 | 7 |
| Tập luyện | 54 | 4 | 7 |
| Cân nặng / sức khỏe / cài đặt / sao lưu / khung | 49 | 7 | 11 |

Không lỗi nào do việc tách module gây ra: tất cả cũng tái hiện trên bản trước khi tách. Các lỗi đã sửa sau đợt này và các lỗi còn mở nằm ở [KNOWN_ISSUES.md](KNOWN_ISSUES.md).

## Lượt chạy lại toàn bộ flow Maestro (15/12/2026, bản cuối)

28 flow trên 2 emulator. Lượt đầu 17 đạt, 11 rớt; chạy riêng từng flow rớt thì:

- **Đạt khi chạy riêng (chập chờn của Maestro/adb):** `ai-error-bad-code`, `ai-error-limit`, `barcode-typed`.
- **Rớt vì flow thiếu bước cuộn, đã sửa:** `shell/body` (dòng lịch sử nằm dưới màn hình; app lưu đúng).
- **Chưa đạt, chưa tìm hết nguyên nhân:**
  - `meal/background-toast`, `training/one-set`: Maestro dừng ở màn Hôm nay, không sang đúng tab (`one-set` còn báo không thấy "Bớt set"). Có vẻ là bấm tab hụt; chưa xác nhận.
  - `shell/settings-profile`: sau khi mở lại app, "Giảm mỡ" nằm dưới màn hình ở tab Cài đặt, flow cần cuộn.
  - `shell/health-denied`: bấm "Đồng bộ với ứng dụng Sức khỏe" trên emulator đi thẳng tới thẻ Bước chân với số 0, không hiện màn xin quyền nên bước "Go back" không có gì để bấm. **Cần xem lại**, vì `useHealthSync.ts` đã đổi cách xử lý quyền một phần; cần xác nhận một quyền bị từ chối vẫn ra thông báo "từ chối".
- `third-day-title` (lỗi `full_c`) đạt trên bản mới.

Vòng 2 (MASTER QE, 15/12/2026): xem [testing/round2-master-qe.md](testing/round2-master-qe.md). Các flow rớt ở lượt trên đều đã rõ nguyên nhân (thiếu bước cuộn, thiếu `CODE`, quyền health cấp sẵn) và đạt; còn một lỗi app thật (tiêu đề giáo án mất chữ A).

## Chưa được kiểm thử

- iOS hoàn toàn.
- Quét mã vạch bằng camera thật (chỉ thử nhập mã tay).
- Độ chính xác của Claude thật.
- Apple Health thật; Health Connect chỉ thử luồng từ chối quyền.
- Màn hình lỗi khi không đọc/ghi được dữ liệu, rung, giới hạn giữ sáng 3 giờ.
- Màu nền lúc khởi động nguội (đã đổi, chưa kiểm trên máy), tiêu đề `Toàn thân C`, hủy thông báo khi app đang mở, cấp quyền sức khỏe một phần, kiểm tra dạng dữ liệu lưu, giới hạn hồ sơ: mới có test đơn vị, chưa thử trên máy.

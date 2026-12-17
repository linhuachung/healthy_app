# Trạng thái và việc còn lại (ghi tối 17/12/2026)

## Đang ở đâu
- Nhánh `feat/bare-react-native`. Mọi thứ sau commit `24c9501` **chưa commit, chưa push**.
- Vòng 4 xong: `testing/round4-flows.md`, `round4-explorer.md`, `round4-verify.md` và một lượt soát mã (các lỗi tìm ra có test ở `test/review.test.mjs`, `test/chunkedKv.test.mjs`).
- APK cuối: `D:/dev/snapshots/final2/app.apk`. Trọn bộ flow trên APK này: **36/36 PASS** (`D:/dev/run1217c.txt`).
- `npm run verify` đạt (112 test app); test server 6/6.
- Lịch sử tập hiện 21,25 kg mới kiểm qua mã.

## Cách chạy test
1. `node e2e/mock-server.mjs`
2. Đặt `TMP`/`TEMP` sang `D:\dev\tmp` rồi bật giả lập với `-read-only -no-snapshot -no-window -gpu host -memory 3072 -cores 6` (`ANDROID_AVD_HOME=D:\dev\avd`).
3. Cài APK, đẩy một ảnh vào `/sdcard/Pictures` và quét media.
4. `e2e/run-flows.sh emulator-5554 7001 e2e/flows/meal e2e/flows/label e2e/flows/training e2e/flows/shell` (khoảng 33 phút).

**Ổ C:** Maestro và giả lập `-read-only` để lại file tạm rất lớn (đã từng làm đầy ổ). `run-flows.sh` nay ghi sang `D:\dev\tmp` và dọn APK tạm khi xong.

CamoStudio mang adb bản cũ; thoát nó trước khi test.

## Còn lại
- Cập nhật `KNOWN_ISSUES.md`, `TESTING.md` theo các báo cáo vòng 4 (chưa làm).
- Mỗi lần mở app đều ghi lại toàn bộ bữa ăn (`useAppData.ts`): chạy đúng, nhưng tốn khi dữ liệu lớn.
- Proxy: ai có mã truy cập vẫn gửi được lời nhắc tùy ý (chỉ mới giới hạn cỡ schema và số lần đoán mã).
- Tự gửi lại khi mất mạng do rời app mới có ở màn chụp món, chưa có ở quét nhãn và tính lại món.

## Chưa kiểm chứng
iOS (build/chạy), Claude API thật, quét mã vạch bằng camera, Apple Health và Health Connect thật, triển khai proxy, GitHub Actions.

## Chờ chủ dự án quyết
Có commit và push nhánh kèm tag `ios-1` lên GitHub không (chưa được đồng ý).

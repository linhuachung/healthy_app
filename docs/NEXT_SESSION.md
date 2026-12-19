# Trạng thái và việc còn lại (ghi 19/12/2026)

## Đang ở đâu
- Nhánh `feat/bare-react-native`. Mọi thứ bên dưới đã commit và push (19/12/2026).
- **AI chạy sẵn** ([ADR-0007](adr/0007-ai-chay-san.md)): mã xong ở app và `server/`, người dùng không nhập gì. Máy chủ **chưa được đưa lên** và `SERVER_URL` trong `src/config.ts` còn rỗng, nên bản phát hành build lúc này sẽ báo phần AI chưa có.
- **Vòng 5**: 10 người dùng giả định thử app (`testing/round5/users/`), 10 kỹ sư sản phẩm viết đề xuất (`testing/round5/proposals/`), phòng IT duyệt rồi nghe phản biện (`testing/round5/it-review.md`, kết luận ở mục 6). Đã làm 17/18 mục "Làm ngay"; còn Q12 (chữ báo chưa cho đọc bước chân) chờ xác nhận tên mục trên máy Android thật.
- **Kiểm thử 19/12/2026** (giả lập Android, AI giả): 40/40 flow đạt. Lượt đầy đủ 37 đạt, 3 rớt (`english-plurals`, `barcode-typed`, `goal-banner`) do flow chưa theo giao diện mới; sửa rồi chạy lại đạt. Sau lượt đó có đổi bố cục kết quả nhãn (chạy lại cả nhóm `label`) và cách xóa ảnh tạm (chạy lại `max-photos`, `capture-edit-delete`), các nhóm khác không chạy lại.

## Đưa máy chủ lên (chủ dự án làm)
1. Có tài khoản Cloudflare (gói miễn phí) và một API key ở platform.claude.com; đặt hạn mức chi tiêu cho key ở đó.
2. `cd server`, `npm install`, `npm run setup`. Script đăng nhập Cloudflare, đưa máy chủ lên, hỏi key (dán vào ô của wrangler), tự điền `SERVER_URL` rồi hỏi thử AI một câu. Chạy lại được; đổi key thì `npm run setup -- --key`.
3. Build lại APK phát hành.

Script mới thử bằng wrangler giả, chưa chạy với Cloudflare thật.

## Cách chạy test
1. `node e2e/mock-server.mjs`
2. Đặt `TMP`/`TEMP` sang `D:\dev\tmp` rồi bật giả lập với `-read-only -no-snapshot -no-window -gpu host -memory 3072 -cores 4` (`ANDROID_AVD_HOME=D:\dev\avd`). Máy 32 GB RAM: chạy 2 máy song song; 3 máy cộng Gradle từng làm hết RAM và treo flow. Đừng build khi flow đang chạy.
3. Cài APK debug, đẩy một ảnh vào `/sdcard/Pictures` và quét media.
4. `e2e/run-flows.sh emulator-5554 7001 e2e/flows/meal e2e/flows/label e2e/flows/training e2e/flows/shell` (khoảng 33 phút trên một máy).

Build APK kèm bundle sinh ra `android/app/src/main/res/drawable-mdpi/` và `res/raw/`: không commit. CamoStudio mang adb bản cũ; thoát nó trước khi test.

Bản phát hành không chạy được các flow cần `run-as` hoặc thẻ "Máy chủ (bản thử)" (`kg-prefill`, `clock-and-old-days`, `settings-keyboard`, các flow giả lỗi).

## Còn lại
- Danh sách "Để sau" D01–D16 trong `testing/round5/it-review.md`, và p09-5 tới p09-8 trong `testing/round5/proposals/p09-dung.md`.
- Mỗi lần mở app đều ghi lại toàn bộ bữa ăn (`useAppData.ts`): chạy đúng, nhưng tốn khi dữ liệu lớn.
- Tự gửi lại khi mất mạng do rời app mới có ở màn chụp món, chưa có ở quét nhãn và tính lại món.
- Lên Google Play / App Store: hoãn theo ý chủ dự án, test trước đã.

## Chưa kiểm chứng
iOS (build/chạy), Claude API thật, máy chủ thật trên Cloudflare, quét mã vạch bằng camera, Apple Health và Health Connect thật.

## Chờ chủ dự án quyết
- Nội dung trang quyền riêng tư và nút "Xóa toàn bộ dữ liệu" (p09-1, p09-2): cần có trước khi đưa app cho người ngoài.
- Dùng mốc của Anh cho lưới chặn nhãn khi chưa có chuyên gia dinh dưỡng duyệt.
- Một người có máy Android thật để thử thông báo hết giờ nghỉ, quét mã vạch, Health Connect.
- Tag `ios-1` để GitHub build bản iPhone (chưa được đồng ý).

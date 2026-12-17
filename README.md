# GymFood

Mở tab Chụp món, chụp → Claude nhận tên món, cách nấu, khẩu phần, calo → bạn sửa chỗ sai → lưu nhật ký.
Có thêm quét nhãn sản phẩm, lịch tập và ghi set theo mục tiêu, mục tiêu calo và đạm, giao diện tối và sáng, tiếng Việt và tiếng Anh (đổi trong Cài đặt).

## Lấy bản cài

App là React Native thuần (không còn dùng Expo Go). GitHub tự build, máy của bạn không cần Xcode hay Android Studio.

**Android**

1. Đẩy code lên GitHub, mở tab **Actions** → **Android**, đợi chạy xong.
2. Tải `GymFood-apk`, giải nén, chép file `.apk` sang điện thoại và mở để cài. Android 8 trở lên.
3. Muốn đồng bộ sức khỏe thì máy cần có Health Connect (Android 14 trở lên đã có sẵn).

**iPhone, từ máy Windows**

1. Tab **Actions** → **iOS** → **Run workflow** (hoặc đẩy tag `ios-1`), tải `GymFood-ipa` và giải nén.
2. Cài [Sideloadly](https://sideloadly.io) hoặc AltStore, cắm iPhone, chọn file `.ipa`, đăng nhập Apple ID.
3. Trên iPhone: Cài đặt → Cài đặt chung → Quản lý VPN & Thiết bị → tin cậy Apple ID đó. iPhone cần iOS 15.5 trở lên; từ iOS 16 phải bật thêm Chế độ nhà phát triển.

Apple ID miễn phí thì app hết hạn sau 7 ngày, cài lại là chạy tiếp. Tài khoản Apple Developer (99 USD mỗi năm) thì được một năm.

**Đang dùng bản Expo Go cũ?** Dữ liệu không tự chuyển sang app mới. Vào Cài đặt → **Sao lưu** trong bản cũ để xuất file, rồi khôi phục file đó trong app mới.

## Kết nối Claude

Chọn một trong hai, trong **Cài đặt**:

- Dùng một mình: dán Claude API key (tạo tại https://platform.claude.com).
- Cho người khác dùng: chạy máy chủ trung gian bên dưới, mỗi người chỉ nhận một mã truy cập.

### Máy chủ trung gian (Cloudflare Workers)

    cd server
    npm install
    npx wrangler login
    npx wrangler secret put ANTHROPIC_API_KEY
    npx wrangler secret put ACCESS_CODES    # vd. ma-cua-an,ma-cua-binh (dùng chuỗi dài, khó đoán)
    npm run deploy

Lệnh cuối in ra địa chỉ `https://…workers.dev`. Trước khi build bản đưa cho người khác, điền địa chỉ đó vào `SERVER_URL` trong `src/config.ts`: app sẽ ẩn hẳn ô nhập API key.

Máy chủ chỉ nhận hai model của app, tối đa 4 ảnh, 20 lần mỗi phút cho một mã. Người có mã vẫn gửi được câu lệnh tùy ý trong giới hạn đó, nên chỉ đưa mã cho người bạn tin và nên đặt hạn mức chi tiêu trên platform.claude.com.

## Lịch tập

- Chọn mục tiêu, số buổi (3–6), tập ở gym hay ở nhà bằng nút **Đổi lịch**. Lịch có sẵn trong app, không tốn phí API.
- Đủ rep ở mọi set thì buổi sau app gợi ý tăng tạ.

## Các phần khác

- **Ăn gì tiếp?** (màn Hôm nay): gợi ý theo calo và protein còn lại, gồm cả món bạn hay ăn. Số của món gợi ý là ước lượng.
- **Cân nặng và số đo** (màn Hôm nay): biểu đồ, tốc độ tăng giảm mỗi tuần.
- **Đồng bộ sức khỏe**: Apple Health (gồm cả Apple Watch) hoặc Health Connect. Đọc bước chân và cân nặng, ghi cân nặng và buổi tập.
- **Quét mã vạch** (tab Quét nhãn): tra sản phẩm ở Open Food Facts, Claude nhận xét.
- **Sao lưu** (Cài đặt): xuất và khôi phục một file JSON, không chứa API key.
- Khi đang tập, màn hình không tự tắt. Khóa máy thì app gửi thông báo lúc hết giờ nghỉ.

## Lưu ý

- Ảnh được gửi tới Claude API để phân tích (qua máy chủ trung gian nếu bạn dùng). Phí API tính theo lượt, tách biệt với gói claude.ai.
- Dữ liệu chỉ nằm trên điện thoại. Thỉnh thoảng vào Cài đặt để sao lưu.
- API key và mã truy cập lưu trong Keychain (iOS) hoặc Keystore (Android). Đừng ghi key vào file mã nguồn.
- Bản APK ký bằng khóa debug: đủ để tự cài, chưa đủ để đưa lên Google Play.

## Chưa có trong bản này

- Nhận món ngay trên máy (không gửi lên Claude): cần dữ liệu và một model riêng.
- Ghi bữa ăn (calo, đạm) vào Apple Health / Health Connect.
- Bản web.

## Cho người sửa code

    npm install
    npm run typecheck
    npm test
    npm run check:bundle # đóng gói thử cả Android và iOS
    npm start            # Metro, rồi npm run android (cần Android SDK, JDK 17) hoặc npm run ios (cần Mac)

Đọc [docs/CONTEXT.md](docs/CONTEXT.md) trước: lịch sử, các quyết định, cách chạy, việc chưa kiểm chứng.

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): các lớp, luật phụ thuộc, luồng dữ liệu, cách thêm tính năng.
- [docs/FEATURES.md](docs/FEATURES.md) · [docs/PERSISTENCE.md](docs/PERSISTENCE.md) · [docs/CONVENTIONS.md](docs/CONVENTIONS.md) · [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md) · [docs/adr/](docs/adr/)

| Muốn sửa | Chỗ |
| --- | --- |
| Câu dặn gửi Claude | `src/infra/ai/prompts.ts` |
| Cách gọi Claude | `src/infra/ai/claudeTransport.ts` |
| Công thức calo, độ đúng | `src/domain/settings/targets.ts`, `src/domain/meals/learning.ts` |
| Bài tập, khung lịch, gợi ý tạ | `src/domain/training/` |
| Màn hình | `src/features/<tính năng>/` |
| Chữ tiếng Việt, tiếng Anh | `src/i18n/vi.ts`, `en.ts` |
| Màu, nút, hình vẽ | `src/ui/` |
| Máy chủ trung gian | `server/` |

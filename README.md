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

## Phần AI

Người dùng cài app là dùng được ngay, không phải nhập khóa, mã hay địa chỉ nào. API key nằm trên máy chủ của chủ app; app tự xin một mã ẩn danh ngay khi mở.

### Đưa máy chủ lên (chủ app làm một lần, Cloudflare Workers)

    cd server
    npm install
    npm run setup

Script đăng nhập Cloudflare, đưa máy chủ lên, hỏi API key (tạo tại https://platform.claude.com, dán vào ô của wrangler), tự điền địa chỉ vào `SERVER_URL` trong `src/config.ts` rồi hỏi thử AI một câu. Xong thì build bản phát hành.

Hạn mức nằm trong `server/wrangler.toml`: mỗi máy 40 lượt một ngày, mỗi mạng 150, cả máy chủ 200 (Opus tính 2 lượt). Có nhiều người dùng hơn thì tăng `TOTAL_DAILY` và chạy lại `npm run deploy`. Vẫn nên đặt hạn mức chi tiêu trên platform.claude.com.

Máy chủ tự dựng câu dặn gửi Claude, nên không ai dùng nó để hỏi chuyện khác được. Đổi `TOKEN_SECRET` thì mọi mã cũ hết hiệu lực, app tự xin mã mới.

## Lịch tập

- Chọn mục tiêu, số buổi (3–6), tập ở gym hay ở nhà bằng nút **Đổi lịch**. Lịch có sẵn trong app, không tốn phí API.
- Đủ rep ở mọi set thì buổi sau app gợi ý tăng tạ.

## Các phần khác

- **Ăn gì tiếp?** (màn Hôm nay): gợi ý theo calo và protein còn lại, gồm cả món bạn hay ăn. Số của món gợi ý là ước lượng.
- **Cân nặng và số đo** (màn Hôm nay): biểu đồ, tốc độ tăng giảm mỗi tuần.
- **Đồng bộ sức khỏe**: Apple Health (gồm cả Apple Watch) hoặc Health Connect. Đọc bước chân và cân nặng, ghi cân nặng và buổi tập.
- **Quét mã vạch** (tab Quét nhãn): tra sản phẩm ở Open Food Facts, Claude nhận xét.
- **Sao lưu** (Cài đặt): xuất và khôi phục một file JSON.
- Khi đang tập, màn hình không tự tắt. Khóa máy thì app gửi thông báo lúc hết giờ nghỉ.

## Lưu ý

- Ảnh được gửi tới Claude API để phân tích, qua máy chủ của GymFood. Máy chủ không lưu ảnh. Phí API do chủ app trả, tính theo lượt.
- Dữ liệu chỉ nằm trên điện thoại. Thỉnh thoảng vào Cài đặt để sao lưu.
- Không bao giờ đặt API key trong app hay mã nguồn: ai có file cài cũng lấy ra được.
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

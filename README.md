# GymFood (bản đầu)

Mở tab Chụp món, chụp → Claude nhận tên món, cách nấu, khẩu phần, calo → bạn sửa chỗ sai → lưu nhật ký.
Có thêm quét nhãn sản phẩm, lịch tập và ghi set theo mục tiêu, mục tiêu calo và đạm, giao diện tối và sáng, tiếng Việt và tiếng Anh (đổi trong Cài đặt).

## Chạy trên iPhone từ máy Windows

1. Cài Node.js bản LTS từ https://nodejs.org (bỏ qua nếu đã có).
2. Tạo tài khoản Expo miễn phí tại https://expo.dev/signup
3. Trên iPhone: cài **Expo Go** từ App Store và đăng nhập tài khoản đó.
4. Giải nén, mở thư mục `gymfood`, bấm đúp `start.bat`. Lần đầu nó cài thư viện và hỏi đăng nhập Expo (dùng đúng tài khoản ở bước 3).
5. iPhone và máy tính cùng một mạng Wi-Fi. Mở Camera iPhone, quét mã QR trên màn hình máy tính.
6. Trong app, vào **Cài đặt** → dán Claude API key (tạo tại https://platform.claude.com).

Nếu Windows hỏi quyền tường lửa cho Node.js thì chọn cho phép.
Nếu quét QR mà không vào được: mở Command Prompt trong thư mục này và chạy `npx expo start --tunnel`.

App chạy được khi máy tính đang bật `start.bat`. Muốn cài hẳn lên máy thì cần tài khoản Apple Developer (99 USD mỗi năm).

## Lịch tập

- Chọn mục tiêu, số buổi (3–6), tập ở gym hay ở nhà bằng nút **Đổi lịch**. Lịch có sẵn trong app, không tốn phí API.
- Đủ rep ở mọi set thì buổi sau app gợi ý tăng tạ.

## Các phần khác

- **Ăn gì tiếp?** (màn Hôm nay): gợi ý theo calo và protein còn lại, gồm cả món bạn hay ăn. Số của món gợi ý là ước lượng.
- **Cân nặng và số đo** (màn Hôm nay): biểu đồ, tốc độ tăng giảm mỗi tuần, số bước chân do iPhone đếm.
- **Quét mã vạch** (tab Quét nhãn): tra sản phẩm ở Open Food Facts, Claude nhận xét.
- **Sao lưu** (Cài đặt): xuất và khôi phục một file JSON, không chứa API key.
- Khi đang tập, màn hình không tự tắt. Khóa máy thì app gửi thông báo lúc hết giờ nghỉ.

## Lưu ý

- Ảnh được gửi tới Claude API để phân tích. Phí API tính theo lượt, tách biệt với gói claude.ai.
- Dữ liệu chỉ nằm trên điện thoại. Thỉnh thoảng vào Cài đặt để sao lưu.
- API key lưu trong vùng bảo mật của iOS. Đừng ghi key vào file mã nguồn.
- Trước khi đưa cho người khác dùng phải chuyển key sang máy chủ trung gian.

## Chưa có trong bản này

- Đồng bộ Apple Health và Apple Watch: cần tài khoản Apple Developer và bản build riêng, Expo Go không chạy được.
- Nhận món ngay trên máy (không gửi lên Claude): cần dữ liệu và một model riêng.
- Máy chủ giữ API key, cần có trước khi đưa cho người khác dùng.

## Cho người sửa code

    npm run typecheck
    npm test

- `src/ai/prompts.ts`: câu lệnh gửi cho Claude.
- `src/ai/provider.ts`: gọi Claude API (`provider.web.ts` là bản dùng thử trên web).
- `src/logic.ts`: tính calo, độ đúng, mục tiêu.
- `src/training.ts`: thư viện bài tập, khung lịch, số set và rep, gợi ý tăng tạ.
- `src/body.ts`, `src/suggest.ts`, `src/barcode.ts`, `src/backup.ts`: cân nặng, gợi ý ăn, mã vạch, sao lưu.
- `src/device/`: phần dùng tính năng của máy (camera, bước chân, thông báo, file), mỗi thứ có bản `.web` riêng.
- `src/screens/`: các màn hình.
- `src/i18n.ts`: toàn bộ chữ tiếng Việt và tiếng Anh. Sửa câu chữ ở đây.
- `src/theme.ts`: hai bảng màu và font.
- `src/viz.tsx`: đồng hồ calo, thanh đạm. `src/art.tsx`: khung ngắm, vành nút chụp.

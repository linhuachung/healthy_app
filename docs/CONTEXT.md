# Bối cảnh dự án GymFood

Đọc file này đầu tiên khi quay lại dự án, hoặc khi một người (hay một phiên AI) mới tiếp nhận. Nó ghi lại dự án đã đi qua những gì, **vì sao** quyết định như vậy, cách chạy, và những gì **chưa được kiểm chứng**.

Cập nhật lần cuối: 15/12/2026.

## 1. App làm gì

App điện thoại cho người tập gym ăn uống có kiểm soát: chụp món ăn để Claude ước lượng calo và đạm, sửa chỗ sai, lưu nhật ký; quét nhãn hoặc mã vạch sản phẩm; lịch tập và ghi set; cân nặng, số đo, bước chân; đồng bộ Apple Health / Health Connect; tiếng Việt và tiếng Anh. Chi tiết từng tính năng: [FEATURES.md](FEATURES.md).

## 2. Lịch sử

| Mốc | Việc | Ghi chú |
| --- | --- | --- |
| Commit `04136bc` | Bản đầu viết bằng **Expo** (SDK 58, React Native 0.88.2), có cả bản web | Chạy bằng Expo Go |
| 14/12/2026, commit `24c9501` | Chuyển sang **React Native thuần**, thêm đồng bộ sức khỏe và máy chủ trung gian `server/` | Nhánh `feat/bare-react-native` |
| 14–15/12/2026, sau `24c9501` (chưa commit) | Tách mã nguồn thành các lớp theo SOLID, thêm test, tài liệu; 4 tester chạy e2e trên emulator và sửa các lỗi họ tìm ra | Hành vi và định dạng lưu không đổi, trừ các bản sửa ghi ở dưới |

Trong đợt cuối còn có một thay đổi nhỏ để test end-to-end: `e2e/mock-server.mjs` (máy chủ giả thay Claude) và luật cho phép bản **debug** gọi `http://10.0.2.2` / `http://localhost` (`src/services/serverRules.ts`).

## 3. Yêu cầu và quyết định của chủ dự án

Chủ dự án trao đổi bằng tiếng Việt.

1. "Phát triển toàn bộ repo này bằng React Native" — được hỏi lại hướng đi, chọn: **chuyển sang React Native thuần** và làm tiếp các tính năng còn lại.
2. Thiết bị đích: **cả iPhone và Android**.
3. **Bỏ qua** việc nhận diện món ngay trên máy (không gửi lên Claude).
4. Sau đó yêu cầu: lập đội (tech lead, senior dev, 4 tester), chạy app và test end-to-end toàn bộ tính năng, tách module theo kiến trúc SOLID để dễ bảo trì, và **ghi tài liệu thật chi tiết để không mất bối cảnh**.
5. Đồng ý cài bộ công cụ build Android trên ổ D: (JDK 17, Android SDK, NDK, emulator, Maestro) và chấp nhận giấy phép SDK.
6. Chỉ **commit trên máy**, không push.

## 4. Các quyết định kỹ thuật và lý do

| Quyết định | Lý do |
| --- | --- |
| Bỏ Expo, dùng React Native CLI | Theo yêu cầu ở mục 3.1. Đổi lại phải tự quản `android/` và `ios/`, và thay từng gói `expo-*` bằng thư viện cộng đồng |
| Bỏ bản web | React Native thuần không kèm web; app nhắm vào điện thoại |
| Giữ React Native 0.88.2 | 0.89.0 vừa phát hành, chưa nên nhảy ngay |
| Không nhận món trên máy | Cần dữ liệu và model riêng; chủ dự án chọn bỏ qua |
| Build bằng GitHub Actions | Máy của chủ dự án chạy Windows, không có Mac: iOS chỉ build được trên máy macOS của GitHub. Android build được cả trên CI lẫn trên máy |
| Công cụ cục bộ đặt ở `D:/dev` | Để chạy emulator và test end-to-end ngay trên máy, không chiếm ổ C: |
| Android `minSdk` 26 | Cần cho Health Connect |
| iOS tối thiểu 15.5 | Mức thấp nhất các thư viện đang dùng chấp nhận (đặt trong `ios/Podfile`) |
| AI chạy sẵn qua máy chủ trên Cloudflare Workers | Yêu cầu bắt buộc của chủ dự án: người dùng không bao giờ phải nhập API key hay mã. Xem [ADR-0007](adr/0007-ai-chay-san.md) |
| Kiến trúc domain thuần + ports/adapters + feature | Xem [ARCHITECTURE.md](ARCHITECTURE.md) và [adr/](adr/) |
| Không thêm thư viện state, DI, navigation | App nhỏ, `useState` và React context là đủ; xem ADR-0002 và ADR-0005 |

### Thư viện thay cho Expo

| Việc | Trước (Expo) | Nay |
| --- | --- | --- |
| Chụp/chọn ảnh | expo-image-picker | react-native-image-picker |
| Thu nhỏ ảnh | expo-image-manipulator | @bam.tech/react-native-image-resizer |
| File | expo-file-system, expo-sharing | @dr.pogodin/react-native-fs, react-native-share, @react-native-documents/picker |
| Rung | expo-haptics | react-native-haptic-feedback |
| Khóa bí mật | expo-secure-store | react-native-keychain |
| Thông báo | expo-notifications | react-native-notify-kit |
| Giữ sáng màn hình | expo-keep-awake | @sayem314/react-native-keep-awake |
| Mã vạch | expo-camera | react-native-vision-camera + barcode scanner |
| Gradient | expo-linear-gradient | react-native-linear-gradient |
| Font | gói @expo-google-fonts | file trong `assets/fonts/` |
| Bước chân | expo-sensors | HealthKit (`@kingstinct/react-native-healthkit`) và `react-native-health-connect` |

**Dữ liệu trong bản Expo Go cũ không tự chuyển sang.** Cách duy nhất: Sao lưu trong bản cũ rồi Khôi phục trong bản mới.

## 5. Cách build, chạy, test

### Kiểm tra không cần thiết bị

```sh
npm install
npm run typecheck      # tsc --noEmit
npm test               # test/*.test.mjs, chạy bằng node
npm run check:bundle   # đóng gói Metro cho Android và iOS vào .bundle-check/
npm run verify         # cả ba lệnh trên
cd server && npm install && npm test && npm run typecheck
```

Trên Windows phải đứng ở đường dẫn **viết hoa ổ đĩa** (`D:/Projects/gymfood`). Đứng ở `d:/…` thì Metro báo lỗi SHA-1.

### Chạy trên Android

Công cụ đã cài tại `D:/dev`:

| Thứ | Đường dẫn |
| --- | --- |
| JDK | `D:/dev/jdk/jdk-17.0.21.1+2` |
| Android SDK | `D:/dev/android-sdk` |
| Gradle home | `D:/dev/gradle` |
| AVD (máy ảo tên `gymfood`) | `D:/dev/avd` |
| Maestro | `D:/dev/maestro` |

Đặt `JAVA_HOME`, `ANDROID_HOME`, `GRADLE_USER_HOME`, `ANDROID_AVD_HOME` theo bảng trên, mở máy ảo, rồi:

```sh
npm start            # Metro
npm run android      # cài bản debug
```

APK phát hành: `cd android && ./gradlew assembleRelease` (ký bằng khóa debug).

### Chạy trên iOS

Cần macOS. Từ Windows: tab **Actions** → **iOS** → **Run workflow** (hoặc đẩy tag `ios-*`), tải `GymFood-ipa`, cài bằng Sideloadly hoặc AltStore. Hướng dẫn cho người dùng ở [README](../README.md).

### CI

- `.github/workflows/android.yml`: chạy mỗi lần push — typecheck, test app, test server, build APK.
- `.github/workflows/ios.yml`: chỉ chạy tay hoặc tag `ios-*` (máy macOS tốn phút).

### Test end-to-end không tốn phí API

```sh
node e2e/mock-server.mjs     # cổng 8787
```

Bản debug tự gọi `http://10.0.2.2:8787`, không phải nhập gì. Muốn giả lỗi thì nhập mã ở thẻ "Máy chủ (bản thử)" cuối màn Cài đặt: `bad` → máy chủ hỏng khóa, `limit` → gửi dồn dập, `daily` → hết lượt hôm nay, `slow` → trả lời sau 8 giây, `empty` → không thấy món.

## 6. Chưa được kiểm chứng

Đừng coi các mục sau là chạy được cho tới khi có người thử:

- **iOS chưa từng được build hay chạy.** Chưa ai chạy `pod install` hoặc `xcodebuild`.
- **HealthKit với Apple ID miễn phí**: chưa chắc cài qua Sideloadly còn giữ được quyền HealthKit.
- **Hai workflow GitHub Actions chưa từng chạy** (repo chưa được push).
- **Máy chủ trung gian chưa deploy** lên Cloudflare.
- **Sau khi tách module và sửa lỗi**: typecheck sạch, 69/69 test, Metro đóng gói được cả hai nền tảng, và 4 tester đã chạy tay trên emulator Android (kết quả ở [TESTING.md](TESTING.md)). Chỉ Android, chỉ với máy chủ AI giả.
- Camera thật, quét mã vạch bằng camera, thông báo hết giờ nghỉ khi khóa máy, đồng bộ sức khỏe trên máy thật.
- Gọi Claude API thật từ bản React Native thuần.

## 7. Việc có thể làm tiếp

- Sửa các lỗi trong [KNOWN_ISSUES.md](KNOWN_ISSUES.md).
- Chạy lại `e2e/run-flows.sh` sau mỗi thay đổi lớn (xem [TESTING.md](TESTING.md)).
- Ghi bữa ăn (calo, đạm) vào Apple Health / Health Connect.
- Khóa ký riêng nếu muốn đưa lên Google Play.

## 8. Bản sửa sau đợt tester (15/12/2026)

- Nút Back của Android: đóng bữa ăn → đóng màn Cân nặng → về Hôm nay → thoát (`src/app/useAndroidBack.ts`).
- Bàn phím không che ô nhập trên Android (KeyboardAvoidingView ở `Shell.tsx` và `DishEditor.tsx`).
- Hai lỗi máy chủ mới có chữ riêng: `server_key_invalid`, `upstream_unreachable`.
- Sửa chữ "Bật trong phần cài đặt của máy", chữ sao lưu (iCloud Drive hoặc Google Drive), nhãn không ghi đơn vị khi "không ghi".
- Tiêu đề `full_c` thành "Toàn thân C" (`format.ts`).
- Thông báo hết giờ nghỉ bị hủy khi app đang mở (`workoutDevice.ts`).
- Đồng bộ sức khỏe: cấp quyền một phần vẫn đọc được phần được cấp (`useHealthSync.ts`).
- Đọc dữ liệu lưu có kiểm tra dạng; dữ liệu hỏng được chép sang `<khóa>.broken` và dùng giá trị mặc định (`repository.ts`).
- Hồ sơ: tuổi ≤ 100, chiều cao ≤ 250, cân nặng ≤ 350 mới tính là đủ (`targets.ts`).
- Màu nền cửa sổ Android đổi sang `#0C2630` để bớt nháy lúc khởi động (`styles.xml`, `colors.xml`). Chưa kiểm trên máy.

## 9. Việc đang dở

Xem [NEXT_SESSION.md](NEXT_SESSION.md).

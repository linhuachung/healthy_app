# p01 - Đề xuất cải tiến từ u01 (Minh, 20 tuổi, sinh viên, 55 kg / 1m72, muốn tăng cân, nóng vội, ít đọc chữ dài)

Người viết: p01 (kỹ sư sản phẩm). Nguồn: `docs/testing/round5/users/u01-minh.md`, ảnh `D:/dev/ux5/shots/emulator-5554/` (đã xem `200748-g1`, `200715-d4`, `201002-i6`, `200944-i4`, `200638-c3b`), mã trong `src/`, `e2e/mock-server.mjs`, và `proposals/p03-hung.md` (đã có, nhiều chỗ trùng ý: ghi rõ bên dưới để IT gộp). Không sửa mã, không dùng giả lập.

## 0. Tóm tắt

Minh bỏ app suýt ở khâu cài đặt, không phải ở tính năng. Nhưng nguyên nhân sâu nhất không phải "app khó" mà là **bản test đặt người dùng vào đường dev** (gõ địa chỉ máy chủ rồi mới ra ô mã). Bản phát hành có `SERVER_URL` (`src/config.ts`, `docs/FEATURES.md:64`) ẩn ô địa chỉ và ô key; chỉ còn ô "Mã truy cập". Phần thật còn lại sau khi trừ môi trường test:

1. Thông báo lỗi và banner nói sai/ thiếu chuyện kết nối, không có nút đi tới chỗ sửa; lỗi cũ không tự mất (u01-1, 2, 5).
2. Không có thiết lập lần đầu; mục tiêu mặc định `lean` (trừ 200 kcal) sai với người gầy muốn tăng cân, tên "Lean body" khó hiểu (u01-3, 4).
3. **Rủi ro thật cho mọi người dùng**: nhận xét "Tốt/ok/hạn chế" của nhãn do AI viết, app không kiểm với số liệu (u01-11).
4. Kết thúc buổi tập: không xác nhận, tổng kết yếu (u01-10).
5. Phần còn lại là chữ và bố cục nhỏ.

### Phân loại từng vấn đề

| ID | Phân loại | Xác minh (file:dòng) | Đề xuất |
|---|---|---|---|
| u01-1 | Một nửa môi trường test, một nửa thật (UX + thiếu kiểm tra) | Ô địa chỉ + ô mã chỉ có ở bản không có `SERVER_URL`: `ConnectionCard.tsx:16-37`. Ô key nhận bất kỳ chuỗi nào, `useConnection.ts:63-65` `saveKey` chỉ `trim()`, không kiểm dạng `sk-ant-`. Banner `Notices.tsx:10-15`, `vi.ts:22-23`. | p01-3 (+ p03-1) |
| u01-2 | Chữ thật, nhưng phần "sai mã" do môi trường test | `claudeTransport.ts:76`: 401 -> `bad_code` nếu có địa chỉ máy chủ, ngược lại `bad_key`. Minh chưa lưu được địa chỉ (xem u01-4) nên app đi nhánh key và báo "API key không đúng" là **đúng logic**. Thật: câu lỗi (`vi.ts:423`) không chỉ chỗ sửa và không có nút (`CaptureScreen.tsx:90-98` chỉ có Thử lại / Chụp ảnh khác / Bỏ ảnh này). | p01-1 |
| u01-3 | UX thật | `settings.ts:30` mặc định `goal: 'lean'`, 2200/130; `targets.ts:15` `lean` = trừ 200 kcal; `SettingsScreen.tsx:22-26` thẻ Mục tiêu nằm sau Giao diện + Kết nối. Chip mục tiêu trong `GoalCard.tsx:46-50` đã **tự tính lại** khi đã đủ số đo (`calculate(g)`), nên "phải bấm Tính lại" của báo cáo chỉ đúng khi chưa điền số đo. Ca Minh: BMI 18,6 chỉ vừa trên ngưỡng 18,5 (`targets.ts:16`) nên vẫn bị trừ. | p01-2 |
| u01-4 | Một phần đã sửa chờ kiểm, một phần thật | Nút Lưu bị bàn phím che: `docs/KNOWN_ISSUES.md` ghi đã sửa bằng `useKeyboardScroll`, chưa xem trên máy; báo cáo có thể là build cũ. Thật: lưu địa chỉ/mã/key không có lời "Đã lưu" (chỉ đổi dòng phụ `ConnectionCard.tsx:20,32`), và không có thiết lập lần đầu. | p01-3, p01-2 |
| u01-5 | Lỗi thật (nhỏ) | Hai lỗi là hai nguồn khác nhau, cùng hiện: `pickError` (`useCaptureJob.ts:52,99-103`, chỉ xóa khi chọn ảnh lần sau) ở `CaptureScreen.tsx:58`, và `job.error` (`CaptureScreen.tsx:90-98`, ở lại cả sau khi người dùng đã sửa cài đặt). `camera_denied` đến từ lần bấm nút máy ảnh trước đó (`photoPicker.ts:21`), không phải thư viện ảnh. | p01-1 |
| u01-6 | **Do môi trường test** | `e2e/mock-server.mjs:10`: "Món khác A/B", `ingredients: ['nguyên liệu']`. Bản thật Claude trả tên thật. | Không đề xuất |
| u01-7 | Chữ thật (số đúng theo thiết kế) | `learning.ts:35-37` `dishOutcome` chỉ so **tên** món; sửa gram không tính sai. Vạch 96% là hằng cứng (`AccuracyCard.tsx`, xem p03 u03-8). Chữ `vi.ts:43-45` nói "app đoán đúng" chung chung. | p01-7 |
| u01-8 | Giao diện thật (nhỏ); "Đổi bài biến mất" là thiết kế | `WorkoutScreen.tsx:89-97` header `paddingHorizontal: 12` (`:134`) trong khi thanh tiến độ và trang là 12-16; ảnh `200748-g1` chữ "0/21 set" cách mép ~12 dp. `ExerciseCard.tsx:101` chỉ hiện "Đổi bài" khi `count === 0` (đổi bài sau khi đã tick sẽ mất set). "0 phút" là `Math.floor` (`WorkoutScreen.tsx:94`). | p01-9 |
| u01-9 | Một nửa môi trường test | Hộp xin quyền thông báo là của hệ điều hành, hiện ngôn ngữ máy (giả lập tiếng Anh). Thật: app gọi `notifee.requestPermission()` ngay khi bắt đầu nghỉ lần đầu (`workoutDevice.ts:25`) không giải thích; `BarcodeScanner.tsx:22-24` tự xin camera ngay khi mở modal. | p01-6 |
| u01-10 | Thiếu tính năng thật | `TrainScreen.tsx:53-62` `finish` lưu luôn; `WorkoutScreen.tsx:121` nút chỉ khóa khi 0 set. Sau đó chỉ có `Notice` "Đã lưu buổi tập, N set" (`TrainScreen.tsx:108`) và thẻ "Đã tập" nằm thấp trong trang (`HistoryCard`). | p01-5 |
| u01-11 | **Rủi ro thật** (kiểm bên dưới); tên lặp là lỗi thật nhỏ | Xem mục "Kiểm: nhận xét nhãn có khớp số liệu không". Tên lặp: `product.ts:23` nối `product_name` và `brands`, OFF thường có brands "Ferrero, Nutella" nên ra "Nutella, Ferrero, Nutella". | p01-4 |
| u01-12 | Giao diện thật; phần bàn phím chưa xác minh được | `LabelScreen.tsx:51,82` ScrollView `paddingBottom: 24` còn bảng `AddToDiarySheet` là anh em đặt dưới (`:73-75`) nên che đáy nội dung. "Tra" bị bàn phím che: `BarcodeScanner.tsx:35` dùng `KeyboardAvoidingView` trong `Modal` trên Android vẽ tràn viền (cùng cảnh báo ở `Shell.tsx:101`); ảnh `200944-i4` chụp lúc đóng bàn phím nên không chứng minh được; `number-pad` không có phím Enter/Tra. | p01-8 |
| u01-13 | Nhỏ; "sơ đồ mẫu" không cần | `BodyScreen.tsx:34` `draft` bắt đầu rỗng; số 55 kg có ở `settings.profile` nhưng không dùng. Prefill **không nên** (dễ lưu nhầm một số cân cũ); dùng placeholder. Phần điền cân từ lịch sử là của p03-3. | p01-10 |

### Kiểm: nhận xét nhãn có khớp số liệu không (theo yêu cầu)

- **Quét mã vạch**: số liệu `per100` lấy thẳng từ Open Food Facts và **ghi đè** kết quả Claude (`nutritionAi.ts:39-42`, comment ở `:38`). Claude chỉ viết `rating`, `summary`, `reasons`, `flags`.
- **Prompt** (`prompts.ts:48-56`, `rating()` `:58-67`): đưa JSON sản phẩm cho Claude, dặn "reasons ... có số trên nhãn thì nêu số". Không có câu nào buộc nhận xét phải khớp số, không có ngưỡng.
- **Phía app**: `parseLabel` (`domain/label/parse.ts:6-34`) chỉ ép `rating` về `good|ok|limit` (mặc định `ok`) và cắt chữ; **không có kiểm tra nào** so `rating/summary/reasons` với `per100`. `LabelResultView.tsx:42-48` in nguyên `summary` và `reasons`.
- Kết luận: Claude thật đọc đúng JSON nên phần lớn sẽ khớp, nhưng **không có cơ chế bảo đảm**; model có thể ghi "ít đường" cho sản phẩm 30 g đường vì prompt bảo chấm theo mục tiêu "đang tập gym" (người đang tăng cơ có thể được chấm dễ tay). Với app dinh dưỡng, câu "Dùng thường xuyên được" kèm 56 g đường là sai nghiêm trọng về niềm tin. Đây là rủi ro thật, đề xuất p01-4. Trong bản test, lỗi do mock (`mock-server.mjs:19-21` luôn trả `good` + "10 g protein") nhưng cơ chế bảo vệ p01-4 sẽ che luôn cả trường hợp này.

---

## p01-1: Lỗi kết nối nói đúng chỗ, có nút "Mở Cài đặt"; lỗi cũ tự mất

- **Liên quan**: u01-2, u01-5 (một phần u01-1). **Ưu tiên P1**. **Công sức S-M**. **Cần phòng IT quyết**: không.
- **Vấn đề**: ảnh `200638-c3b`: cùng lúc hai khung đỏ "Chưa cấp quyền camera..." và "API key không đúng." Câu thứ hai không nói chỗ sửa; người dùng mất 3-4 phút mò. Với người nóng vội, một nút dẫn thẳng là khác biệt giữa bỏ và ở lại.
- **Nguyên nhân gốc**: `errorText` (`i18n/index.ts:12`) chỉ trả chữ; `Notice` (`ui/components/Notice.tsx`) không có hành động; `CaptureScreen` không biết cách đi tới Cài đặt; `pickError` và `job.error` độc lập, không bên nào bị xóa khi quay lại tab (các tab được giữ nguyên, `Shell.tsx:116`).
- **Thay đổi đề xuất**:
  1. Nhóm lỗi "kết nối": `no_key`, `bad_key`, `bad_code`, `bad_server`, `server_key_invalid`. Khi một trong số này hiện ở Chụp món / Quét nhãn / Sửa món, dưới Notice thêm nút `ghost` **Mở Cài đặt** (en `Open Settings`) gọi `nav.go('settings')` (đã có ở `Shell.tsx:60`). Truyền xuống bằng prop `onSettings` cho `CaptureScreen`, `LabelScreen`, `MealScreen`; tách `isConnectionError(code)` thành hàm thuần trong `domain/shared/errors.ts`.
  2. Đổi chữ (giữ ngắn, kể cả cho người lướt):
     - `bad_key`: vi `API key không đúng. Vào Cài đặt kiểm tra lại key.` / en `That API key is not valid. Check it in Settings.`
     - `bad_code`: vi `Mã truy cập không đúng hoặc đã hết hạn. Vào Cài đặt kiểm tra mã.` / en `Access code is wrong or expired. Check it in Settings.`
     - `no_key`: vi `Chưa kết nối. Vào Cài đặt để nhập mã truy cập hoặc API key.` / en `Not connected yet. Add an access code or API key in Settings.` (`p03-1` đề xuất chữ cho banner, thống nhất một bộ từ với p03.)
  3. Xóa lỗi cũ: (a) trong `useCaptureJob.analyze`/`pick`, `setPickError('')` ngay khi bắt đầu `analyze` (hiện chỉ xóa trong `pick`, nên lỗi camera từ lần trước ở lại qua lần chọn thư viện thành công... trong ca Minh nó đến từ lần bấm máy ảnh bị từ chối ngay trước); (b) `CaptureScreen` chỉ hiện **một** Notice: `job?.status === 'error'` thắng `pickError`; (c) khi `credentials` đổi (rời tab Cài đặt về Chụp món; đã có `useConnectionStatus(tab)` ở `Shell.tsx:36` đọc lại mỗi lần đổi tab), nếu `job.error` thuộc nhóm kết nối thì tự gọi `retry` một lần, hoặc ít nhất ẩn lỗi và đổi nút thành "Gửi lại ảnh này" (`t.capture.retry` đã có).
- **Phương án khác**: hộp thoại `Alert` có nút: loại, giống lý do p03-2 (Notice tại chỗ không bị che và đọc được với chữ lớn). Tự retry mù: loại với lỗi không thuộc nhóm kết nối vì dễ gửi lặp tốn tiền API.
- **File sẽ sửa**: `src/domain/shared/errors.ts`, `src/i18n/vi.ts`, `en.ts` (khối `errors`), `src/features/capture/CaptureScreen.tsx`, `useCaptureJob.ts`, `src/features/label/LabelScreen.tsx`, `src/features/diary/MealScreen.tsx` (nơi hiện `errorText`), `src/app/Shell.tsx`.
- **Rủi ro**: thấp; không đụng dữ liệu lưu, sao lưu, native, quyền. Dễ hỏng: retry tự động phải chặn lặp (chỉ một lần mỗi lần đổi thông tin kết nối) và không chạy khi `job` đã bị bỏ (`jobId.current`).
- **Cách kiểm**: test đơn vị `isConnectionError`, và mỗi mã trong `errors` có ở cả vi và en (đã có kiểu bắt thiếu khóa). Maestro: `e2e/flows/meal/ai-error-bad-code.yaml` (kiểm chữ lỗi mới "Mã truy cập không đúng hoặc đã hết hạn"), thêm bước bấm "Mở Cài đặt"; `meal/errors-bad.yaml` nếu kiểm chữ cũ.

## p01-2: Thiết lập lần đầu bắt đầu bằng **mục tiêu**; đổi tên "Lean body"

- **Liên quan**: u01-3, u01-4, mong muốn #1 của Minh. **Ưu tiên P1**. **Công sức M**. **Cần phòng IT quyết**: không (chỉ dùng trường `profile` đã có). **Gộp với p03-3** (cùng thẻ thiết lập lần đầu); đề xuất này bổ sung thứ tự "mục tiêu trước" và phần chữ mục tiêu.
- **Vấn đề**: người mới thấy ngay "Mục tiêu: Lean body", 2.200 kcal (mặc định `settings.ts:30`); đổi sang số riêng phải tự tìm thẻ Mục tiêu cuối Cài đặt. Minh muốn tăng cân mà app mặc định trừ 200 kcal (`targets.ts:15`), "tưởng app dở". "Lean body" (`vi.ts:19`, `en.ts:15`) là tiếng Anh, người mới tập không hiểu nghĩa thực là "giảm mỡ nhẹ".
- **Nguyên nhân gốc**: không có luồng chào; mặc định `lean` do chủ ý của dev cho người "đã tập" nhưng không hỏi; tên mục tiêu không nói app sẽ làm gì với calo.
- **Thay đổi đề xuất**:
  1. Thẻ thiết lập (p03-3) bước 1 hỏi mục tiêu bằng 4 thẻ chọn lớn, mỗi thẻ một dòng mô tả:
     - `Tăng cơ` / en `Build muscle`: `Ăn dư một chút, đủ đạm.` / `Eat a little extra, plenty of protein.`
     - `Giảm mỡ` / `Lose fat`: `Ăn ít hơn mức tiêu hao.` / `Eat less than you burn.`
     - `Săn chắc` / `Tone up` (thay "Lean body"): `Giảm mỡ nhẹ, giữ cơ.` / `Slow fat loss, keep muscle.`
     - `Giữ cân` / `Maintain`: `Ăn bằng mức tiêu hao.` / `Eat what you burn.`
     Khóa `lean` trong dữ liệu **giữ nguyên** (chỉ đổi nhãn hiển thị ở `vi.ts:19` và `en.ts:15`), nên không đụng định dạng lưu/sao lưu.
  2. Bước 2: Nam/Nữ, tuổi, cao, nặng (dùng `profileFromForm`, `isProfileComplete`). Hiện ngay dòng kết quả: `Mỗi ngày: 2.400 kcal, 99 g protein` / `Each day: 2,400 kcal, 99 g protein` trước khi bấm Xong. Người muốn "để sau" vẫn bỏ qua được.
  3. Gợi ý theo BMI: nếu BMI < 19 (Minh 18,6) và mục tiêu chọn `lean`/`cut`, hiện `Notice` trước khi lưu: vi `Bạn khá nhẹ cân. Tăng cơ có thể hợp hơn.` / en `You're on the light side. Build muscle may suit you better.` kèm nút `Chọn Tăng cơ`. (Quy tắc đã có ở `targets.ts:16-19` chỉ chặn thâm hụt khi BMI < 18,5; ngưỡng 19 chỉ để gợi ý, không chặn.)
  4. Trong `SettingsScreen`, khi `settings.profile === undefined` đưa `GoalCard` lên đầu trang (trước Ngôn ngữ/Giao diện/Kết nối) để ai vào Cài đặt cũng thấy ngay; khi đã có profile giữ thứ tự cũ. Dưới chip mục tiêu đang chọn hiện cùng dòng mô tả ở mục 1.
- **Phương án khác**: đổi mặc định thành `bulk`: loại, vẫn là số sai cho đa số (p03 cùng kết luận). Hỏi mục tiêu bằng một hộp thoại bắt buộc: loại vì cản người chỉ muốn thử.
- **File sẽ sửa**: `src/i18n/vi.ts`, `en.ts` (mô tả mục tiêu, nhãn `lean`), `src/features/settings/GoalCard.tsx`, `SettingsScreen.tsx`, thẻ thiết lập mới theo p03-3, `src/domain/settings/targets.ts` (hàm thuần `suggestGoalForBmi`).
- **Rủi ro**: thấp-trung bình. Không đổi khóa `Goal`, không đổi định dạng. Dễ hỏng: `Shell.tsx:153` đổi `key` của `SettingsScreen` theo `retargets` để ô nhập đọc lại; mọi lần đổi hồ sơ phải đi qua `changeSettings`/`retarget`. Chữ "Săn chắc" xuất hiện cả ở Lịch tập (`vi.ts:168,171,184`) nên cần xem câu ghép còn tự nhiên.
- **Cách kiểm**: test đơn vị `suggestGoalForBmi` (18,6 -> gợi ý; 22 -> không), `suggestTargets` ca nam 20 tuổi 172 cm 55 kg `bulk` cho khoảng 2.400-2.500 kcal. Maestro: `shell/settings-profile.yaml` (chip "Lean body" đổi chữ, nếu có), flow mới `shell/first-run-setup.yaml` (cùng p03-3). `rtk grep "Lean body" e2e/flows` để chắc không flow nào còn khớp chữ cũ.

## p01-3: Kết nối: cảnh báo key sai dạng, báo "Đã lưu", đặt lên đầu khi chưa kết nối

- **Liên quan**: u01-1, u01-4. **Ưu tiên P2** cho bản phát hành (người dùng chỉ nhập mã); **P1 cho bản tự mang key / bản dev**. **Công sức S** (không có nút thử) hoặc **M** (có nút thử). **Cần phòng IT quyết**: chỉ cho mục 4.
- **Vấn đề**: Minh gõ `test` vào ô "Dán API key" và app lưu bình thường (dòng "Key đã lưu"), nên lỗi chỉ lộ ở lần chụp đầu. Lưu địa chỉ/mã không có lời "Đã lưu" rõ.
- **Nguyên nhân gốc**: `useConnection.ts:63-65` `saveKey` không kiểm gì; `saveServer`/`saveCode` chỉ đổi state phụ; `ConnectionCard.tsx` nằm sau hai thẻ khác.
- **Thay đổi đề xuất**:
  1. `saveKey`: nếu chuỗi không bắt đầu bằng `sk-ant-` hoặc ngắn hơn 20 ký tự: **vẫn lưu**, nhưng hiện `Notice` vàng ngay dưới ô: vi `Key Claude thường bắt đầu bằng sk-ant-. Kiểm tra lại nếu chụp món báo lỗi.` / en `Claude keys usually start with sk-ant-. Double-check it if photo analysis fails.` (không chặn, để khỏi hỏng với key định dạng mới).
  2. Sau mỗi lần lưu địa chỉ / mã / key thành công: `Notice` xanh 4 giây `Đã lưu.` / `Saved.` (cùng ý p03-1 mục 4; dùng chung một thành phần).
  3. Khi `!connected`: `ConnectionCard` lên đầu `SettingsScreen` (cùng p03-1 mục 2).
  4. (Tùy chọn, M) Nút `Kiểm tra kết nối` / `Test connection`: key trực tiếp gọi `GET https://api.anthropic.com/v1/models` với `x-api-key` (không tốn token); máy chủ trung gian cần thêm route kiểm mã (`server/src/handler.ts:26` hiện chỉ có `POST /v1/analyze`). Kết quả: `Kết nối được.` hoặc đúng mã lỗi của p01-1.
- **Phương án khác**: chặn lưu khi sai dạng: loại (key tương lai đổi tiền tố sẽ bị chặn oan). Tự kiểm khi lưu: loại vì tốn mạng, mục 4 làm bằng nút rõ ràng.
- **File sẽ sửa**: `src/features/settings/useConnection.ts`, `ConnectionCard.tsx`, `SettingsScreen.tsx`, i18n; mục 4 thêm `src/services/ports.ts`, `src/infra/ai/claudeTransport.ts`, và `server/src/handler.ts`.
- **Rủi ro**: mục 1-3 thấp. Mục 4 đụng server (phải bảo đảm route không lộ thông tin, không tính hạn mức) và thêm cổng vào `ports`; cần IT quyết.
- **Cách kiểm**: test đơn vị hàm thuần `keyLooksValid`. Test `claudeTransport` cho route ping nếu làm mục 4. Maestro: `meal/setup.yaml:11-33` và `label/setup.yaml` bấm "Lưu mã" rồi thấy "Đã lưu." (thêm `assertVisible`), nếu mục 1 hiện thì thêm một flow gõ `abc` vào ô key.

## p01-4: Nhận xét nhãn không được mâu thuẫn với số liệu: kiểm phía app

- **Liên quan**: u01-11. **Ưu tiên P1** (sai thông tin dinh dưỡng, độ tin cậy; xác suất thấp với Claude thật nhưng hậu quả cao). **Công sức M**. **Cần phòng IT quyết**: có, về chính sách nội dung (ngưỡng nào, có hiện nguồn ngưỡng không).
- **Vấn đề**: ảnh `201002-i6` Nutella: "Tốt - Dùng thường xuyên được. Nhiều protein, ít đường" cạnh bảng 6,3 g protein và 56,3 g đường; tên "Nutella, Ferrero, Nutella". Người dùng tin con số chấm điểm hơn bảng.
- **Nguyên nhân gốc**: xem mục "Kiểm" ở trên. Không có bước nào ở `parseLabel` (`domain/label/parse.ts`) hay `analyzeProduct` (`nutritionAi.ts:39-42`) đối chiếu `rating` với `per100`. Tên: `product.ts:23` không loại trùng.
- **Thay đổi đề xuất**:
  1. Hàm thuần mới `src/domain/label/guard.ts`: `capRating(rating, per100)`. Ngưỡng theo mức "cao" trên 100 g của bảng đèn giao thông Anh (FSA): đường > 22,5 g, fat > 17,5 g, fat bão hòa > 5 g, natri > 600 mg (muối 1,5 g). Đếm số chỉ số "cao" (bỏ qua giá trị -1): >= 2 chỉ số cao thì trần `limit`; đúng 1 chỉ số cao thì trần `ok`; nếu trần thấp hơn `rating` của Claude thì hạ xuống. Không bao giờ nâng.
  2. Khi bị hạ: hiện `summary` của app thay cho của Claude (và bỏ `reasons` của Claude), tạo từ số thật: vi `Nhiều đường: 56,3 g trên 100 g.` / en `High in sugar: 56.3 g per 100 g.`; gom tối đa 2 chỉ số cao nhất, dùng `t.fmt`. Hiện nhãn nhỏ dưới câu: vi `App chỉnh lại cho khớp số trên nhãn.` / en `Adjusted by the app to match the label numbers.`
  3. Áp dụng ở cả `analyzeProduct` (mã vạch) và `analyzeLabel` (ảnh nhãn, vì số cũng do Claude đọc). Đặt trong `domain/label`, gọi từ `infra/ai/nutritionAi.ts` sau `parseLabel`, nên không phá luật phụ thuộc.
  4. Thêm vào `rating()` ở `prompts.ts:58-67` một dòng: vi `Câu nhận xét chỉ được nêu số có trong dữ liệu. Đường trên 22 g hoặc fat bão hòa trên 5 g mỗi 100 g thì không được xếp "good".` (giảm xác suất mâu thuẫn từ gốc; mục 1 vẫn là lưới an toàn).
  5. Tên sản phẩm: ở `product.ts:23` chỉ lấy thương hiệu đầu tiên (`brands.split(',')[0]`) và bỏ nếu đã nằm trong `product_name` (so sánh không phân biệt hoa thường, bỏ dấu qua `normName` của `meals/names.ts`). Nutella: `Nutella, Ferrero` hoặc `Nutella`.
- **Phương án khác**: (a) nhờ Claude chấm lần hai: loại, tốn tiền và vẫn không bảo đảm; (b) bỏ hẳn chấm điểm bằng AI, chỉ dùng ngưỡng của app: hợp lý về lâu dài nhưng mất phần "theo mục tiêu của bạn" mà người dùng thích, để IT cân nhắc; (c) chỉ cảnh báo, không hạ: loại vì người lướt nhanh chỉ đọc câu kết luận.
- **File sẽ sửa**: mới `src/domain/label/guard.ts`; `src/infra/ai/nutritionAi.ts`, `prompts.ts`, `src/domain/label/product.ts`, `src/features/label/LabelResultView.tsx` (nhãn "app chỉnh"), i18n.
- **Rủi ro**: trung bình ở chính sách: ngưỡng FSA tính cho thực phẩm thường, đồ uống (ml) và dầu/phô mai có thể bị hạ oan (dầu ô liu fat cao). Giảm bằng việc chỉ hạ, không nâng, và chỉ tính trên 100 g. Không đổi định dạng lưu (`rating` đã là `good|ok|limit`; kết quả nhãn không được lưu vào nhật ký, kiểm `mealFromLabel`). Dễ hỏng: `LabelResult` có thêm cờ `adjusted?: boolean` thì `parseLabel` và bản giả trong `src/testing` phải khớp.
- **Cách kiểm**: test đơn vị mới `test/labelGuard.test.mjs`: Nutella (đường 56,3, fat 30,9, fat bão hòa 10,6) -> `limit` dù Claude trả `good`; sữa chua (đường 4) giữ `good`; thiếu số (-1) không hạ; không bao giờ nâng; tên trùng bỏ. Cập nhật `test/prompts.test.mjs` (dòng dặn mới). Maestro: `label/add-to-diary.yaml:13` vẫn đúng vì mock "Sữa chua thử" đường 4 giữ `good`; nên thêm flow `label/barcode-guard.yaml` gõ 3017620422003 và `assertVisible: "Nên hạn chế.*"` (mock luôn trả `good`, nên flow này chứng minh app chỉnh được).

## p01-5: Kết thúc buổi tập: xác nhận khi còn nhiều set, tổng kết, nối sang ăn bù

- **Liên quan**: u01-10, mong muốn #3 của Minh. **Ưu tiên P2**. **Công sức S** (xác nhận) + **M** (tổng kết và nối ăn). **Cần phòng IT quyết**: không.
- **Vấn đề**: "Xong buổi" lúc 3/21 set lưu luôn, không hỏi (`TrainScreen.tsx:53-62`). Sau đó chỉ có dòng xanh "Đã lưu buổi tập, 3 set" và buổi mới đẩy xuống thẻ "Đã tập" thấp trong trang; Minh không thấy buổi đã tập ở đâu.
- **Nguyên nhân gốc**: `WorkoutScreen.tsx:121` chỉ khóa nút khi 0 set; không có bước xác nhận; `saved` chỉ là số set (`TrainScreen.tsx:33,108`).
- **Thay đổi đề xuất**:
  1. Xác nhận kiểu đã có ở nút "Bỏ buổi này" (`WorkoutScreen.tsx:122`): nếu `ticked < total` và `ticked < 50%`, bấm lần đầu đổi nhãn nút thành vi `Mới xong 3/21 set. Bấm lần nữa để lưu` / en `Only 3 of 21 sets done. Tap again to save`, đặt `confirmFinish` state, tự hủy sau 5 giây hoặc khi tick thêm. Từ 50% trở lên lưu luôn như cũ (không làm chậm người đã tập gần đủ).
  2. Sau khi lưu, thay `Notice` "Đã lưu" bằng thẻ tổng kết ở đầu trang Lịch tập (dùng `session` vừa lưu): `Buổi Toàn thân A: 18 phút, 3 set, 420 kg tổng` (cùng định dạng `historyMeta` ở `vi.ts:208`) kèm nút `Xem ăn gì tiếp` / `What to eat next`.
  3. Nút đó gọi `onSuggest` từ Shell: `nav.go('today')` rồi mở khung "Ăn gì tiếp?" sẵn có ở màn Nhật ký (`TodayScreen`/`Suggestions.tsx`). Cần xem cách mở khung đó đang là state cục bộ hay prop; nếu là state cục bộ thì thêm một cờ qua `useNavigation`. `features/training` không được import `features/diary` (kiểm bởi `test/architecture.test.mjs`), nên phải đi qua `app/Shell.tsx`.
- **Phương án khác**: tự động bật "Ăn gì tiếp?" sau mỗi buổi: loại vì thô bạo. Chỉ nhắc bằng chữ không có nút: loại, người lướt nhanh sẽ bỏ qua.
- **File sẽ sửa**: `src/features/training/WorkoutScreen.tsx`, `TrainScreen.tsx`, `src/app/Shell.tsx`, `src/app/useNavigation.ts`, `src/features/diary/TodayScreen.tsx` (cờ mở gợi ý), i18n.
- **Rủi ro**: thấp; không đụng dữ liệu lưu (session đã có `startedAt/finishedAt`, tổng kg tính từ sets, hàm đã có cho `historyMeta`). Dễ hỏng: `backRef` Android Back (`TrainScreen.tsx:65`) khi thêm state xác nhận; không để Back kẹt ở trạng thái xác nhận.
- **Cách kiểm**: test đơn vị hàm thuần `needsFinishConfirm(ticked, total)` cạnh `session.ts` (3/21 true, 10/21 false, 21/21 false). Maestro: `training/set-entry.yaml:35-36` và `title-keeps-a.yaml:20-21` (tick vài set rồi "Xong buổi": giờ phải bấm 2 lần nếu dưới 50%); thêm `assertVisible` dòng tổng kết.

## p01-6: Giải thích trước khi xin quyền thông báo và camera

- **Liên quan**: u01-9. **Ưu tiên P2**. **Công sức S-M**. **Cần phòng IT quyết**: không (không đổi quyền khai báo, chỉ đổi thời điểm xin). Chính sách store: bản iOS nên có câu giải thích trước hộp quyền, hợp với hướng dẫn của Apple.
- **Vấn đề**: hộp hệ thống bật lên khi vừa tick set đầu và khi mở Quét mã vạch, không có lời giải thích. (Hộp là của hệ điều hành và theo ngôn ngữ máy; tiếng Anh ở giả lập là **do môi trường test**, máy người dùng Việt sẽ hiện tiếng Việt.)
- **Nguyên nhân gốc**: `workoutDevice.ts:25` gọi `notifee.requestPermission()` mỗi lần đặt nghỉ (chỉ lần đầu hiện hộp); `BarcodeScanner.tsx:22-24` tự `requestPermission()` trong `useEffect` khi mở.
- **Thay đổi đề xuất**:
  1. Thông báo: ở lần tick set đầu tiên khi chưa có quyền, hiện dòng `Notice` (cố định trong `RestBar` hoặc ngay dưới) vi `Cho phép thông báo để app nhắc khi hết giờ nghỉ.` / en `Allow notifications so the app can ping you when rest is over.`, nút `Cho phép` / `Allow` gọi `requestPermission`. Tick set vẫn chạy bình thường, đồng hồ trong app chạy không phụ thuộc quyền. Thêm hàm `getPermission()` không hiện hộp (`notifee.getNotificationSettings()`) vào `workoutDevice`; từ chối rồi thì không hỏi lại và không hiện dòng.
  2. Camera ở Quét mã vạch: bỏ `useEffect` tự xin; khung xem hiện sẵn chữ `Cần quyền camera để quét.` (`vi.ts:347`, đã có) thêm một câu `Chỉ dùng để đọc mã vạch, không lưu ảnh.` / en `Only used to read barcodes. Photos aren't saved.` và nút `Cho phép camera` (đã có, `vi.ts:348`) mới gọi `requestPermission`. Người đã cấp quyền (`hasPermission`) vào thẳng camera như cũ.
  3. Lưu ý Android: nếu đã từ chối quá hai lần, hệ thống không hiện hộp nữa; `canRequestPermission` false -> nút mở `Linking.openSettings()` (đã có ở `BarcodeScanner.tsx:54`).
- **Phương án khác**: `Alert` giải thích trước hộp hệ thống: loại, thêm một lớp bấm cho người lướt nhanh; Notice tại chỗ ít cản trở hơn.
- **File sẽ sửa**: `src/infra/feedback/workoutDevice.ts` (+ `src/services/ports.ts` nếu `workout` thêm hàm), `src/features/training/RestBar.tsx` hoặc `WorkoutScreen.tsx`, `src/features/label/BarcodeScanner.tsx`, i18n.
- **Rủi ro**: trung bình ở native/quyền: thay đổi thời điểm xin quyền, cần thử trên máy thật Android 13+ (quyền `POST_NOTIFICATIONS`) và iOS. Không đổi manifest. Dễ hỏng: `scheduleRest` (`workoutDevice.ts:20-39`) hiện phụ thuộc kết quả xin quyền để đặt thông báo; tách thành hai bước phải giữ nguyên thứ tự hủy/đặt (`turn !== latest`).
- **Cách kiểm**: không có logic thuần đáng kể; test adapter bằng bản giả (`test/adapters.test.mjs`) cho `getPermission`. Maestro: `training/rest-notification.yaml` (chắc chắn đụng, vì flow đang kiểm hộp quyền) và `label/barcode-typed.yaml` (không còn tự bật hộp camera; thêm `tapOn: "Cho phép camera"` nếu flow cần).

## p01-7: Thẻ "App đoán đúng" nói rõ đo cái gì

- **Liên quan**: u01-7. **Ưu tiên P2**. **Công sức S**. **Cần phòng IT quyết**: không. (Trùng u03-8 của p03; thống nhất một bộ chữ.)
- **Vấn đề**: ảnh `200715-d4`: Minh đổi cơm 200 g lên 400 g, thẻ vẫn "100%", "Mục tiêu 96%" không biết là gì.
- **Nguyên nhân gốc**: `dishOutcome` (`learning.ts:35-39`) chỉ so tên món; chữ `vi.ts:43-45` không nói. Vạch 96% là hằng (`AccuracyCard.tsx`).
- **Thay đổi đề xuất** (chỉ chữ, không đổi cách tính):
  - `accuracy`: vi `Tên món đoán đúng ${percent}%` / en `Dish names right: ${percent}%`
  - `accuracyGoal`: vi `Đích 96%` / en `Goal 96%`
  - `accuracyDetail`: vi `${correct}/${total} món gần đây app gọi đúng tên. Sửa số gram không tính là sai.` / en `${correct}/${total} recent dishes were named correctly. Changing grams doesn't count as a miss.`
  - `accuracyEmpty` giữ.
- **Phương án khác**: tính cả sai khẩu phần (gram lệch > 25%): loại ở bước này vì đổi ý nghĩa số và dữ liệu cũ; có thể là việc sau (cần `aiGrams` lưu thêm, đụng định dạng lưu).
- **File sẽ sửa**: `src/i18n/vi.ts:43-45`, `en.ts` tương ứng.
- **Rủi ro**: không. Chỗ dễ hỏng: câu tiếng Anh không dài quá một dòng ở cỡ chữ 1,3.
- **Cách kiểm**: không cần test mới (kiểu `Strings` bắt thiếu khóa). Maestro: `rtk grep "App đoán" e2e/flows` hiện không có flow nào khớp; vẫn nên chạy `meal/*.yaml`.

## p01-8: Quét nhãn: bảng thêm nhật ký không che nội dung; phím Tra trên bàn phím

- **Liên quan**: u01-12. **Ưu tiên P2**. **Công sức S**. **Cần phòng IT quyết**: không.
- **Vấn đề**: ảnh `201002-i6`: dòng "Lưu ý: Có sữa" bị bảng "Bạn ăn bao nhiêu?" cắt một nửa; không cuộn tới được phần dưới.
- **Nguyên nhân gốc**: `LabelScreen.tsx:73-75` bảng là anh em của `ScrollView`, đè lên đáy; `styles.page.paddingBottom: 24` (`:82`) nhỏ hơn chiều cao bảng. Quét mã: `BarcodeScanner.tsx:60` `Field` `number-pad` không có `onSubmitEditing`/phím gửi.
- **Thay đổi đề xuất**:
  1. `AddToDiarySheet` báo chiều cao qua `onLayout` lên `LabelScreen`; `contentContainerStyle` thêm `paddingBottom: 24 + sheetHeight`. Khi không có bảng: `paddingBottom` như cũ.
  2. `BarcodeScanner`: `Field` thêm `returnKeyType="search"`, `onSubmitEditing={() => send(typed)}`, và đổi `keyboardType` sang `numeric` (Android `numeric` có phím xong; iOS `number-pad` không có Return nên thêm `inputAccessoryViewID` hoặc để nút Tra luôn thấy). Giải pháp chắc nhất cho cả hai nền tảng: khi `typed` đủ hợp lệ (`validCode`) mà bàn phím còn mở, đóng bàn phím tự động sau khi ngừng gõ 600 ms (`Keyboard.dismiss()`), để nút Tra hiện lên; giữ `KeyboardAvoidingView` hiện có. **Cần xác minh trên máy**: tôi chưa tái hiện được việc bàn phím che nút trong `Modal` (ảnh chụp lúc đóng bàn phím).
- **Phương án khác**: tự gửi khi đủ 13 số: loại, mã UPC 12 số, EAN-8 và mã 14 số cũng hợp lệ (`validCode` 8-14), gửi sớm sẽ tra nhầm.
- **File sẽ sửa**: `src/features/label/LabelScreen.tsx`, `AddToDiarySheet.tsx`, `BarcodeScanner.tsx`.
- **Rủi ro**: thấp. Không đụng native hay dữ liệu. Dễ hỏng: `KeyboardAvoidingView` trong `LabelScreen` (`:47`) chỉ bật `padding` ở iOS; đừng đổi hành vi Android.
- **Cách kiểm**: Maestro `label/barcode-typed.yaml` (không `hideKeyboard`, bấm "Tra" khi bàn phím còn mở); `label/gram-input.yaml` (cuộn tới "Lưu ý" khi bảng đang hiện, `assertVisible`).

## p01-9: Màn tập: lề tiêu đề và giải thích "Đổi bài"

- **Liên quan**: u01-8. **Ưu tiên P3**. **Công sức S**. **Cần phòng IT quyết**: không.
- **Vấn đề**: "0/21 set" sát mép phải (ảnh `200748-g1`, ~12 dp so với thanh tiến độ thụt ~15 dp); "Đổi bài" biến mất sau tick set đầu; "0 phút" không đổi trong phút đầu.
- **Nguyên nhân gốc**: `WorkoutScreen.tsx:134` `header.paddingHorizontal: 12` trong khi trang là 12 (`:135`) nhưng thẻ bài tập và thanh tiến độ thụt khác (16 ở `:101`). "Đổi bài" chỉ khi `count === 0` (`ExerciseCard.tsx:101`) có chủ ý: đổi bài sẽ làm mất set đã tick. `Math.floor` ở `:94`.
- **Thay đổi đề xuất**:
  1. Header `paddingHorizontal: 16` (đồng với thanh tiến độ).
  2. Phút đầu tiên (`< 1`): vi `Vừa bắt đầu` / en `Just started` thay "0 phút" (`t.train.elapsed`, `vi.ts:223`).
  3. Không đổi hành vi "Đổi bài"; khi đã tick mà bài có thể đổi (`canSwap`), hiện dòng phụ nhỏ dưới nút thêm set: vi `Đổi bài chỉ được khi chưa tick set nào.` / en `You can only swap before ticking a set.` (hiện ở thẻ đang mở khi `count > 0 && canSwap`).
- **Phương án khác**: cho đổi bài kèm xóa các set đã tick: loại vì mất dữ liệu tập.
- **File sẽ sửa**: `src/features/training/WorkoutScreen.tsx`, `ExerciseCard.tsx`, i18n.
- **Rủi ro**: không đáng kể.
- **Cách kiểm**: Maestro: `training/set-entry.yaml`, `one-set.yaml` (nếu kiểm "0 phút", đổi); `rtk grep "0 phút" e2e/flows`.

## p01-10: Màn Cân nặng: gợi ý số cân từ hồ sơ bằng placeholder

- **Liên quan**: u01-13. **Ưu tiên P3**. **Công sức S**. **Cần phòng IT quyết**: không. (Điền cân từ lịch sử/hồ sơ trong Cài đặt là p03-3, không lặp ở đây.)
- **Vấn đề**: ô cân nặng trống dù đã khai 55 kg.
- **Nguyên nhân gốc**: `BodyScreen.tsx:34` `draft` rỗng; không dùng `settings.profile.weightKg` hay `latest(entries)`.
- **Thay đổi đề xuất**: `placeholder` của ô cân nặng = số cân gần nhất (`latest`) rồi đến `profile.weightKg`, ví dụ `55`; không điền thật vào ô để tránh lưu nhầm số cũ. Không làm "sơ đồ mẫu" (đã có dòng giải thích "Có 2 lần cân trở lên thì hiện biểu đồ").
- **Phương án khác**: điền sẵn giá trị: loại (một lần bấm Lưu nhầm ghi số sai vào lịch sử cân, rồi kéo theo `retargetFromWeight`).
- **File sẽ sửa**: `src/features/body/BodyScreen.tsx`.
- **Rủi ro**: không.
- **Cách kiểm**: test đơn vị không cần; Maestro `shell/body.yaml` (ô trống khi `inputText`, kiểm không bị placeholder chặn).

---

## Hiện tượng do môi trường test (không phải lỗi app)

- Phải gõ địa chỉ máy chủ rồi mới ra ô mã truy cập, ô "Dán API key" nhận `test`: bản phát hành có `SERVER_URL` ẩn cả hai (`ConnectionCard.tsx:16,29`). Dòng "API key không đúng" là kết quả đúng của việc **chưa lưu được địa chỉ** (nhánh `claudeTransport.ts:76`).
- "Món khác A/B", "Nguyên liệu: nguyên liệu" (u01-6): `mock-server.mjs:10`.
- Mọi ảnh ra "Cơm trắng + Sườn nướng" và ảnh chọn là ảnh chụp màn hình chính app (ảnh `200638-c3b`): mock trả cố định.
- Nhận xét nhãn "Tốt, 10 g protein" luôn thế (`mock-server.mjs:19-21`); riêng sự mâu thuẫn với bảng vẫn là rủi ro thật (p01-4).
- Hộp xin quyền thông báo/camera tiếng Anh: hệ điều hành theo ngôn ngữ máy, giả lập đặt tiếng Anh.
- Cài đặt có thể là build cũ so với `KNOWN_ISSUES.md` (nút "Lưu địa chỉ" bị bàn phím che đã sửa, chờ xem trên máy).

## Câu hỏi cho phòng IT

1. p01-2/p03-3: mặc định `goal: 'lean'`, 2200/130 (`settings.ts:30`) là chủ ý? Nếu giữ mặc định, ít nhất thẻ thiết lập lần đầu phải hỏi mục tiêu trước khi tính.
2. p01-4: chấp nhận ngưỡng đèn giao thông FSA làm "trần" cho xếp hạng của AI? Hay muốn bỏ chấm AI hoàn toàn, chỉ dùng ngưỡng của app? Có cần ghi nguồn ngưỡng trong `docs/FEATURES.md` không?
3. p01-3 mục 4: có cho thêm route kiểm mã ở máy chủ trung gian (`server/src/handler.ts`) không? Nếu không, chỉ làm nút kiểm cho key trực tiếp (`GET /v1/models`) hoặc bỏ nút.
4. p01-6: chính sách store (iOS) có yêu cầu giải thích trước quyền thông báo/camera? Nếu có thì nâng lên P1.
5. p01-5: ngưỡng 50% cho hộp xác nhận "Xong buổi" có hợp lý, hay hỏi mọi lúc khi chưa tick đủ?
6. Có cần thêm trường lưu độ lệch khẩu phần (để thẻ chính xác tính cả gram, p01-7 phương án khác) không? Đụng định dạng lưu và sao lưu (`docs/PERSISTENCE.md`).
7. Kiểm tay: ai xác nhận trên máy thật rằng `KeyboardAvoidingView` trong `Modal` của `BarcodeScanner` có che nút "Tra" (p01-8)?

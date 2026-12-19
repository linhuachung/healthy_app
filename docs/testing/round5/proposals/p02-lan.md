# Đề xuất p02 – cho người dùng u02 (Chị Lan, 34, bận, ghét nhập nhiều)

Người viết: kỹ sư sản phẩm p02. Nguồn: `docs/testing/round5/users/u02-lan.md`, ảnh `D:/dev/ux5/shots/emulator-5556/` (chỉ ảnh u02), mã trong `src/`. Chưa chạy giả lập, chưa sửa mã.

## 0. Tóm tắt và đính chính báo cáo

Điểm mạnh được xác nhận trong mã: chụp ảnh ghi bữa (4 chạm), nút `× 0,5`, đồng hồ "còn lại", tính mục tiêu. Điều Lan thiếu nhất là **ghi nhanh món quen** và **cài mục tiêu không bị nhảy**.

Xác minh trong mã cho thấy một số điều trong báo cáo **không đúng hoặc chỉ đúng một nửa**. Dev đừng làm theo báo cáo thô:

| Điều báo cáo nói | Thực tế trong mã | Hệ quả |
| --- | --- | --- |
| u02-6: xoá bữa "không có Hoàn tác" | Có. `Shell.tsx:63-68` hiện toast "Đã xóa bữa / Hoàn tác" 6 giây (`Toast.tsx:17-23`). Ảnh `201018-k1.png` chụp đúng toast này. Flow `e2e/flows/meal/capture-edit-delete.yaml:62-67` đã kiểm. Lan không thấy/kịp bấm. | Không thêm hộp xác nhận. Làm toast dễ thấy, lâu hơn (p02-6). |
| u02-6: "Xoá món này" mất ngay | Là xoá mềm: `DishEditor.tsx:162-166` chỉ đặt `removed`, dòng "Đã xóa: … Khôi phục" hiện ở `RemovedDishes.tsx`. Ảnh `200816-h3.png` thấy rõ nút "Khôi phục". | Đã hoàn tác được. Chỉ sửa chữ sai (món Lan tự thêm bị ghi "app đoán sai"). |
| u02-1: "mức vận động bị đổi sang 3–5 buổi/tuần mà chị không chọn" | Đó là **giá trị mặc định** `GoalCard.tsx:22` (`p?.activity ?? 1.55`), chip đã sáng sẵn. Không phải do chạm nhầm. | Mặc định này làm sai mục tiêu của người ít vận động (xem p02-2). |
| u02-12: gợi ý "vượt phần còn lại 550 kcal" | Ảnh `200711-f1.png` (còn 550) cho 560 và 570 kcal (dung sai +50 `suggest.ts:86`); ảnh `200911-i5.png` là lúc còn 860 kcal nên 690/720 là vừa. Báo cáo trộn hai thời điểm. | Chỉ còn vấn đề dung sai +50 và khẩu phần phở 600 g. P3. |
| u02-9: panel "Ăn gì tiếp?" tự mở | Không tự mở. `Suggestions.tsx:16` giữ `open` trong state; tab Nhật ký được giữ nguyên khi chuyển tab (`Shell.tsx:128`), nên panel Lan mở ở bước 8 vẫn mở. | Không phải lỗi. Có thể đóng panel khi thêm từ tab khác (p02-9). |
| u02-5: "Món khác A/B" | Là dữ liệu máy chủ giả (`e2e/mock-server.mjs:10`). | Do môi trường test. |

## Danh sách (sắp theo giá trị)

| ID | Ưu tiên | Công sức | Tóm tắt |
| --- | --- | --- | --- |
| p02-1 | P1 | M | Ghi nhanh món/đồ uống quen 1 chạm, thành bữa riêng (bữa phụ) |
| p02-2 | P1 | M | Form mục tiêu không nhảy; bỏ mặc định vận động "3–5 buổi" |
| p02-3 | P1 | M | Nhận xét nhãn phải khớp số liệu (lưới chặn bằng số, không chỉ tin AI) |
| p02-4 | P1 | L | Thiết lập mục tiêu lần đầu: một khung riêng, mở từ Nhật ký |
| p02-5 | P1 | S | Nhắc kết nối đúng chữ ("mã truy cập") và dẫn tới đúng ô |
| p02-6 | P2 | S | Xoá: làm Hoàn tác dễ thấy, nút xoá rõ, sửa chữ sai |
| p02-7 | P2 | S | Gọn màn Thêm/Sửa món; mặc định "có trong ảnh" tắt |
| p02-8 | P2 | M | "Ghi lại bữa này hôm nay" (cơm hộp, bữa lặp lại) |
| p02-9 | P2 | S | Quét nhãn: khung nhập không che nội dung; quyền camera mã vạch |
| p02-10 | P3 | S | Dọn trang chủ: thẻ độ đúng, chữ "1 vạch/1 ô", biểu đồ 1 điểm, gợi ý không vượt |

---

## p02-1 – Ghi nhanh món/đồ uống quen 1 chạm

- **Vấn đề liên quan**: u02-4 (và mong muốn số 1 của Lan).
- **Vấn đề**: trà sữa = khoảng 7 chạm + gõ chữ, mỗi ngày lại gõ lại (báo cáo bước 6, ảnh `200636-d3.png`, `200652-d5.png`). Không có đường vòng nào: `Thêm món` chỉ có trong chi tiết một bữa (`MealScreen.tsx:100`), nên trà sữa bị **nhét vào bữa trưa 20:05**. Chế độ tự thêm bữa không ảnh (`useCaptureJob.addManually`, `useCaptureJob.ts:103`) chỉ có sau khi ảnh bị báo "không thấy món".
- **Nguyên nhân gốc**:
  1. Không có hàm nào trả "món gần đây". `favourites()` (`domain/meals/suggest.ts:50`) đòi ăn từ 2 lần trở lên, chỉ cấp cho gợi ý "Ăn gì tiếp?", ẩn khi còn dưới 100 kcal.
  2. Mọi đường tạo bữa (`createMeal`, `meals.ts:9`) đều từ ảnh hoặc từ gợi ý; không có đường "ghi một món đã biết".
- **Thay đổi đề xuất**:
  1. Domain mới `recentDishes(meals, now, max = 8): Dish[]` trong `src/domain/meals/recent.ts`: duyệt bữa mới nhất trước, bỏ món `removed`, `stale`, `kcal <= 0`; gộp theo `normName(name)`; xếp theo (số lần ăn trong 30 ngày giảm dần, lần gần nhất giảm dần); trả bản của lần ăn gần nhất. Không có ngưỡng "≥2 lần" (một lần là đủ để lên danh sách).
  2. Hàm `mealFromDish(dish, at)` trong `meals.ts`: tạo `Meal` không ảnh với đúng một `Dish` sao chép (id mới; **bỏ** `aiName`, `missedByApp`, `alternatives`, `unsure`, `stale`, `removed`; giữ `name, method, grams, kcal, protein, carbs, fat, ingredients, manual, baseGrams`). Bỏ `aiName` để món này **không** tính vào độ đúng của app (`dishOutcome`, `learning.ts:39`).
  3. Giao diện: hàng chip cuộn ngang "Món hay ăn" ở **tab Chụp món**, dưới nút chụp (khi không có job), và cùng hàng đó ở đầu tab Nhật ký dưới nút "Ăn gì tiếp?". Mỗi chip: tên + kcal, ví dụ `Trà sữa · 400 kcal`. Chạm = tạo bữa mới lúc bây giờ, haptic thành công, toast "Đã ghi Trà sữa (400 kcal)" kèm "Hoàn tác" (dùng lại cơ chế `ToastData`, thêm `kind: 'added'`). Không mở màn nào ra.
  4. Trong `DishEditor` chế độ **thêm món** (`DishEditor.tsx`, `!dish`): hàng chip "Gần đây" dưới ô Tên; chạm chip thì điền tên, gram, và số dinh dưỡng (đặt vào `typed` để không phải hỏi lại Claude). Giữ cho ai muốn thêm vào bữa đang mở.
  5. Chữ (vi / en):
     - `quick.title`: "Món hay ăn" / "Your usual"
     - `quick.add(name, kcal)`: "Đã ghi {name} ({kcal} kcal)" / "Added {name} ({kcal} kcal)"
     - `quick.empty` (khi chưa có món nào): ẩn cả hàng, không hiện chữ.
     - `editor.recent`: "Gần đây" / "Recent"
  6. Bữa phụ: **không thêm trường loại bữa**. Bữa tạo từ chip có giờ riêng nên xuất hiện thành dòng riêng trong `DiaryList` (đã sắp theo giờ, hiện `mealMeta` có giờ). Giải quyết "gộp vào bữa trưa" mà không đổi định dạng dữ liệu.
- **Phương án khác**:
  - Ô gõ một dòng "tra sua 400ml" trên tab Chụp món: cần phân tích tay hoặc gọi Claude (tốn tiền, chậm, sai đơn vị); không giúp lần lặp lại. Để P3 nếu còn nhu cầu.
  - Thêm trường `slot: 'breakfast'|'snack'…` vào `Meal`: đụng định dạng lưu và sao lưu (`PERSISTENCE.md`), không cần để giải quyết vấn đề này. Không chọn.
  - Gộp tính năng vào gợi ý "Ăn gì tiếp?": gợi ý thay đổi theo số calo còn lại và ẩn khi hết calo; người uống trà sữa cần nút luôn có. Không chọn.
- **File sẽ sửa**: `src/domain/meals/recent.ts` (mới), `src/domain/meals/meals.ts`, `src/features/capture/CaptureScreen.tsx`, `src/features/diary/TodayScreen.tsx`, `src/features/diary/DishEditor.tsx`, `src/features/diary/QuickLog.tsx` (mới, tách dùng chung), `src/app/Toast.tsx`, `src/app/Shell.tsx`, `src/i18n/vi.ts`, `en.ts`. Cập nhật `docs/FEATURES.md`.
- **Công sức**: M.
- **Rủi ro / chỗ dễ hỏng**: không đổi định dạng lưu (chỉ tạo `Meal`/`Dish` hợp lệ như hiện nay), không đụng sao lưu, native, quyền. Dễ hỏng: (a) sao chép `manual` phải giữ để số tự gõ không bị tính lại; (b) kcal lấy theo khẩu phần của lần gần nhất, ai uống size khác phải sửa (sửa bằng `× 0,5` như thường); (c) danh sách phải bỏ món do gợi ý "Ăn món này" tạo ra có `grams` đặt sẵn (vẫn ổn, là món quen); (d) giữ `useToastTimeout` khi toast đổi `kind`.
- **Cách kiểm**: test đơn vị mới `test/recent.test.mjs`: bỏ món xoá/stale/0 kcal, gộp trùng tên không phân biệt hoa thường dấu (dùng `normName`), thứ tự theo tần suất và độ mới, giới hạn `max`, `mealFromDish` không mang `aiName`/`missedByApp` (kiểm `accuracy()` không đổi sau khi ghi nhanh). Flow Maestro mới `e2e/flows/meal/quick-log.yaml` (chụp một bữa, thêm "tra sua", về Nhật ký, chạm chip, thấy bữa mới và "Hoàn tác"). Không sửa flow cũ vì không đổi chữ có sẵn.
- **Ưu tiên**: P1. **Cần phòng IT quyết**: không (không thêm thư viện, native, server, định dạng).

## p02-2 – Form mục tiêu không nhảy; bỏ mặc định vận động

- **Vấn đề liên quan**: u02-1 (và phần "mức vận động" của u02-2).
- **Vấn đề**: bấm ô Tuổi thì trang cuộn, lần chạm tiếp theo trúng nhầm: tuổi thành "3462", cân nặng trống (ảnh `200411-a5.png`: ô Tuổi dính sát mép trên, nhãn bị cắt). Mất 3–4 phút thay vì 8 thao tác.
- **Nguyên nhân gốc** (không thể tái hiện trên máy trong bước này; đây là suy luận từ mã, cần QE xác nhận): có **ba cơ chế cùng dời bố cục khi bàn phím mở/đóng**:
  1. `useKeyboardScroll.ts:12-24`: khi `keyboardDidShow`, sau 100 ms cuộn **có hoạt hình** để đưa ô đang gõ lên sát mép trên (`topGap = 24`), dù ô đang nằm sẵn ở chỗ nhìn thấy được. Người dùng chạm tiếp lúc trang còn đang cuộn nên rơi vào ô khác.
  2. `SettingsScreen.tsx:19` thêm `paddingBottom: 32 + keyboardHeight` rồi bỏ khi `keyboardDidHide`: chiều cao nội dung đổi hai lần mỗi lần bàn phím bật/tắt.
  3. Cùng lúc `Shell.tsx:96` bọc toàn app trong `KeyboardAvoidingView behavior="padding"` (Android) và manifest có `windowSoftInputMode="adjustResize"` (`AndroidManifest.xml:31`): vùng nhìn thấy bị co hai lần (KAV + adjustResize + edge-to-edge) nên cách tính vị trí trong (1) và (2) lệch. Ghi chú trong `Shell.tsx:95` nói Android "không tự đẩy"; cần QE xác nhận trên thiết bị với `edgeToEdgeEnabled=true`.
  4. Dòng chip vận động xuống 3 dòng (ảnh a5: chip 3–5 và 6–7 nằm dòng riêng) nên chiều cao form dao động theo cỡ chữ.
- **Mặc định vận động**: `GoalCard.tsx:22` chọn sẵn 1,55 ("Tập 3–5 buổi/tuần"). Với Lan (nữ, 34 tuổi, 158 cm, 62 kg, giảm mỡ), 1,55 cho khoảng 1.580 kcal, còn "Tập 1–3 buổi" (1,375, đúng với kết quả 1.400 của chị) cho 1.400. Mặc định này **âm thầm nâng mục tiêu ~180 kcal/ngày** cho người ít vận động, ngược mục đích giảm cân. (Tính bằng `suggestTargets`, `targets.ts:9-28`.)
- **Thay đổi đề xuất**:
  1. Bỏ cuộn tự động lên mép trên. Chỉ cuộn khi ô đang gõ **bị bàn phím che** (đo `measureInWindow` so với `Dimensions.height - keyboardHeight`), cuộn không hoạt hình (`animated: false`) và chỉ đủ để ô hiện lên. Bỏ `paddingBottom` đổi theo `keyboardHeight`; thay bằng đệm cố định cuối trang đủ lớn (vd. 320) để cuộn tới nút cuối.
  2. Chỉ để **một** cơ chế đẩy nội dung trên Android: giữ `adjustResize` (đã khai báo) và đặt `enabled={false}` cho KAV của `Shell` khi đang ở tab Cài đặt, hoặc ngược lại. QE chọn bằng thử trên máy (xem "Câu hỏi cho phòng IT").
  3. Bố cục cố định: chip vận động thành lưới 2×2 chiều cao bằng nhau (nhãn ngắn hai dòng), nên form không đổi chiều cao khi cỡ chữ đổi.
  4. `returnKeyType="next"` và `onSubmitEditing` chuyển ô Tuổi → Chiều cao → Cân nặng (dùng `inputRef` sẵn có của `Field`); ô cuối `done`. Nhập tuần tự không cần chạm.
  5. Vận động **không chọn sẵn** khi `profile` chưa có: nút "Tính mục tiêu" khoá đến khi đủ tuổi, cao, cân **và** vận động. Chữ gợi ý dưới nhóm chip: "Chọn mức gần đúng nhất. Không chắc thì chọn mức thấp hơn." / "Pick the closest. Not sure? Pick the lower one."
  6. Ghi chú: chạm chip "Mục tiêu" (`GoalCard.tsx:47`) tính lại và **ghi đè** calo/protein đã gõ tay ngay lập tức. Thêm dòng nhỏ dưới nhóm chip: "Đổi mục tiêu sẽ tính lại calo và protein." / "Changing goal recalculates calories and protein." (Không đổi hành vi.)
- **Phương án khác**: thay `ScrollView` bằng thư viện `react-native-keyboard-controller` (đã giải quyết loại lỗi này nhưng thêm thư viện + native, cần phòng IT); chuyển form sang Modal riêng như `DishEditor` (đã chạy ổn với KAV riêng) — được chọn gộp trong p02-4. Với p02-2 vẫn sửa vì tab Cài đặt còn dùng cho người cần chỉnh sau.
- **File sẽ sửa**: `src/ui/hooks/useKeyboardScroll.ts`, `src/features/settings/SettingsScreen.tsx`, `src/features/settings/GoalCard.tsx`, `src/features/settings/styles.ts`, `src/app/Shell.tsx` (KAV), `src/i18n/vi.ts`, `en.ts`. Tuỳ chọn `android/.../AndroidManifest.xml`.
- **Công sức**: M (phần lớn là thử trên máy thật/emulator nhiều kích cỡ).
- **Rủi ro / chỗ dễ hỏng**: `useKeyboardScroll` còn được màn khác dùng? (`grep` trước khi đổi). Sửa KAV có thể làm hỏng Lịch tập (`TrainScreen`) và Quét nhãn. Đổi mặc định vận động chỉ ảnh hưởng người **chưa có** `profile`; không đổi dữ liệu đã lưu (`Profile.activity` vẫn là số).
- **Cách kiểm**: test đơn vị: hàm thuần `visibleScrollTarget(inputBottom, windowHeight, keyboardHeight)` (đưa ra `domain`/`ui` thuần, test `.mjs`), và `canCalculate(profile, activityChosen)`. Cập nhật `e2e/flows/shell/settings-profile.yaml` (phải chạm một chip vận động trước "Tính mục tiêu" nếu chưa chọn) và `settings-keyboard.yaml`. Thêm flow `settings-goal-sequence.yaml`: chạm Tuổi, gõ 34, `next`, gõ 158, `next`, gõ 62, kiểm ba ô đúng giá trị. QE xem lại ảnh trước/sau ở cỡ chữ 1,5 (`font_scale`).
- **Ưu tiên**: P1. **Cần phòng IT quyết**: không bắt buộc (chỉ cần quyết nếu chọn thêm thư viện).

## p02-3 – Nhận xét nhãn phải khớp số liệu

- **Vấn đề liên quan**: u02-8.
- **Vấn đề**: Coca-Cola (44 kcal, đường 10,9 g, protein 0 g) bị chấm "Tốt – Dùng thường xuyên được. Nhiều protein, ít đường. 10 g protein mỗi 100 g" (ảnh `200956-j4.png`). Nhận xét mâu thuẫn với bảng số ngay bên dưới.
- **Phân loại**: ở bản test **do môi trường**: số liệu và tên lấy thật từ Open Food Facts, còn rating/summary/reasons là câu cố định của máy chủ giả (`e2e/mock-server.mjs:19-21`, "Sữa chua thử", `good`, "10 g protein mỗi 100 g"). Bản thật gọi Claude nên nhiều khả năng ra "Nên hạn chế".
- **Có cơ chế bảo đảm khớp không?** **Không.** Kiểm trong mã:
  - `nutritionAi.ts:36-40` (`analyzeProduct`): chỉ ghi đè `per100` bằng số OFF; `rating`, `summary`, `reasons`, `flags` lấy nguyên từ Claude.
  - `prompts.ts:46-58`: chỉ "dặn" Claude chấm theo mục tiêu; không có luật số.
  - `parseLabel` (`parse.ts:6-30`): chỉ kiểm kiểu; `rating` bất kỳ ngoài `good`/`limit` thành `ok`.
  - `LabelResultView.tsx:42` ghép câu kết luận **do app in sẵn** ("Dùng thường xuyên được.") với `summary` của Claude, nên một lần chấm sai thì app tự khẳng định nó.
  - Server (`server/src/handler.ts`) chuyển tiếp, không kiểm nội dung.
  Đây vẫn là **rủi ro thật** của bản thật: mô hình có thể chấm sai, trích dẫn số không có ("10 g protein"), hoặc không nhất quán giữa hai lần quét cùng sản phẩm, và người giảm cân tin câu "Tốt" của app.
- **Nguyên nhân gốc**: rating là đầu ra tự do của LLM, không có kiểm tra bằng số trên `per100` (là dữ liệu duy nhất đáng tin).
- **Thay đổi đề xuất**: một lưới chặn thuần số trong domain, áp **sau** khi parse, cho cả đường mã vạch và đường ảnh nhãn.
  1. Hàm mới `guardLabel(label: LabelResult, goal: Goal): LabelResult` trong `src/domain/label/guard.ts` (thuần, có test). Quy tắc đề xuất (ngưỡng cần chuyên gia dinh dưỡng duyệt, xem câu hỏi IT), chỉ xét khi số khác -1:
     - Không cho `good` nếu: `sugar >= 10`, hoặc `satFat >= 5`, hoặc `sodiumMg >= 600` (mỗi 100 g/ml).
     - Với mục tiêu `cut` hoặc `lean`: ép `limit` nếu `sugar >= 8` và `protein < 2` (nước ngọt, kẹo), hoặc `kcal >= 450` và `protein < 8`.
     - Ép xuống `ok` khi `sugar >= 5` và `protein < 2` với mọi mục tiêu.
     - Chỉ **hạ** rating, không bao giờ nâng.
  2. Khi lưới chặn đã hạ rating: bỏ `summary` của AI (rất có thể trái số), thay bằng câu dựng từ số, và thêm vào `flags` các nhãn cứng "Đường 10,9 g/100 ml" / "Sugar 10.9 g/100 ml". `reasons` của AI chỉ giữ ý không chứa chữ số khớp sai: đơn giản nhất là **xoá `reasons`** và hiện các dòng dựng từ số (cùng nguồn với bảng).
     - vi: `label.guardSugar(n)` → "Nhiều đường ({n} g trên 100 g)." ; `label.guardSat(n)` → "Nhiều chất béo bão hòa ({n} g trên 100 g)."; `label.guardSalt(n)` → "Nhiều natri ({n} mg trên 100 g)."; `label.guardEmpty` → "Ít protein so với calo."
     - en: "High sugar ({n} g per 100 g)."; "High saturated fat ({n} g per 100 g)."; "High sodium ({n} mg per 100 g)."; "Low protein for the calories."
  3. Với mã vạch, **kiểm tra cùng một chiều** cho `reasons` còn lại: nếu một dòng nhắc "protein" kèm số khác `per100.protein` thì loại dòng đó (hàm `reasonsConsistent`). Nếu thấy phức tạp, bỏ bước này và chỉ làm 1–2.
  4. Dòng nhỏ dưới kết quả khi đã chỉnh: "Đã chỉnh theo số trên nhãn." / "Adjusted using the numbers on the label."
  5. Gọi `guardLabel` ở `nutritionAi.analyzeProduct` và `analyzeLabel` (infra gọi domain, hợp luật phụ thuộc) hoặc `useLabelAnalysis` (feature). Chọn infra để mọi đường dùng chung.
  6. Mock server: sửa để rating phụ thuộc số (vd. `good` chỉ khi sugar thấp) hoặc thêm mã `coke` trả `good` sai có chủ đích, làm test e2e kiểm lưới chặn. Việc bên QE.
- **Phương án khác**: (a) chỉ chỉnh prompt ("không chấm tốt nếu đường > 10 g"): LLM vẫn có thể bỏ qua và không kiểm được; (b) tính rating hoàn toàn bằng luật, bỏ AI: mất khả năng xét thành phần, phụ gia với nhãn chụp ảnh; không chọn; (c) dùng Nutri-Score có sẵn của OFF (`nutriscore_grade`): chính xác hơn với mã vạch nhưng thiếu cho nhiều sản phẩm và không theo mục tiêu người dùng; có thể bổ sung làm tín hiệu thứ hai, cần thêm trường vào `fields` của `openFoodFacts.ts:14`.
- **File sẽ sửa**: `src/domain/label/guard.ts` (mới), `src/infra/ai/nutritionAi.ts`, `src/features/label/LabelResultView.tsx` (dòng "Đã chỉnh"), `src/i18n/vi.ts`, `en.ts`, `e2e/mock-server.mjs`.
- **Công sức**: M.
- **Rủi ro**: không đổi định dạng lưu (`LabelResult` không được lưu; `mealFromLabel` chỉ dùng số). Dễ hỏng: ngưỡng sai gây chấm quá khắt (sữa chua có đường, sữa) hoặc gây hiểu nhầm y tế; nhãn đơn vị `-1` phải bỏ qua; nhãn tính theo khẩu phần đã được quy 100 g trong prompt nhưng có thể sai, nên lưới chặn không thay được việc người dùng đối chiếu nhãn.
- **Cách kiểm**: thêm vào `test/label.test.mjs`: Coca (44, protein 0, sugar 10,9) với `lean`/`cut`/`maintain` thành `limit`/`limit`/`ok`; sữa chua mô phỏng (90, protein 10, sugar 4) giữ `good`; số -1 không kích hoạt; không bao giờ nâng; `summary` bị thay khi hạ. Flow `e2e/flows/label/barcode-typed.yaml` hiện kỳ vọng kết quả từ AI giả: cập nhật theo mock mới (câu "Nên hạn chế." cho mã Coca).
- **Ưu tiên**: P1 (chặn phát hành công khai; tăng lên P0 nếu bản thật dùng cho người ngoài). **Cần phòng IT quyết**: có (ngưỡng dinh dưỡng, có đưa trường `nutriscore_grade` vào hay không, chính sách nội dung sức khỏe cho store).

## p02-4 – Thiết lập mục tiêu lần đầu, mở từ Nhật ký

- **Vấn đề liên quan**: u02-2.
- **Vấn đề**: lần đầu mở app mục tiêu là 2.200 kcal "Lean body" của nam, không được hỏi gì. Form nằm sau Ngôn ngữ, Giao diện, Máy chủ, Mã truy cập (`SettingsScreen.tsx:20-24`), phải cuộn 2–3 màn hình (ảnh `200347-a3.png`, `200504-b1.png`). Chip "Mục tiêu: Giảm mỡ" ở trang chủ (`TodayScreen.tsx:61`) chỉ chuyển sang tab Cài đặt ở đầu trang, không tới form.
- **Nguyên nhân gốc**: `DEFAULT_SETTINGS` (`settings.ts:26`) là số giả định; không có lối vào chuyên cho mục tiêu; `onSettings` luôn đưa tới đầu tab (`Shell.tsx:135`).
- **Thay đổi đề xuất**:
  1. Tách phần nhập hồ sơ thành `GoalForm` (dùng lại logic `GoalCard`), mở trong **Modal toàn màn hình** `GoalSetupSheet` có `KeyboardAvoidingView` riêng như `DishEditor.tsx` (mô hình đã chạy ổn, có e2e `add-dish-keyboard.yaml`). Nhờ vậy cũng tránh lỗi nhảy của p02-2.
  2. Bốn câu, một màn hình, thứ tự: Mục tiêu (4 chip) → Giới tính (2 chip) → Tuổi / Cao / Nặng (3 ô, `next`) → Vận động (lưới 2×2, không chọn sẵn). Nút "Tính mục tiêu" ở thanh dưới, cố định như nút Lưu của `DishEditor`.
  3. Sau khi tính: hiện kết quả trong chính Modal: "Mục tiêu của bạn: 1.400 kcal, 124 g protein" + dòng "Công thức chỉ để bắt đầu, theo dõi cân vài tuần rồi chỉnh." + nút "Bắt đầu" (đóng) và "Tự chỉnh số" (mở ô sửa, dùng `manualTargetsPatch`).
  4. Lối vào: (a) dải mỏng ở đầu Nhật ký khi **chưa có `profile` và `kcalTarget == 2200 && proteinTarget == 130`** (còn mặc định): "Đặt mục tiêu theo số đo của bạn (30 giây)" + nút "Đặt mục tiêu". Không cần trường "đã bỏ qua": biến mất khi có hồ sơ hoặc số khác mặc định. (b) Chip "Mục tiêu: …" ở Nhật ký mở thẳng Modal này thay vì đổi tab. (c) Tab Cài đặt: thẻ "Mục tiêu" chỉ hiện số hiện tại và nút "Đổi mục tiêu" mở cùng Modal.
  5. Chữ (vi / en):
     - `goalSetup.banner`: "Đặt mục tiêu theo số đo của bạn (30 giây)" / "Set a target from your measurements (30 seconds)"
     - `goalSetup.start`: "Đặt mục tiêu" / "Set target"
     - `goalSetup.title`: "Mục tiêu của bạn" / "Your target"
     - `goalSetup.result(k, p)`: "Mục tiêu của bạn: {k} kcal, {p} g protein" / "Your target: {k} kcal, {p} g protein"
     - `goalSetup.go`: "Bắt đầu" / "Start"; `goalSetup.edit`: "Tự chỉnh số" / "Edit numbers"
- **Phương án khác**: màn chào nhiều bước bắt buộc trước khi dùng (chặn người chỉ muốn chụp thử, tăng bỏ dở); thêm cờ `onboarded` vào `Settings` (cần `parseSettings`, sao lưu, đổi định dạng, không cần nếu dùng điều kiện "còn mặc định"). Không chọn.
- **File sẽ sửa**: `src/features/settings/GoalForm.tsx` (mới), `GoalSetupSheet.tsx` (mới), `GoalCard.tsx`, `SettingsScreen.tsx`, `src/features/diary/TodayScreen.tsx` (dải + chip), `src/app/Shell.tsx` (state mở Modal), `src/i18n/vi.ts`, `en.ts`. Cập nhật `docs/FEATURES.md`.
- **Công sức**: L.
- **Rủi ro / chỗ dễ hỏng**: không đổi định dạng lưu (`profile`, `kcalTarget`, `proteinTarget` đã có). Người dùng đã tự nhập 2.200/130 trùng mặc định sẽ vẫn thấy dải (chấp nhận được; có thể thêm nút "Ẩn" lưu tạm trong bộ nhớ phiên). Phải đảm bảo `key` của `SettingsScreen` (`Shell.tsx:176`) vẫn nạp lại sau đổi mục tiêu. Modal trên iOS/Android: `onRequestClose`, bàn phím, thanh bar an toàn.
- **Cách kiểm**: test đơn vị cho hàm thuần `needsGoalSetup(settings)` (điều kiện dải) trong `domain/settings/targets.ts`; kết quả tính vẫn do `suggestTargets` đã có test. Flow Maestro: sửa `e2e/flows/shell/settings-profile.yaml` (đường vào mới), thêm `shell/goal-setup.yaml`. Mọi `setup.yaml` dùng "Nhập key" (xem p02-5) cần chữ mới.
- **Ưu tiên**: P1. **Cần phòng IT quyết**: không (cân nhắc nếu muốn thêm cờ `onboarded` thì là đổi định dạng).

## p02-5 – Nhắc kết nối đúng chữ và dẫn đúng ô

- **Vấn đề liên quan**: u02-3.
- **Vấn đề**: "Chưa có Claude API key nên chưa chụp được." + nút "Nhập key" (`vi.ts:22-23`); Lan không biết API key là gì, và nút chỉ đổi sang tab Cài đặt ở **đầu trang** (`Notices.tsx:12-13`, `Shell.tsx:139`), thẻ Mã truy cập nằm sâu.
- **Nguyên nhân gốc**:
  1. Chữ cố định "API key" cho cả hai chế độ. Bản thật có `SERVER_URL` (`config.ts:6`): chỉ cần **mã truy cập**, `ConnectionCard.tsx:16` ẩn ô địa chỉ và không nhận API key, nhưng thông báo vẫn nói API key. Đây là lỗi chữ thật của bản phát hành, không chỉ của bản test.
  2. `SettingsScreen` luôn xếp Giao diện (`AppearanceCard`) trước Kết nối (`SettingsScreen.tsx:22-23`).
  3. Ô Mã truy cập chỉ hiện khi đã có địa chỉ (`ConnectionCard.tsx:29`): với bản debug tự gõ địa chỉ, người dùng lưu địa chỉ xong tưởng đã xong. Với bản thật (có `SERVER_URL`) thẻ mã hiện ngay.
- **Thay đổi đề xuất**:
  1. `Notices` nhận `mode: 'code' | 'key'` (`credentials.builtInServer` hoặc đã có `server_url` ⇒ `code`). Chữ:
     - Chế độ mã: vi "Cần mã truy cập để chụp ảnh. Xin mã từ người quản lý." / en "You need an access code to snap photos. Ask whoever manages the app." Nút: vi "Nhập mã truy cập" / en "Enter access code".
     - Chế độ khoá riêng: vi "Chưa có API key của Claude nên chưa chụp được." / en giữ như cũ. Nút: "Nhập API key" / "Add API key".
  2. Khi chưa kết nối, `SettingsScreen` đặt `ConnectionCard` **lên đầu** (trước `TargetsSummary`) và dải đầu trang không nhảy. Đã kết nối thì thứ tự cũ.
  3. Trong thẻ Máy chủ (chế độ tự gõ), sau khi lưu địa chỉ hiện dòng nhấn: "Bước tiếp: nhập mã truy cập bên dưới." / "Next: enter the access code below." (`settings.serverNext`).
  4. Ô mã truy cập: `Field` có nút "Dán" (đọc clipboard cần `@react-native-clipboard/clipboard` — **không thêm**; Android đã có nút dán trong menu giữ chạm). Bỏ qua.
- **Phương án khác**: tự cuộn tới thẻ bằng `scrollTo` theo tham số điều hướng (`go('settings', { focus: 'connection' })`): thêm trạng thái điều hướng, đo vị trí thẻ, dễ lệch khi font to. Đặt thẻ lên đầu đơn giản và chắc hơn.
- **File sẽ sửa**: `src/app/Notices.tsx`, `src/app/Shell.tsx` (truyền `mode`, `connected`), `src/features/settings/SettingsScreen.tsx`, `ConnectionCard.tsx`, `src/i18n/vi.ts`, `en.ts`.
- **Công sức**: S.
- **Rủi ro**: không đụng dữ liệu, native, quyền. Dễ hỏng: **mọi flow Maestro dùng chữ cũ**. `e2e/flows/meal/setup.yaml:12` dùng `tapOn: "Nhập key"`, tương tự `label/setup.yaml`, `shell/setup.yaml`, `training/setup.yaml`; phải đổi sang chữ mới (debug tự gõ địa chỉ ⇒ chế độ `code` nếu đã có địa chỉ, còn **chưa có địa chỉ lần đầu** vẫn là chế độ khoá riêng, nên nút lần đầu của bản debug vẫn là "Nhập API key").
- **Cách kiểm**: test đơn vị hàm thuần `connectionMode(builtInServer, serverUrl)`; cập nhật bốn `setup.yaml`; `docs/FEATURES.md` dòng "Chưa có khóa/mã".
- **Ưu tiên**: P1 (người dùng thật chặn ngay ở bước đầu). **Cần phòng IT quyết**: không.

## p02-6 – Xoá: dễ thấy Hoàn tác, nút rõ, chữ đúng

- **Vấn đề liên quan**: u02-6, một phần u02-5.
- **Vấn đề**: Lan sợ bấm nhầm. Thực tế đã có hoàn tác (xem phần 0), nhưng: (a) toast chỉ 6 giây, nằm dưới (`Toast.tsx` `bottom: 88`) trong khi sau khi xoá app đưa người dùng về Nhật ký đang cuộn ở chỗ khác; (b) nút "Xóa bữa này" chỉ là chữ gạch chân nhỏ, cuối trang (`MealScreen.tsx:80`, `kind="link"`); (c) "Xóa món này" ở tận cuối màn Sửa; (d) dòng "Đã xóa: tra sua (app đoán sai)" gán lỗi cho app dù là món Lan tự thêm (`vi.ts:63` + `RemovedDishes.tsx:15` chỉ dựa vào `removed === 'wrong'`).
- **Nguyên nhân gốc**: `ToastData` một loại, thời gian cố định (`Toast.tsx:17-23`); nhãn xoá không phân biệt món có `aiName` hay không (đã phân biệt ở nút, `DishEditor.tsx:163`, nhưng không ở `RemovedDishes`).
- **Thay đổi đề xuất**:
  1. **Không thêm hộp xác nhận** (làm chậm người bận; hoàn tác an toàn hơn và đã có).
  2. Toast "Đã xóa bữa / Hoàn tác" kéo dài 10 giây và không biến mất khi người dùng cuộn; còn 6 giây cho loại "Tìm thấy N món".
  3. `Xóa bữa này` thành nút viền đỏ (`kind="danger"`, có icon thùng rác) ở cuối danh sách món, cùng kiểu với nút xoá trong `DishEditor`.
  4. Trong `DishEditor` chế độ sửa: thêm `IconButton` thùng rác ở thanh tiêu đề cạnh "Hủy" (gọi cùng hành vi xoá) thay vì chỉ ở cuối trang. Nút cuối trang giữ nguyên.
  5. Xoá món bằng nút trong editor cũng hiện toast "Đã xóa món / Hoàn tác" (hoàn tác = bỏ `removed`), ngoài dòng "Khôi phục" có sẵn.
  6. Sửa chữ `meal.removed`: món tự thêm (`aiName === undefined`) → "Đã xóa: {name}" không có ngoặc. Món app nhận sai → "(app đoán sai)", món bỏ → "(không ăn)".
     - vi: `meal.removedPlain(name)`: "Đã xóa: {name}"; en: "Removed: {name}"
     - vi: `app.dishDeleted`: "Đã xóa món" / en: "Dish removed"
- **Phương án khác**: hộp thoại "Xóa bữa này?" (Có/Không): thêm 1 chạm cho mọi lần xoá, mà hoàn tác đã giải quyết. Không chọn. Vuốt để xoá trên danh sách: dễ xoá nhầm hơn.
- **File sẽ sửa**: `src/app/Toast.tsx`, `src/app/Shell.tsx`, `src/features/diary/MealScreen.tsx`, `DishEditor.tsx`, `RemovedDishes.tsx`, `src/i18n/vi.ts`, `en.ts`.
- **Công sức**: S.
- **Rủi ro**: không đổi dữ liệu. Dễ hỏng: `useToastTimeout` phụ thuộc `[toast]` — toast đổi `kind` mà cùng tham chiếu thì không reset giờ; luôn tạo object mới.
- **Cách kiểm**: test đơn vị nhỏ cho hàm chữ `removedLabel` nếu tách khỏi `.tsx` (tách vào `dishEdit.ts`). Flow: giữ `capture-edit-delete.yaml:62-67` (chữ "Xóa bữa này", "Hoàn tác" không đổi), thêm xoá món rồi "Hoàn tác" ở `meal/delete-dish-undo.yaml`.
- **Ưu tiên**: P2. **Cần phòng IT quyết**: không.

## p02-7 – Gọn màn Thêm/Sửa món; "có trong ảnh" mặc định tắt

- **Vấn đề liên quan**: u02-5, u02-7 (một phần nguyên nhân).
- **Vấn đề**: "Cách nấu" hiện 10 nút cho cả trà sữa (ảnh `200555-c6.png`, `200812-h2.png`). Màn dài, phải cuộn mới thấy xoá. Và: khi thêm trà sữa vào bữa có ảnh, công tắc "Món này có trong ảnh" **mặc định bật** (`DishEditor.tsx:46`, `useState(true)`), nên trà sữa bị tính là "app bỏ sót" (`missedByApp`), kéo "App đoán đúng" từ 100% xuống 66% mà Lan không hiểu vì sao (u02-7).
- **Nguyên nhân gốc**: `inPhoto` mặc định true và hiện cho mọi bữa, kể cả bữa không có ảnh; `COOKING_METHODS` luôn trải 11 chip (`DishEditor.tsx:151-155`).
- **Thay đổi đề xuất**:
  1. Công tắc `inPhoto` mặc định **tắt**, và chỉ hiện khi bữa đang mở **có ảnh** (`MealScreen` truyền prop `mealHasPhoto`). Bữa không ảnh: không hiện, ghi `missedByApp: false`.
  2. "Cách nấu" thu thành một dòng "Cách nấu: Khác ▾" bấm mới xổ chip (cùng kiểu "Tự nhập số" ở `DishEditor.tsx:157`). Thêm mới: mặc định "Khác".
  3. Chữ công tắc đổi: vi "Món này có trong ảnh nhưng app bỏ sót" / en "It was in the photo but the app missed it" (`editor.missed` hiện đang là nhãn tiêu đề; đổi nhãn, bỏ `editor.inPhoto` thừa).
  4. Chữ `editor.method`: vi "Cách nấu: {m}" / en "Cooking method: {m}".
- **Phương án khác**: ẩn hẳn "Cách nấu" cho món thêm tay: nhưng cách nấu ảnh hưởng ước lượng calo của Claude (chiên khác luộc), nên giữ.
- **File sẽ sửa**: `src/features/diary/DishEditor.tsx`, `MealScreen.tsx`, `src/domain/meals/dishEdit.ts` (nếu cần), `src/i18n/vi.ts`, `en.ts`.
- **Công sức**: S.
- **Rủi ro**: **chạm vào ngữ nghĩa số liệu độ đúng**: món thêm tay trước nay mặc định tính là bỏ sót; đổi mặc định làm độ đúng cao hơn một chút cho người không bật công tắc. Cần ghi chú trong `docs/FEATURES.md`. Không đổi định dạng lưu (`missedByApp` đã tùy chọn).
- **Cách kiểm**: test đơn vị `buildEditedDish` (đã có trong `inputValidation.test.mjs`/`meals.test.mjs`): món thêm tay mặc định không có `missedByApp: true`; `dishOutcome` trả `undefined` cho món đó; thêm test với `inPhoto` bật. Flow `meal/add-dish-keyboard.yaml` kiểm thấy công tắc/chữ mới nếu có assert; cập nhật khi đổi chữ.
- **Ưu tiên**: P2. **Cần phòng IT quyết**: có nhẹ (ngữ nghĩa chỉ số độ đúng của app; xem câu hỏi).

## p02-8 – "Ghi lại bữa này hôm nay"

- **Vấn đề liên quan**: u02-4 (mong muốn "ghi lại như hôm qua").
- **Vấn đề**: người ăn cơm hộp, ăn sáng giống nhau mỗi ngày vẫn phải chụp lại (15 giây, tốn tiền gọi AI) hoặc gõ lại.
- **Nguyên nhân gốc**: không có thao tác sao chép bữa; `Meal` chỉ sinh từ ảnh/gợi ý.
- **Thay đổi đề xuất**:
  1. Trong `MealScreen`, nút phụ "Ghi lại hôm nay" (ghost, icon plus) cạnh "Thêm món" **chỉ hiện khi bữa không thuộc hôm nay**. Chạm: `duplicateMeal(meal, Date.now())` tạo bữa mới, **giữ ảnh nhỏ** `thumb` (giúp nhận ra trong danh sách) nhưng **bỏ `aiName`/`missedByApp`/`unsure`/`stale`**, bỏ món `removed`. Toast "Đã ghi lại bữa này hôm nay / Hoàn tác" rồi mở bữa mới.
  2. Chữ: vi "Ghi lại hôm nay" / en "Log again today"; toast vi "Đã ghi lại bữa này" / en "Meal logged again".
  3. Giữ `thumb` làm tăng dung lượng lưu (mỗi ảnh nhỏ ~ vài chục KB, base64); chấp nhận, hoặc bỏ `thumb` (mặc định đề xuất: **giữ** vì số bữa lặp lại ít).
- **Phương án khác**: nút trên từng dòng danh sách ngày cũ (dễ chạm nhầm); "Sao chép cả ngày" (nâng cấp sau).
- **File sẽ sửa**: `src/domain/meals/meals.ts` (`duplicateMeal`), `src/features/diary/MealScreen.tsx`, `src/app/Shell.tsx`, `src/i18n/vi.ts`, `en.ts`.
- **Công sức**: M.
- **Rủi ro**: dung lượng lưu (`PERSISTENCE.md`: kiểm giới hạn chunk); không đổi định dạng.
- **Cách kiểm**: test đơn vị `duplicateMeal` (id mới cho bữa và từng món, mất cờ `aiName`/`missedByApp`, bỏ món `removed`, `createdAt = now`) trong `test/meals.test.mjs`. Flow mới `meal/log-again.yaml` dùng seed `clock-and-old-days.seed.sh` có sẵn bữa ngày cũ.
- **Ưu tiên**: P2. **Cần phòng IT quyết**: không.

## p02-9 – Quét nhãn: khung nhập che nội dung; quyền camera mã vạch; panel gợi ý

- **Vấn đề liên quan**: u02-9, u02-10.
- **Vấn đề**:
  1. Khung "Bạn ăn bao nhiêu?" + nút "Thêm vào nhật ký" che phần dưới nội dung: mục "Lưu ý" và một chip vàng bị thò ra sau khung (ảnh `200857-i3.png`: viền vàng lòi ra phía trên khung).
  2. Panel "Ăn gì tiếp?" đã mở sẵn ở Nhật ký (xem phần 0, không phải lỗi tự mở), nhưng sau khi thêm từ tab khác, danh sách gợi ý vẫn là bản cũ đã mở.
  3. Mã vạch: "Cần quyền camera để quét" dù camera đã cấp (ảnh `200924-j1.png`).
- **Nguyên nhân gốc**:
  1. `LabelScreen.tsx:31-76`: `AddToDiarySheet` là anh em của `ScrollView`, nhưng `contentContainerStyle.paddingBottom` chỉ 24 (`styles.page`), nên nội dung dưới cùng nằm sau khung.
  2. `Suggestions.tsx:16`: trạng thái `open` không đóng khi người dùng rời tab.
  3. `BarcodeScanner.tsx:43,51-56`: nhánh "chưa có quyền" được dùng cả khi **có quyền nhưng `useCameraDevice('back')` chưa trả thiết bị** (`hasPermission && device` sai vì `device` rỗng). Trong `photoPicker.ts:19` quyền xin bằng `PermissionsAndroid`, còn quét mã vạch dùng `useCameraPermission` của Vision Camera 5 (`status` đọc đồng bộ từ native); hai đường khác nhau. **Chưa xác minh** bằng máy: nguyên nhân là (a) `device` rỗng trên giả lập, hoặc (b) trạng thái `denied`/`restricted` khác `not-determined` nên nút gọi `Linking.openSettings()` thay vì xin quyền. Cần ghi log `status` và `device` trên giả lập và máy thật.
- **Thay đổi đề xuất**:
  1. Đo chiều cao khung bằng `onLayout` rồi đặt `paddingBottom = sheetHeight + 24` cho `ScrollView` (hoặc đặt khung trong cùng cột flex, không `position`).
  2. `Suggestions`: nhận thêm prop `active` (tab Nhật ký đang hiện) và tự `setOpen(false)` khi rời tab hoặc khi có bữa mới thêm ngoài panel. Hoặc đơn giản: mở theo khoá `meals.length` (đóng khi số bữa đổi).
  3. `BarcodeScanner`: tách ba trạng thái: chưa có quyền (nút "Cho phép camera"), đã có quyền nhưng chưa có thiết bị (chữ "Đang mở camera…" / "Opening camera…", sau 3 giây "Không tìm thấy camera. Gõ số bên dưới." / "No camera found. Type the number below."), có thiết bị (quét). Với nút "Cho phép camera": nếu `canRequestPermission` là false và chưa có quyền thì chữ nút đổi "Mở cài đặt" / "Open settings".
  4. Sau khi thêm nhãn vào nhật ký, hiện toast "Đã thêm vào nhật ký" với nút "Xem" (đang chuyển thẳng sang Nhật ký, `Shell.tsx:122-125`); tuỳ chọn.
- **Phương án khác**: đẩy `AddToDiarySheet` vào trong cuộn làm phần cuối nội dung: mất lợi thế nút luôn hiện.
- **File sẽ sửa**: `src/features/label/LabelScreen.tsx`, `AddToDiarySheet.tsx`, `BarcodeScanner.tsx`, `src/features/diary/Suggestions.tsx`, `src/features/diary/TodayScreen.tsx`, `src/i18n/vi.ts`, `en.ts`.
- **Công sức**: S.
- **Rủi ro**: quyền camera (chỉ đổi cách hiển thị, không đổi manifest). Vision Camera là native: kiểm trên máy thật cả Android và iOS.
- **Cách kiểm**: logic chọn trạng thái quyền đưa ra hàm thuần `cameraGate(status, hasDevice, waited)` có test `.mjs`. Flow `label/barcode-typed.yaml` giữ nguyên chữ "Hoặc gõ số dưới mã vạch" (không đổi).
- **Ưu tiên**: P2. **Cần phòng IT quyết**: không.

## p02-10 – Dọn trang chủ và gợi ý (chữ khó hiểu, thẻ độ đúng, biểu đồ cân)

- **Vấn đề liên quan**: u02-7, u02-11, u02-12, u02-13.
- **Vấn đề và nguyên nhân gốc**:
  - u02-13: "1 vạch = 18 kcal" (`dial.perTick`, `vi.ts:56`) và "1 ô = 5 g" (`today_.perCell`, `vi.ts:42`) là chú thích kỹ thuật in ở trang chủ (ảnh `200510-b2.png`).
  - u02-7: thẻ "App đoán đúng X%" (`AccuracyCard.tsx`) là chỉ số của đội phát triển (mục tiêu 96%) hiện trên trang chủ người dùng. `dishOutcome` (`learning.ts:39-43`) chỉ so **tên** với `aiName`, không tính sửa khẩu phần, nên Lan giảm cơm 200 g xuống 100 g mà vẫn "100%": đúng theo định nghĩa nhưng người dùng không biết định nghĩa. Số 66% là do món tự thêm (xem p02-7).
  - u02-11: biểu đồ cân cần ≥ 2 ngày (`WeightChart.tsx:11`, chữ `body.chartEmpty`) và ghi đè cùng ngày (`body.ts` `record`, đúng như đã ghi trong `FEATURES.md`).
  - u02-12: gợi ý có dung sai +50 kcal (`suggest.ts:86`) nên có thể vượt phần còn lại; các món `meal` (phở 600 g) là một khẩu phần lớn; có thể ghép whey với phở. Danh sách 3 lựa chọn × 2 dòng phải cuộn.
- **Thay đổi đề xuất**:
  1. Bỏ chữ "1 ô = 5 g" khỏi trang chủ; chữ "1 vạch = N kcal" thu thành dòng chú thích mờ nhỏ chỉ hiện khi chạm vào đồng hồ (hoặc chuyển vào `accessibilityHint` của `DayDial`). Nếu IT muốn giữ: đổi chữ vi "Mỗi vạch ≈ 18 kcal" / en "Each tick ≈ 18 kcal" và chỉ hiện ở lần xem đầu.
  2. `AccuracyCard`: chỉ hiện khi `score.total >= 10`; chuyển xuống dưới `BodyLink` hoặc sang tab Cài đặt ("Độ chính xác nhận diện"). Sửa chữ chi tiết vi "{c}/{t} món gần đây tên đúng, không cần đổi." / en "{c} of the last {t} dishes had the right name." Đừng nói "Mục tiêu 96%" ở bản người dùng.
  3. `WeightChart`: với đúng 1 điểm, hiện một chấm và chữ vi "Hôm nay {kg} kg. Cân thêm ngày mai để thấy đường." / en "Today {kg} kg. Weigh again tomorrow to see the line." (thay `chartEmpty` khi `points.length === 1`).
  4. `suggest`: đặt dung sai 0 (không vượt `kcalLeft`) khi `kcalLeft < 400`, giữ +50 khi lớn hơn; loại cặp `whey + meal` (món nước) bằng luật `goesWith`; giảm `target` mặc định xuống `min(kcalLeft, 600)`. Cập nhật `test/suggest.test.mjs:13-20` (đang kiểm `kcal <= 650` với 600 còn lại).
- **Phương án khác**: giữ thẻ độ đúng nhưng đổi tên "Độ chính xác nhận diện" (vẫn là chỉ số kỹ thuật, không giúp người dùng); thêm "gợi ý theo sở thích cơm/bún/phở" (cần dữ liệu và UI, để sau).
- **File sẽ sửa**: `src/features/diary/DayDial.tsx`, `dialLabels.ts`, `TodayScreen.tsx`, `AccuracyCard.tsx`, `src/features/body/WeightChart.tsx`, `src/domain/meals/suggest.ts`, `src/i18n/vi.ts`, `en.ts`, `test/suggest.test.mjs`, `test/dialLabels.test.mjs`.
- **Công sức**: S (1 giờ cho chữ + biểu đồ; thêm khoảng 1 giờ cho `suggest`).
- **Rủi ro**: không đổi dữ liệu. `dialLabels.test.mjs` kiểm nhãn đồng hồ; đổi chữ perTick phải sửa test. Giảm số gợi ý có thể làm danh sách rỗng khi còn rất ít calo (đã trả `[]` khi dưới 100 kcal).
- **Cách kiểm**: sửa `test/suggest.test.mjs` (kcal ≤ kcalLeft khi còn < 400; không có cặp whey + meal), thêm test biểu đồ một điểm nếu tách hàm thuần. Flow `meal/suggestions.yaml` kiểm "Ăn gì tiếp\\?": không đổi chữ nên giữ; flow `shell/body.yaml` kiểm chữ biểu đồ: cập nhật nếu có assert vào `chartEmpty`.
- **Ưu tiên**: P3. **Cần phòng IT quyết**: có nhẹ (còn cần ở trang chủ chỉ số độ đúng hay không: quyết định sản phẩm).

---

## Hiện tượng do môi trường test (không phải lỗi của app)

- **"Món khác A / Món khác B" ở mục "Đổi thành"** (u02-5): dữ liệu cố định `alternatives` của `e2e/mock-server.mjs:10`.
- **Ảnh nào cũng ra "Cơm trắng + Sườn nướng"** và ước lượng "tra sua" luôn 400 kcal, protein 20 g, carb 40 g, fat 15 g (ảnh `200652-d5.png`): mock trả cố định (`mock-server.mjs:15-23`).
- **Nhãn luôn là "Sữa chua thử", `good`, "Nhiều protein, ít đường"** (ảnh `200857-i3.png`) và nhận xét Coca-Cola "Tốt" (u02-8): mock; số liệu Coca là thật từ Open Food Facts (cần mạng). Xem p02-3 để biết rủi ro còn lại ở bản thật.
- **Phải gõ địa chỉ máy chủ, "Mã truy cập" chỉ hiện sau khi lưu địa chỉ** (bước 2, u02-3 phần sau): bản debug để `SERVER_URL = ''` (`config.ts:6`); bản thật có sẵn địa chỉ nên thẻ Mã truy cập hiện ngay và không có ô địa chỉ (`ConnectionCard.tsx:16`). Phần chữ "API key" thì **vẫn sai ở bản thật** (p02-5).
- **Lần đầu phải bấm "Cho phép camera" ở Quét mã vạch** (u02-10): có thể do giả lập chưa có thiết bị camera sau; chưa xác minh (p02-9).
- **Health Connect / bước chân**: Lan không thử; không có tác động.
- **"Màn hình đầu hơi trống vài giây"** (bước 1): `ActivityIndicator` trong lúc nạp dữ liệu (`Shell.tsx:97-98`) trên bản debug (Metro, giả lập); chưa đo trên bản release.
- **Đồng hồ giả lập là 20:05–20:10 và ngày 18/12**: bữa trưa/tối hiển thị 20:05 vì đồng hồ giả lập, không phản ánh việc ghi bữa; vì vậy "trà sữa gộp vào bữa trưa 20:05" là do thao tác "Thêm món" trong cùng bữa, không phải do giờ.

## Câu hỏi cho phòng IT

1. **Ngưỡng dinh dưỡng của lưới chặn nhãn (p02-3)**: ai duyệt (chuyên gia dinh dưỡng hay dùng ngưỡng FSA/WHO)? Có chấp nhận hạ rating mà không báo chi tiết, hay phải minh bạch từng luật? Có thêm trường `nutriscore_grade` từ Open Food Facts làm tín hiệu thứ hai không?
2. **Bản thật có dùng cho người ngoài nhóm hiện tại không?** Nếu có, p02-3 và p02-5 lên P0 (sai chữ ở bước đầu, nhận xét sức khỏe sai).
3. **Bàn phím Android (p02-2)**: giữ `adjustResize` hay chuyển hẳn sang `KeyboardAvoidingView`/`react-native-keyboard-controller`? Với `edgeToEdgeEnabled=true` cần QE đo trên Android 11, 13, 15 và iOS. Nếu chọn thêm thư viện là quyết định của IT (native, build).
4. **Thiết lập mục tiêu lần đầu (p02-4)**: dùng điều kiện "còn mặc định" (không đổi định dạng) hay thêm cờ `Settings.onboarded` (đổi định dạng lưu và sao lưu; `parseSettings`, `backup.golden.test.mjs`, ADR mới)? Tôi đề xuất không thêm cờ.
5. **Chỉ số "App đoán đúng" (p02-7, p02-10)**: giữ là chỉ số hiển thị cho người dùng, chuyển vào Cài đặt, hay chỉ dùng nội bộ? Đổi mặc định `missedByApp` làm đổi cách tính số.
6. **Ghi nhanh (p02-1) và ghi lại bữa (p02-8)**: chấp nhận bữa không ảnh (`thumb` rỗng) trong danh sách (đã hỗ trợ ở `DiaryList.tsx:17`)? Có cần "loại bữa" (sáng/trưa/chiều/tối/phụ) trong tương lai không (khi đó mới đổi định dạng)?
7. **Quyền camera mã vạch (p02-9)**: cần ai thử trên máy thật (Android và iOS) để xác nhận nguyên nhân thay vì giả lập; ghi log tạm `status`/`device` của `useCameraPermission` trong bản debug được không?
8. **Nhập số ở `useKeyboardScroll`**: thay đổi hook dùng chung có làm hỏng màn nào khác không (rà `grep -r useKeyboardScroll src`)? Cần QE chạy lại cả flow `shell/settings-keyboard.yaml` và `meal/add-dish-keyboard.yaml`.

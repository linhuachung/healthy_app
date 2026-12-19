# p07 - Đề xuất cải tiến từ u07 (An, 25 tuổi, thuần chay 3 năm, tập 4 buổi/tuần, đọc kỹ nhãn)

Người viết: p07 (kỹ sư sản phẩm, bênh vực nhóm ăn kiêng/dị ứng). Nguồn: `docs/testing/round5/users/u07-an.md`, ảnh `D:/dev/ux5/shots/emulator-5558/` (đã xem `202254-u07-15`, `202449-u07-23`), mã trong `src/`, `docs/adr/0004`, `docs/PERSISTENCE.md`, và p01, p02, p05 (đã đọc; chỗ trùng ghi "gộp"). Không sửa mã, không dùng giả lập.

## 0. Tóm tắt trung thực

An nói đúng ở một điểm cốt lõi, và đây là **lỗ hổng thật, không phải do môi trường test**: app hiện **không có khái niệm chế độ ăn hay dị ứng ở bất kỳ tầng nào**, và cảnh báo thành phần chỉ là **chuỗi chữ tự do do AI viết** (`flags`), hiện nhỏ ở cuối trang. Hệ quả nguy hiểm hơn việc "khó chịu" mà An nêu: **khi AI không ghi cờ thì màn hình trông giống hệt "an toàn"** cho người dị ứng sữa/trứng/hải sản. Open Food Facts (OFF) đã trả sẵn dữ liệu cấu trúc (`allergens_tags`, `ingredients_analysis_tags`), app xin một nửa, rồi chỉ đưa cho AI, không hiện cho người dùng.

Điều cần nói rõ với phòng IT, để không hứa quá: app **không thể** cam kết "sản phẩm này thuần chay/không dị ứng". Dữ liệu OFF do cộng đồng đóng góp, nhãn ảnh do AI đọc có thể sai. Mục tiêu hợp lý là: (1) cảnh báo **dương tính** rõ và to khi có dấu hiệu; (2) **không bao giờ im lặng như thể an toàn**: khi thiếu dữ liệu thì nói "chưa đủ dữ liệu, tự đọc nhãn"; (3) luôn cho người dùng đọc nguyên thành phần.

### Phân loại vấn đề trong báo cáo

| ID | Phân loại | Xác minh (file:dòng) | Đề xuất |
|---|---|---|---|
| u07-1 | **Thật**, thiếu tính năng | `settings.ts:20-28` (`Settings` không có chế độ ăn), `parseSettings.ts:13-25`, `GoalCard.tsx`. | p07-2 |
| u07-2 | **Thật** | `suggest.ts:23-47` (`FOODS`) chỉ 1 món protein chay (`tofu`); `Suggestions.tsx:19` không lọc; `suggest()` chấm điểm theo kcal+protein (`suggest.ts:78-83`) nên thịt luôn thắng. Whey/sữa/trứng nằm trong danh sách "chay" nhưng không gắn nhãn. | p07-4 |
| u07-3 | **Thật** | `LabelResultView.tsx:96-106`: `flags` ở cuối, sau bảng số, chữ `text.sub`, viền `c.warn` mảnh, cỡ 14 px; kết luận xanh "Tốt" ở `:42` nằm trên cùng. | p07-1 |
| u07-4 | **Thật** (UI), trùng với p05-4 | Ảnh `202449-u07-23`: bảng `AddToDiarySheet` (`LabelScreen.tsx:73-75`, anh em của `ScrollView`) che chip "Có sữa"; chip nằm ngay mép bảng, ảnh `202254-u07-15` cho thấy mép chip bị cắt. | gộp p05-4/p01-8/p02-9 (p07-6 chỉ bổ sung) |
| u07-5 | **Thật** | Có hiện `ingredients` (`LabelResultView.tsx:107-112`) nhưng ở **dưới cùng**, chữ nhỏ, và là **danh sách AI dịch** (`prompts.ts:65`). Với mã vạch, `ingredients_text` gốc của OFF (`openFoodFacts.ts:12`, `product.ts:24`) chỉ đi vào câu dặn AI, **không bao giờ hiện cho người dùng** (`nutritionAi.ts:41` chỉ lấy `name` và `per100` từ `Product`; `allergens` bị bỏ). Mock chỉ trả `["Sữa","Men"]` nên An thấy nó bị che là trùng u07-4. | p07-1, p07-3 |
| u07-6 | **Một phần môi trường, một phần thật** | Câu "Nhiều protein, ít đường" là cố định của mock (`mock-server.mjs:20`). Thật: không có lưới chặn bằng số. | gộp p01-4/p02-3; p07-1 bổ sung phần chế độ ăn (xem mục 1) |
| u07-7 | Tên lặp: **thật** (`product.ts:26`). Barilla/Bjorg ra sản phẩm khác: **dữ liệu OFF hoặc mã sai** (app hiển thị đúng thứ OFF trả về: `product.ts:23-39` chép tên và số, không biến đổi). | gộp p05-3 (tên). Chưa có "báo sai sản phẩm": p07-10 |
| u07-8 | **Thật** (UX), một phần là thiết kế | `DishEditor.tsx:97-100` hiện `scaled` = số cũ nhân gram; đổi tên chỉ đặt `stale` khi **Lưu** (`dishEdit.ts:62-64`), gọi AI sau đó (`useMealEditing.ts:19`). Nhãn "Nướng" giữ nguyên vì `method` là trạng thái riêng (`DishEditor.tsx:38`), không đụng tới khi đổi tên. "Tự nhập số" mở ô nhưng nút là `Pressable` chữ gạch chân (`:128-130`), không có dấu hiệu đã mở. | p07-7 |
| u07-9 | **Thật** (thiết kế: ảnh tự lưu) | `docs/FEATURES.md` ghi chụp xong tự lưu vào nhật ký; xóa qua màn sửa (`DishEditor.tsx:152-162`). | p07-9 |
| u07-10 | Thật nhưng **một nửa môi trường test** (bản phát hành ẩn ô địa chỉ/key; chữ "test" trong ô cân nặng là do công cụ gõ) | gộp p01-1/p02-5. Không bổ sung. | không làm riêng |
| u07-11 | **Thật, nhỏ** | `alternatives` do AI (`prompts.ts:20`) không biết chế độ ăn; "Nutella..." trong "Đổi thành" là danh sách `suggestions` lấy từ tên các món đã ăn (không phải bug). | p07-5, p07-9 |

## 1. Danh sách đề xuất (sắp theo giá trị)

| ID | Ưu tiên | Công sức | Tóm tắt |
|---|---|---|---|
| p07-1 | P0 | M | Cảnh báo thành phần: lấy dị ứng/chay từ OFF (nguồn sự thật), lên đầu kết quả, to, đỏ/cam, kèm trạng thái "chưa đủ dữ liệu" |
| p07-2 | P1 | M | Cài đặt "Chế độ ăn" (thuần chay / chay có trứng sữa / không) và "Dị ứng" (5 loại), lưu cộng thêm, không tăng version |
| p07-3 | P1 | S-M | Hiện nguyên danh sách thành phần (gốc OFF + bản dịch AI), tô đậm thành phần không hợp chế độ ăn |
| p07-4 | P1 | M | "Ăn gì tiếp?": gắn nhãn chế độ ăn cho `FOODS`, thêm món chay giàu protein, lọc theo chế độ ăn/dị ứng |
| p07-5 | P1 | S-M | Câu dặn Claude theo chế độ ăn (đọc nhãn, chụp món, đổi món) + cập nhật golden |
| p07-6 | P1 | S | Bảng nhập gram không che cảnh báo (gộp p05-4); cảnh báo không nằm dưới bảng |
| p07-7 | P2 | S-M | Sửa món: đổi tên/cách nấu thì số hiện "chưa tính", nút "Tính lại", "Tự nhập số" rõ trạng thái |
| p07-8 | P2 | S | Không để "Tốt" xanh đè cảnh báo: khi có cảnh báo chế độ ăn/dị ứng, kết luận chuyển sang "Không hợp chế độ của bạn" (bổ sung p01-4/p02-3) |
| p07-9 | P2 | S | Chụp món: món có thể có thịt/trứng/sữa hiện chip nhỏ với người ăn chay; xóa nhanh; chưa lưu hẳn |
| p07-10 | P3 | S | Báo "sai sản phẩm", hiện loại sản phẩm; ghi chú bản đồ dữ liệu OFF (gộp p05-3 phần tên) |

---

## p07-1: Cảnh báo thành phần dùng dữ liệu OFF làm nguồn sự thật, đặt lên đầu, to, rõ; không im lặng khi thiếu dữ liệu

- **Liên quan**: u07-3, u07-4, u07-5, một phần u07-6. Gộp một phần với p05-4/p01-8/p02-9 về chuyện bảng che (xem p07-6); gộp với p01-4/p02-3 về lưới chặn rating (xem p07-8).
- **Ưu tiên P0**: sai thông tin có thể gây hại (dị ứng). **Cần phòng IT quyết**: có (chính sách nội dung sức khỏe, câu miễn trừ).
- **Vấn đề (bằng chứng)**: `202254-u07-15`: "Có sữa" là chip viền vàng mảnh dưới bảng số, dưới dòng xanh "Dùng thường xuyên được". Với Nutella thật, OFF có `allergens_tags` chứa `en:milk`, `en:nuts`, `en:soybeans`: tức app **đã nhận** thông tin dị ứng đầy đủ hơn (3 chất) nhưng người dùng chỉ thấy 1 chip do AI tóm lại.
- **Nguyên nhân gốc**:
  1. `openFoodFacts.ts:12`: `fields` có `allergens_tags` nhưng **không có** `ingredients_analysis_tags`, `traces_tags`, `labels_tags`.
  2. `product.ts:28`: đọc `allergens_tags` vào `Product.allergens` rồi `nutritionAi.ts:39-41` chỉ chuyển cho prompt; kết quả `LabelResult` không mang theo. UI chỉ có `flags` do AI viết (`LabelResultView.tsx:96-106`).
  3. Không có trạng thái "không có dữ liệu": `flags = []` thì UI không hiện gì (`:96` `result.flags.length ?`).
  4. Vị trí: `LabelResultView.tsx` thứ tự hiện tại: tên, thang rating, kết luận, reasons, disclaimer, bảng số, flags, ingredients.
- **Thay đổi đề xuất**:
  1. **Thêm trường** vào `fields` (`openFoodFacts.ts:12`): `product_name,brands,ingredients_text,allergens_tags,traces_tags,ingredients_analysis_tags,nutriments` (OFF API v2 trả các trường này nếu có; `labels_tags` không cần ở bước này).
  2. **`Product`** (`domain/label/product.ts`): thêm `traces: string[]` và `analysis: { vegan: 'yes'|'no'|'maybe'|'unknown'; vegetarian: 'yes'|'no'|'maybe'|'unknown' }`. Quy tắc chuyển `ingredients_analysis_tags`: `en:vegan` -> vegan yes; `en:non-vegan` -> no; `en:maybe-vegan` -> maybe; `en:vegan-status-unknown` hoặc thiếu -> unknown; tương tự `en:vegetarian`/`en:non-vegetarian`/`en:maybe-vegetarian`/`en:vegetarian-status-unknown`. Lưu ý OFF chỉ suy luận từ `ingredients_text`: thiếu thành phần thì ra "unknown", không phải "yes".
  3. **`LabelResult`** (`domain/label/types.ts`): thêm trường **tùy chọn** `facts?: { allergens: string[]; traces: string[]; vegan: Status; vegetarian: Status; source: 'off' | 'ai' }`. `parseLabel` không đụng (trường không do AI trả). `analyzeProduct` (`nutritionAi.ts:41`) gắn `facts` từ `Product`. Đường ảnh nhãn: `source: 'ai'`, lấy từ `flags` đã chuẩn hóa (p07-5).
  4. **Hàm thuần mới** `src/domain/label/diet.ts`: `warnings(facts, settings.diet, settings.allergens): Warning[]` với `Warning = { kind: 'allergen' | 'diet' | 'trace' | 'unknown'; key: string }`. Quy tắc:
     - Dị ứng người dùng chọn có trong `facts.allergens` -> `allergen` (nặng nhất).
     - Có trong `traces` -> `trace` ("có thể lẫn", nhẹ hơn).
     - Chế độ thuần chay và `vegan` là `no` -> `diet`; `maybe`/`unknown` -> `unknown`. Chay có trứng sữa và `vegetarian` là `no` -> `diet`.
     - Người dùng **chưa chọn chế độ ăn/dị ứng** thì vẫn hiện danh sách chất gây dị ứng **trung tính** (không phải "cảnh báo đỏ"): "Chứa: sữa, đậu nành, hạt".
  5. **Bố cục mới của `LabelResultView`** (thứ tự từ trên xuống): tên sản phẩm; **khối cảnh báo** (mới); thang rating + kết luận; bảng số; thành phần (p07-3); reasons/disclaimer.
     - Khối cảnh báo là thẻ viền đầy bên trái 4 px, nền `c.bad` pha 12% (đỏ) cho `allergen`/`diet`, `c.warn` (cam/vàng) cho `trace`/`unknown`. Biểu tượng `warn` 20 px, chữ `text.name` (không phải `text.sub`), mỗi cảnh báo một dòng, tối thiểu 44 px cao, `accessibilityRole="alert"`.
     - Chữ (vi / en):
       - allergen: `Có {chất} - bạn đã đánh dấu dị ứng.` / `Contains {allergen}: you marked this as an allergy.`
       - diet vegan: `Không thuần chay: có {chất}.` / `Not vegan: contains {item}.` Với chay trứng sữa: `Không chay: có {chất}.` / `Not vegetarian: contains {item}.`
       - trace: `Có thể lẫn {chất} (cùng dây chuyền sản xuất).` / `May contain traces of {item}.`
       - unknown: `Chưa đủ dữ liệu để biết có thuần chay không. Đọc danh sách thành phần bên dưới.` / `Not enough data to tell if this is vegan. Check the ingredient list below.`
     - Khi **không có cảnh báo và có dữ liệu OFF đầy đủ** (`vegan: yes`): một dòng xanh nhạt, **không** dùng chữ "an toàn": `Open Food Facts xếp sản phẩm này là thuần chay. Dữ liệu do cộng đồng, hãy đối chiếu nhãn.` / `Open Food Facts lists this as vegan. Community data: check the label.`
     - Khi người dùng đã chọn chế độ ăn/dị ứng **mà không có dữ liệu** (ảnh nhãn, hoặc OFF thiếu thành phần): bắt buộc hiện dòng "unknown" ở trên. **Không có dòng nào cũng là cảnh báo**: tức không bao giờ để trống.
  6. Dòng dưới khối: `Dựa trên Open Food Facts và AI. Không thay cho việc đọc nhãn, nhất là khi bạn dị ứng.` / `Based on Open Food Facts and AI. Not a substitute for reading the label, especially with allergies.`
  7. Thay cho chip `flags` cuối trang: `flags` của AI vẫn hiện (đường, phụ gia, natri) nhưng chuyển xuống dưới bảng, giữ kiểu cũ, **không** dùng cho cảnh báo dị ứng/chay nữa khi đã có `facts`.
- **Phương án khác**:
  (a) Chỉ phóng to chip `flags`: không giải quyết "AI quên ghi cờ" và không có trạng thái "không biết". Loại.
  (b) Để AI quyết hoàn toàn chay/không chay (qua prompt): mô hình có thể bỏ sót (gelatin, E120, casein), và mã vạch đã có dữ liệu cấu trúc rẻ hơn, nhất quán hơn. Dùng AI chỉ cho ảnh nhãn.
  (c) Tự viết từ điển thành phần động vật đa ngôn ngữ ở client: nặng bảo trì, sai sót; chỉ dùng làm lưới phụ ở p07-5 nếu IT muốn.
  (d) Dùng `labels_tags` (`en:vegan`, `en:vegetarian` do hãng đăng ký nhãn): tín hiệu mạnh hơn khi có, rẻ để thêm vào `fields`; khuyên thêm ở lần 2 (hãng ghi "Vegan Society" đáng tin hơn suy luận).
- **File sẽ sửa**: `src/infra/barcode/openFoodFacts.ts`, `src/domain/label/product.ts`, `types.ts`, mới `src/domain/label/diet.ts`, `src/infra/ai/nutritionAi.ts`, `src/features/label/LabelResultView.tsx` (+ thành phần con `DietWarnings.tsx`), `src/i18n/vi.ts`, `en.ts`, `e2e/mock-server.mjs` (không liên quan OFF thật, xem dưới).
- **Công sức**: M.
- **Rủi ro**: không đổi dữ liệu lưu (kết quả quét không lưu, `mealFromLabel` chỉ dùng số). `Product` là kiểu nội bộ. Rủi ro sản phẩm: (1) báo đỏ oan làm người dùng bỏ qua cảnh báo thật; giảm bằng việc chỉ đỏ với dị ứng người dùng chọn hoặc OFF nói `non-vegan`; (2) **tuyên bố pháp lý**: không dùng chữ "an toàn". (3) Test `architecture.test.mjs`: `diet.ts` ở domain chỉ nhập từ domain. OFF có thể đổi tên tag: bọc trong `parseProduct` với giá trị mặc định `unknown`, nên lỗi không làm app lỗi.
- **Cách kiểm**: `test/label.test.mjs` thêm: `parseProduct` với `ingredients_analysis_tags: ['en:non-vegan']` -> `vegan: 'no'`; thiếu trường -> `unknown`; `allergens_tags: ['en:milk','en:nuts']` -> `['milk','nuts']`; `warnings()` bảng quyết định (dị ứng chọn × có/không trong allergens; vegan × yes/no/maybe/unknown; người dùng chưa chọn gì thì chỉ ra dòng trung tính; **không bao giờ trả danh sách rỗng khi người dùng đã chọn chế độ ăn mà `unknown`**). Mock server hiện luôn trả "Sữa chua thử": để Maestro kiểm, thêm vào `e2e/mock-server.mjs` một nhánh trả `facts` (hoặc cho OFF giả ở tầng `fetch` của e2e) và flow mới `e2e/flows/label/diet-warning.yaml`: đặt chế độ thuần chay, quét mã, `assertVisible: "Không thuần chay.*"` **và** `assertVisible: "Thêm vào nhật ký"` còn bấm được (cảnh báo không chặn việc ghi).

---

## p07-2: Chế độ ăn và dị ứng trong Cài đặt

- **Liên quan**: u07-1 (và là điều kiện cho p07-1 phần cảnh báo cá nhân, p07-4, p07-5). **Ưu tiên P1**. **Cần phòng IT quyết**: có (xem "Câu hỏi").
- **Vấn đề**: `Settings` (`settings.ts:20-28`) chỉ có mục tiêu, calo, protein, mô hình, hồ sơ, giao diện, ngôn ngữ. An (và nhóm ăn kiêng, dị ứng) không thể nói cho app biết mình là ai.
- **Nguyên nhân gốc**: tính năng chưa có; `GoalCard.tsx` chỉ có mục tiêu thể hình.
- **Đánh giá chi phí và rủi ro định dạng (trả lời câu hỏi 2a)**:
  - Thêm **hai trường tùy chọn** vào `Settings`: `diet?: 'vegan' | 'vegetarian'` (thiếu = không kiêng) và `allergens?: Allergen[]` với `Allergen = 'milk' | 'egg' | 'peanut' | 'gluten' | 'seafood'`. Đặt `ALLERGENS`, `DIETS` làm hằng như `GOALS` (`shared/goal.ts`) để tái dùng `oneOf`.
  - **`parseSettings.ts`**: thêm `diet: oneOf(s.diet, [...DIETS, undefined], undefined)` và `allergens: Array.isArray(s.allergens) ? s.allergens.filter(in ALLERGENS) : undefined`. Bản cũ không có trường -> `undefined`: không phải migrate. (Lưu ý quy ước hiện tại: `...defaults` rồi liệt kê trường: **trường lạ bị bỏ**, nên đây là chỗ *bắt buộc* phải sửa, nếu không bản lưu mới bị mất giá trị sau khi khởi động lại.)
  - **`backup.ts:59-72`** (`parseBackup`): **đây là bẫy chính**: nó dựng `settings` từ danh sách trường cố định, không phải `...s`. Không thêm hai trường này thì **khôi phục sao lưu âm thầm xóa chế độ ăn/dị ứng**. Phải thêm cùng cách như `parseSettings`. `buildBackup` (`:17-18`) dùng `JSON.stringify` nguyên `settings` nên tự xuất.
  - **ADR 0004**: quy tắc là "chỉ thêm trường, không đổi tên" (comment đầu `settings.ts`) và `version: 1` không đổi: thêm trường tùy chọn **tuân thủ ADR**, không cần tăng version. Bản app cũ nhập sao lưu mới sẽ bỏ qua trường lạ (đã xác nhận ở trên: cả hai parser chọn trường). Cập nhật `PERSISTENCE.md` bảng `gymfood.settings.v1`.
  - **Golden**: `test/fixtures/backup.golden*` không có hai trường -> vẫn khớp nếu `buildBackup` chỉ serialize khi có; vì `JSON.stringify` bỏ `undefined`, **không đổi mẫu**. Thêm một mẫu sao lưu thứ hai có `diet`/`allergens` để canh bẫy ở trên.
- **Thay đổi đề xuất (UI)**: thẻ mới `DietCard.tsx` trong `features/settings`, đặt **ngay dưới "Mục tiêu"** (trước Mô hình/Mã truy cập), để An không phải cuộn xa.
  - Tiêu đề `Chế độ ăn` / `Diet`. Ba lựa chọn dùng `Segments` đã có: `Ăn tất cả` / `Chay (có trứng, sữa)` / `Thuần chay` ; en: `Everything` / `Vegetarian` / `Vegan`. Mặc định "Ăn tất cả".
  - Dưới đó: `Dị ứng` / `Allergies` là 5 `Chip` bật/tắt: `Sữa`, `Trứng`, `Đậu phộng`, `Gluten`, `Hải sản` / `Milk`, `Eggs`, `Peanuts`, `Gluten`, `Seafood`. Chạm bật tắt, lưu ngay (giống cách các thẻ khác lưu; kiểm `useAppData.ts`).
  - Dòng chú thích: `Dùng để cảnh báo khi quét nhãn và gợi ý món. Không thay cho lời khuyên của bác sĩ.` / `Used for label warnings and meal suggestions. Not medical advice.`
  - Gợi ý "Ăn gì tiếp?" và dòng mở đầu Quét nhãn có thể hiện nhãn nhỏ "Chế độ: Thuần chay" để người dùng biết bộ lọc đang bật (p07-4).
- **Phương án khác**: (a) chỉ một công tắc "Tôi ăn chay": không đủ với dị ứng, và An hỏi thẳng cả hai; (b) danh sách dị ứng tự do nhập chữ: không khớp với `allergens_tags` của OFF, khó kiểm; (c) hỏi ở màn thiết lập lần đầu (p01-2/p02-4/p03-3): nên thêm **một câu** vào đó khi những đề xuất ấy được làm, nhưng không chờ chúng.
- **File sẽ sửa**: `domain/settings/settings.ts`, `parseSettings.ts`, `domain/backup/backup.ts`, mới `features/settings/DietCard.tsx` và đưa vào màn Cài đặt, `i18n/vi.ts`, `en.ts`, `docs/PERSISTENCE.md`, `docs/FEATURES.md`.
- **Công sức**: M.
- **Rủi ro**: định dạng lưu: thấp nếu làm đúng cả hai parser (xem trên). Sao lưu: bẫy ở `parseBackup`. Không đụng native, quyền. Prompt: p07-5 xử lý riêng. Dữ liệu dị ứng là dữ liệu sức khỏe nhạy cảm: ở lại trên máy, **không gửi sang OFF** (chỉ gửi mã vạch) ; có gửi cho Claude (ở p07-5) cùng đường đã gửi mục tiêu, cần IT xác nhận chính sách quyền riêng tư.
- **Cách kiểm**: `test/settings*.test.mjs` hoặc mới: `parseSettings` bản thiếu trường, giá trị rác (`diet: 'x'`, `allergens: 'milk'`, `['milk','???']`) -> mặc định; round-trip `buildBackup`/`parseBackup` giữ `diet` và `allergens` (test đỏ nếu quên sửa `backup.ts`); `backup.golden` còn khớp. Maestro: `e2e/flows/shell/settings-diet.yaml`: mở Cài đặt, chọn "Thuần chay", bật "Sữa", thoát mở lại, `assertVisible` còn đó.

---

## p07-3: Hiện nguyên danh sách thành phần, tô đậm thành phần không hợp chế độ ăn

- **Liên quan**: u07-5. **Ưu tiên P1**. **Cần phòng IT quyết**: không.
- **Vấn đề**: An "không thể tự đọc để tìm trứng, gelatin, mỡ động vật". Với mã vạch, danh sách gốc do OFF có (`ingredients_text`, tối đa 2000 ký tự, `product.ts:24`) nhưng bị vứt; chỉ còn bản AI "dịch ra theo thứ tự" (`prompts.ts:65`), có thể rút gọn hay sai.
- **Nguyên nhân gốc**: `nutritionAi.ts:41` trả `{...label, product, per100}`, bỏ `product.ingredients` và `product.allergens`.
- **Thay đổi đề xuất**:
  1. `LabelResult` thêm `rawIngredients?: string` (chỉ mã vạch, chép `Product.ingredients`, không qua AI). `analyzeProduct` gắn vào.
  2. `LabelResultView`: mục `Thành phần` / `Ingredients` đặt **ngay dưới khối cảnh báo** (p07-1), thu gọn 4 dòng + nút `Xem đủ` / `Show all` (tránh trang dài). Hiện `rawIngredients` nếu có (kèm nhãn `Gốc từ Open Food Facts` / `Original text from Open Food Facts`), không thì bản AI (`Do AI đọc từ ảnh, có thể sai` / `Read by AI from the photo, may be wrong`).
  3. **Tô đậm** (chữ đậm + màu `c.bad`) các từ khớp từ điển nhỏ, dùng **chỉ để làm nổi bật, không dùng để kết luận**: `milk, whey, casein, lactose, butter, cream, egg, albumin, gelatin(e), lard, tallow, honey, carmine, E120, E441, E901, shellac, anchovy, fish, shrimp` và tiếng Việt `sữa, trứng, gelatin, mỡ, mật ong, cá, tôm`; chỉ tô khi chế độ ăn hoặc dị ứng người dùng chọn liên quan. Dùng `Text` lồng nhau (`<Text style=...>`), không thư viện mới. Đặt hàm `highlight(text, diet, allergens): Segment[]` ở `domain/label/diet.ts` (thuần, có test).
- **Phương án khác**: hiện cả hai danh sách (gốc + AI): dư. Dịch gốc sang tiếng Việt: đó là việc AI đang làm và có rủi ro dịch sai, để người dùng tự bấm "Xem gốc" nếu cần; không làm bây giờ.
- **File sẽ sửa**: `types.ts`, `nutritionAi.ts`, `LabelResultView.tsx`, `domain/label/diet.ts`, i18n.
- **Công sức**: S-M. **Rủi ro**: không đổi lưu trữ; `ingredients_text` OFF có thể chứa chữ nhiễu hoặc thuộc nhiều ngôn ngữ: `Text` tự xuống dòng, đã bị cắt ở 2000 ký tự. Nội dung do OFF là dữ liệu không tin cậy: chỉ hiện chữ thuần, không HTML.
- **Cách kiểm**: `label.test.mjs`: `highlight("Sugar, whey powder, E120", 'vegan', [])` đánh dấu 2 đoạn; không đánh dấu khi `diet` rỗng. Maestro: nối vào `diet-warning.yaml`: `assertVisible: "Thành phần"` khi bảng gram đang hiện (cùng yêu cầu p05-4).

---

## p07-4: "Ăn gì tiếp?" lọc theo chế độ ăn/dị ứng, thêm món chay giàu protein

- **Liên quan**: u07-2, u07-11 (một phần). **Ưu tiên P1**. **Cần phòng IT quyết**: có (số liệu dinh dưỡng món mới cần người có chuyên môn duyệt).
- **Vấn đề**: ảnh `202205-u07-10`. `FOODS` (`suggest.ts:23-47`) có 25 món: chỉ `tofu` là protein chay; thuật toán xếp theo (độ khớp kcal + protein, nhân 1,5 cho protein; `:78-83`) nên ức gà, bò, heo luôn vượt. Whey và sữa chua Hy Lạp, trứng là chay có trứng sữa, **không** thuần chay, nhưng không có nhãn.
- **Nguyên nhân gốc**: `Food` không có thuộc tính chế độ ăn hay dị ứng; `suggest()` không nhận bộ lọc; `favourites()` (`:51-65`) lấy món từ nhật ký không phân loại.
- **Thay đổi đề xuất**:
  1. `Food` thêm `diet: 'vegan' | 'vegetarian' | 'any'` (ít nghiêm nhất cần: `any` = có thịt/cá) và `allergens: Allergen[]` (rỗng mặc định). Gán cho 25 món: ví dụ `tofu` vegan, `rice`/`brown_rice`/`sweet_potato`/`oats`/`banana`/`boiled_veg` vegan (oats: gluten ở dạng nhiễm chéo, để `allergens: []` và ghi chú "yến mạch không gluten" nằm ngoài phạm vi), `almonds` vegan + hạt (thêm `'peanut'` không đúng: hạnh nhân là hạt cây, không thuộc 5 nhóm ở p07-2; giữ `[]`), `boiled_eggs`/`egg_whites`/`banh_mi_egg` vegetarian + `egg`, `greek_yogurt`/`milk`/`whey` vegetarian + `milk`, `banh_mi_egg` thêm `gluten`, `oats` có thể `gluten`, `steamed_fish`/`salmon`/`shrimp` any + `seafood`, `chicken_breast`/`beef_veg`/`lean_pork`/`pho`/`bun_cha`/`com_tam`/`spring_rolls`/`chicken_salad` any.
  2. **Thêm món thuần chay giàu protein** (số ước lượng, nhóm dinh dưỡng duyệt): `tempeh` 100 g ~190 kcal, 19 g protein; `soy_milk` sữa đậu nành không đường 250 ml ~80 kcal, 7 g; `lentils` đậu lăng nấu 200 g ~230 kcal, 18 g; `chickpeas` đậu gà 150 g ~245 kcal, 13 g; `edamame` 150 g ~180 kcal, 17 g; `plant_whey` whey thực vật 30 g ~120 kcal, 22 g; `tofu_fried` đậu hũ chiên 150 g ~280 kcal, 20 g; `vegan_meal` cơm chay đậu hũ rau 400 g ~480 kcal, 20 g (kind `meal`). Chữ tên ở `i18n` `foods` (vi/en), ví dụ vi: `Tempeh`, `Sữa đậu nành không đường`, `Đậu lăng nấu`, `Đậu gà luộc`, `Đậu nành lông (edamame)`, `Whey thực vật`, `Đậu hũ chiên`, `Cơm chay đậu hũ`. en: `Tempeh`, `Unsweetened soy milk`, `Cooked lentils`, `Boiled chickpeas`, `Edamame`, `Plant protein shake`, `Fried tofu`, `Vegan tofu rice bowl`.
  3. `suggest(kcalLeft, proteinLeft, extra, page, filter?)`: `filter = { diet?, allergens? }`; loại món `diet` thiếu nghiêm (thuần chay: chỉ `vegan`; chay: `vegan` + `vegetarian`) và món có chất dị ứng bị chọn; áp **trước** khi ghép cặp để không sinh cặp bị loại. Nếu sau lọc còn ít hơn 3 lựa chọn: vẫn trả ít hơn, không nới lỏng bộ lọc.
  4. `favourites()`: với người kiêng, giữ món từ nhật ký **chỉ khi** `dish.ingredients` và tên không khớp từ điển động vật (dùng cùng từ điển ở p07-3); nếu không chắc thì bỏ. Món cũ sườn nướng của An sẽ không được đề xuất lại.
  5. `Suggestions.tsx:19` truyền `settings`; dòng nhỏ mới dưới tiêu đề: `Đang lọc: thuần chay, không sữa.` / `Filtering: vegan, no milk.` Nếu hết gợi ý: `Chưa có gợi ý hợp chế độ ăn cho phần còn lại. Thử đổi sang món bạn hay ăn.` / `No suggestions match your diet for what is left.`
  6. Dòng `suggest.note` hiện có ("số là ước lượng"): thêm `Danh sách chung, chưa kiểm thành phần từng món.` để không hứa "đã loại hết dị ứng".
- **Phương án khác**: (a) sinh gợi ý bằng Claude theo chế độ ăn: chậm, tốn tiền, cần mạng, mất tính tức thì và test được của hàm thuần; để dành cho tương lai; (b) chỉ ẩn món thịt mà không thêm món chay: danh sách chay chỉ có đậu hũ, gợi ý lặp lại và không đạt protein; (c) lọc ở UI thay vì `suggest`: khó test.
- **File sẽ sửa**: `domain/meals/suggest.ts`, `features/diary/Suggestions.tsx`, `i18n/vi.ts`/`en.ts` (khóa `foods`, `suggest`), `test/suggest.test.mjs`.
- **Công sức**: M. **Rủi ro**: không đổi lưu trữ (`FOODS` là hằng; món thêm vào nhật ký lưu tên chuỗi, `dishesFromFoods` không đổi). Món mới được lưu theo `t.foods[id]` tại thời điểm thêm. Số dinh dưỡng sai nhẹ chấp nhận được (ước lượng), nhưng **nhãn `diet` sai là lỗi nghiêm trọng**: bảng gán phải được người thứ hai xem.
- **Cách kiểm**: `suggest.test.mjs`: thuần chay + còn 800 kcal/50 g protein -> mọi món `diet === 'vegan'`, tổng protein >= 30 ở lựa chọn đầu; chay -> không có `any`; dị ứng `milk` -> không `whey`/`milk`/`greek_yogurt`; không kiêng -> kết quả không đổi so với hiện tại (so mẫu); không lựa chọn nào thì mảng rỗng. Test cấu trúc: mỗi `Food` có `diet`, mỗi id có chữ ở cả vi và en. Maestro: `e2e/flows/meal/suggest-vegan.yaml` (đặt thuần chay, mở "Ăn gì tiếp?", `assertNotVisible: "Ức gà luộc"`, `assertVisible` `Tempeh` hoặc `Đậu hũ`).

---

## p07-5: Câu dặn Claude theo chế độ ăn (đọc nhãn, chụp món, đổi món)

- **Liên quan**: u07-1, u07-5, u07-11. **Ưu tiên P1**. **Cần phòng IT quyết**: có (gửi dữ liệu chế độ ăn cho Claude; thay đổi golden; có sửa `LABEL_SCHEMA` hay không).
- **Vấn đề**: `rating()` (`prompts.ts:56-67`) chỉ biết mục tiêu thể hình; `flags` là chuỗi tự do ("mỗi mục 1 đến 4 chữ"), nên app không thể phân biệt cờ chay với cờ đường; `dishesPrompt` (`:11-35`) không biết người dùng ăn chay.
- **Thay đổi đề xuất** (thêm câu **có điều kiện**, vắng khi người dùng không kiêng, nên prompt mặc định **giữ nguyên từng chữ** và golden hiện có không đổi):
  1. Tham số mới `diet?: DietProfile` cho `labelPrompt`, `barcodePrompt`, `dishesPrompt`, `estimatePrompt` (lấy từ `settings` ở `nutritionAi.ts`).
  2. Trong `rating()` khi có `diet`, thêm 2 dòng:
     - vi: `Người dùng ăn thuần chay. Trong flags, ghi từng thành phần có nguồn gốc động vật (sữa, whey, casein, trứng, gelatin, mỡ động vật, mật ong, E120, cá, tôm) hoặc "Chưa chắc chay" nếu có thành phần mơ hồ (hương liệu, men, E-number không rõ nguồn gốc). Nếu nhãn không đủ để kết luận thì nói rõ, không đoán là chay.`
     - vi (dị ứng): `Người dùng dị ứng: {danh sách}. Ghi vào flags mọi thành phần liên quan, kể cả cảnh báo "có thể chứa vết" trên nhãn.`
     - en: `The user is vegan. In flags, list each animal-derived ingredient (milk, whey, casein, egg, gelatin, animal fat, honey, E120, fish, shrimp), or "Unsure if vegan" for ambiguous ones (flavourings, yeast, unclear E-numbers). If the label is not enough to decide, say so; never assume it is vegan.` / `The user is allergic to: {list}. List every related ingredient in flags, including "may contain traces" statements.`
     - Với chuỗi **chưa chuẩn hóa**, đường ảnh nhãn cần cờ có cấu trúc. **Khuyến nghị**: thêm vào `LABEL_SCHEMA` (`schemas.ts:33-41`) trường tùy chọn `animal: arr(s)` (thành phần động vật tìm thấy) và `unsure: boolean`, để p07-1 dựng cảnh báo đỏ từ dữ liệu có cấu trúc, không bắt chuỗi. Trường không bắt buộc nên không vỡ nếu máy chủ/mô hình bỏ. **Phương án rẻ hơn**: giữ `flags`, và p07-1 chỉ kiểm bằng từ điển (kém tin cậy hơn). Chốt ở "Câu hỏi cho phòng IT".
  3. `dishesPrompt`: khi `diet` có: `Người dùng ăn thuần chay: alternatives ưu tiên là món chay cùng loại.` / `The user is vegan: prefer vegan alternatives.` Không bắt Claude ép tên món thành chay (sẽ bịa).
  4. `estimatePrompt` (tính lại): `ingredients` luôn liệt kê rõ thành phần động vật nếu có (phục vụ chip ở p07-9).
- **Phương án khác**: nhồi chế độ ăn vào `VOICE` (đã áp cho mọi câu): sai chỗ, làm đổi golden của người không kiêng. Loại.
- **File sẽ sửa**: `infra/ai/prompts.ts`, `nutritionAi.ts`, `schemas.ts` (nếu chọn trường mới), `test/prompts.test.mjs`, `test/fixtures/prompts.golden.json` (**chỉ thêm** mẫu mới có chế độ ăn; mẫu cũ không đổi), `e2e/mock-server.mjs`, kiểm máy chủ proxy có kiểm schema không (`server/`, xem `serverRules.ts`, `docs/` hợp đồng).
- **Công sức**: S-M. **Rủi ro**: prompt và golden (ADR 0004 liệt kê golden là canh gác): giảm bằng cách thêm mẫu mới, giữ mẫu cũ. `LABEL_SCHEMA` là hợp đồng với máy chủ: trường tùy chọn thì tương thích ngược; **phải xác nhận** máy chủ không chặn thuộc tính lạ (`additionalProperties`). Quyền riêng tư: gửi chế độ ăn/dị ứng cho Claude cùng đường hiện gửi mục tiêu.
- **Cách kiểm**: `prompts.test.mjs`: không có chế độ ăn -> chuỗi bằng nhau với golden cũ; có `vegan` -> chứa "thuần chay"/"vegan"; dị ứng ['milk','egg'] -> chứa cả hai; en không còn chữ tiếng Việt (liên quan p05-2). `parseLabel` với `animal` thiếu -> `[]`.

---

## p07-6: Bảng nhập gram không che cảnh báo/thành phần (bổ sung cho p05-4 / p01-8 / p02-9)

- **Liên quan**: u07-4. **Gộp với p05-4, p01-8, p02-9.** Chỉ bổ sung góc nhìn của An.
- **Góc nhìn bổ sung**: với người kiêng, đây là **lỗi an toàn**, không phải khó chịu: ảnh `202449-u07-23` cho thấy phần duy nhất cho biết sản phẩm có sữa chỉ còn là mép viền vàng sau bảng; An còn báo cuộn không được. Đề xuất p07-1 chuyển cảnh báo lên đầu trang nên **loại hẳn** phụ thuộc vào việc sửa bảng, nhưng vẫn cần sửa bảng để người dùng đọc được thành phần (p07-3).
- **Ràng buộc thêm vào các đề xuất kia**: bất kỳ cách sửa nào (đệm cuối `ScrollView` bằng chiều cao bảng đo `onLayout`, hay đưa bảng thành thanh thu gọn) phải có `assertVisible` cho **cả khối cảnh báo và dòng "Thành phần"** khi bảng đang mở. Ghi chú cho người sửa: ở `LabelScreen.tsx:73-75` bảng là anh em của `ScrollView` trong `KeyboardAvoidingView`, nên nguyên nhân thật cần xem bằng `adb`/layout inspector (An báo vuốt không đổi; ảnh `202254-u07-15` cho thấy chip bị cắt ở mép bảng).
- **Ưu tiên** P1 (nâng cùng p05-4). **Công sức** S (phần của p07 không thêm việc). **Cần phòng IT quyết**: không.

---

## p07-7: Sửa món: đổi tên/cách nấu phải cho thấy số đang cũ và có nút "Tính lại"

- **Liên quan**: u07-8 (và nhẹ u07-11). **Ưu tiên P2**. **Cần phòng IT quyết**: không.
- **Vấn đề**: An đổi "Sườn nướng" thành "dau hu sot ca": ô `320 kcal` vẫn hiện số sườn tới khi Lưu, sau đó đổi (400 kcal ở mock). Nhãn "Nướng" giữ nguyên. Chạm "Tự nhập số" thấy "không đổi gì".
- **Xác minh luồng tính lại (câu hỏi 2d)**:
  - `DishEditor.tsx:42-43,97-100`: `scaled = scaleDish(dish, weight)` chỉ thay theo **gram**; tên và cách nấu không ảnh hưởng số hiển thị: tức hiển thị này **trung thực về cơ chế** (chưa tính), nhưng không nói điều đó cho người dùng.
  - `dishEdit.ts:60-64`: `renamed` so với bản lúc mở; `recalculate` chỉ đặt lúc `buildEditedDish` (khi bấm Lưu), rồi `useMealEditing.ts:19` gọi `ai.estimateDish`; trong lúc chờ món ở trạng thái `stale`.
  - `method` là `useState` riêng (`DishEditor.tsx:38`); không có chỗ nào đổi `method` theo tên. "Nướng" là giá trị `dish.method` ban đầu, hợp logic, chỉ đáng đổi nếu người dùng đổi tên sang món rõ ràng khác. Không nên tự đoán.
  - `manual` ("Tự nhập số") chỉ bật/tắt hiển thị ô (`:127-139`); nút là `Pressable` chữ gạch chân, **không** có trạng thái "đã mở" (không mũi tên). Với mock thì kỳ vọng "thấy gì đó đổi" mất vì nút nằm trong trang dài (ảnh trước và sau gần như giống).
- **Thay đổi đề xuất**:
  1. Khi `renamed` (so sánh như `dishEdit.ts:62`, tính ở UI bằng cùng hàm `normName`), **thay** dòng số kcal lớn (`DishEditor.tsx:97-104`) bằng: số xám nhạt + chú thích `Số đang là của "{tên cũ}", sẽ tính lại khi lưu.` / `These numbers are for "{old name}" and will be recalculated when you save.` Không gọi AI trong lúc gõ (tốn tiền).
  2. Nút phụ `Tính lại ngay` / `Recalculate now`: lưu và đóng (đồng nghĩa nút Lưu nhưng nói rõ hành vi), hoặc bỏ nếu thấy trùng. Ưu tiên chỉ làm mục 1.
  3. Nút `Tự nhập số` dùng biểu tượng mở/gập (`▸`/`▾`) và `accessibilityState.expanded` đã có; thêm biểu tượng để thấy được trạng thái.
  4. Chip cách nấu: giữ nguyên; thêm chú thích nhỏ khi đã đổi tên mà chưa đổi cách nấu: không cần.
- **Phương án khác**: tự tính lại ngay khi đổi tên (mỗi lần gõ gọi AI): tốn và chậm; tính khi rời ô tên (`onBlur`): vẫn tốn, và gây lỗi khi Maestro gõ nhanh; không chọn.
- **File sẽ sửa**: `features/diary/DishEditor.tsx`, `i18n/vi.ts`/`en.ts` (`editor.staleNumbers`).
- **Công sức**: S-M. **Rủi ro**: không đổi lưu trữ.
- **Cách kiểm**: `dishEdit` không đổi nên không cần test mới; thêm test nhỏ cho hàm thuần `isRenamed(opened, name, method)` nếu tách. Maestro `e2e/flows/meal/edit-dish-rename.yaml`: đổi tên, `assertVisible: "sẽ tính lại khi lưu"`, Lưu, `assertVisible: "400"` (mock).

---

## p07-8: Không để "Tốt" xanh đè cảnh báo; kết luận phải tính cả chế độ ăn

- **Liên quan**: u07-3, u07-6. **Bổ sung** p01-4/p02-3 (lưới chặn bằng số); **không trùng ở phần chế độ ăn**. **Ưu tiên P2** (P1 nếu IT làm p07-2). **Cần phòng IT quyết**: không.
- **Vấn đề**: `LabelResultView.tsx:42` ghép câu kết luận xanh do **app** in sẵn ("Dùng thường xuyên được.") với `summary` của AI. Với An, một sản phẩm có sữa vẫn được tuyên bố xanh "Tốt, dùng thường xuyên được" cùng lúc có chip cảnh báo: hai thông điệp mâu thuẫn.
- **Thay đổi đề xuất**: khi p07-1 sinh cảnh báo `allergen` hoặc `diet`, thang 3 nấc và dòng kết luận **không còn màu xanh**: thay thang bằng một thanh `c.bad` một dòng `Không hợp với chế độ của bạn.` / `Doesn't match your diet.` (dị ứng: `Có chất bạn dị ứng.` / `Contains an allergen you marked.`), và đẩy đánh giá dinh dưỡng xuống thành `Về dinh dưỡng: {Tốt/Vừa phải/Nên hạn chế}` nhỏ, màu trung tính. Khi chỉ có `unknown`/`trace`: giữ thang nhưng đổi màu kết luận sang `c.warn`.
- **Phương án khác**: ẩn hẳn rating khi có cảnh báo: mất thông tin dinh dưỡng. Giữ chip ở cuối: chính là hiện trạng.
- **File sẽ sửa**: `LabelResultView.tsx`, `diet.ts`, i18n. **Công sức**: S. **Rủi ro**: không đổi lưu trữ. Phụ thuộc p07-1 (cần `warnings()`).
- **Cách kiểm**: test thuần cho `verdictTone(rating, warnings)`; Maestro nối vào `diet-warning.yaml`: `assertNotVisible: "Dùng thường xuyên được"` khi có cảnh báo `diet`.

---

## p07-9: Chụp món: chip "có thể có thịt/trứng/sữa", xóa nhanh, không tự lưu cho tới khi xem

- **Liên quan**: u07-9, u07-11. **Ưu tiên P2**. **Cần phòng IT quyết**: có (hủy hành vi "chụp là lưu"?).
- **Vấn đề**: ảnh `202537-u07-26`: chụp xong lưu ngay; với người kiêng một món thịt đã nằm trong nhật ký tới khi họ vào xóa (`DishEditor.tsx:152-162`, vài chạm).
- **Thay đổi đề xuất** (làm từng phần được):
  1. **Nhẹ, nên làm**: với người kiêng, `DishCard` hiện chip nhỏ `Có thể có thịt` / `Có thể có trứng/sữa` (en: `May contain meat` / `May contain egg or dairy`) dựa trên `dish.name` + `dish.ingredients` khớp từ điển (cùng từ điển p07-3/p07-4). Chạm chip mở màn sửa. Nói rõ "có thể" vì ảnh chỉ là đoán.
  2. Banner `Đã lưu vào nhật ký` thêm nút `Hoàn tác` / `Undo` (p02-6 đang đề xuất Hoàn tác cho xóa: gộp, dùng chung cơ chế).
  3. **Cần IT quyết**: không tự lưu mà hiện kết quả với nút `Lưu vào nhật ký`: đổi hành vi nền tảng, ảnh hưởng `docs/FEATURES.md` và nhiều flow Maestro; không đề xuất làm trong đợt này.
  4. Danh sách `suggestions` ("Đổi thành") đã đến từ `alternatives`+tên đã ăn; p07-5 mục 3 nâng chất lượng cho người chay. Món "Nutella..." trong đó là chuyện bình thường (tên món đã ghi); nếu muốn gọn, `Món khác A/B` (placeholder từ mock) là do môi trường test.
- **File sẽ sửa**: `features/diary/DishCard.tsx`, `domain/label/diet.ts` (hàm `animalHint(dish, diet)`), i18n.
- **Công sức**: S (mục 1-2). **Rủi ro**: từ điển có thể sai (tên "Phở chay" chứa "phở"; không dùng "phở" làm từ khóa; từ khóa "gà" khớp "gà" trong "đậu gà"!: cần khớp theo **cụm từ** và loại ngoại lệ "đậu gà"/"chickpea"; phải có test). Không đổi lưu trữ.
- **Cách kiểm**: `suggest.test.mjs` hoặc `diet.test.mjs`: `animalHint({name:'Đậu gà luộc'}, 'vegan')` = không; `'Sườn nướng'` = có; `'Phở chay'` = không; en `'Chicken salad'` = có, `'Chickpea salad'` = không.

---

## p07-10: Báo "sai sản phẩm", hiện loại sản phẩm; chữ tên (gộp p05-3)

- **Liên quan**: u07-7. **Gộp với p05-3** (tên lặp: không làm lại). **Ưu tiên P3**. **Cần phòng IT quyết**: không.
- **Phân loại**: mã 8076809513388 ra "Arrabbiata, Barilla" và 3175680011480 ra "Sésame, Gerblé": app **hiển thị đúng thứ OFF trả về** (`product.ts:23-39` chép `product_name`/`brands`). Khả năng cao là An nhớ sai mã hoặc OFF có bản ghi khác. **Không phải lỗi app.** Việc thật nhỏ còn lại:
  1. Dòng nhỏ dưới tên: `Mã {code}: kiểm tra đúng sản phẩm trước khi ghi.` / `Code {code}: check this is the right product before logging.` (người dùng chọn mã sai không phát hiện ngay vì chỉ thấy tên).
  2. Thêm `categories_tags`/`quantity` vào `fields` để hiện "sốt cà chua, 400 g" (giúp phân biệt sốt/mì): tùy chọn, chi phí thấp, nhưng làm `Product` phình; để P3.
  3. Nút `Sai sản phẩm? Quét lại` (gọi `reset()` đã có, `LabelScreen.tsx`): đã có "Làm lại"; chỉ cần tiêu đề rõ hơn. Không làm "báo cho OFF" (gửi dữ liệu đi ngoài).
- **File sẽ sửa**: `LabelResultView.tsx`, `openFoodFacts.ts` (nếu thêm trường), i18n. **Công sức** S. **Rủi ro**: không đổi lưu trữ; thêm trường OFF dễ làm hỏng test `adapters.test.mjs` nếu so JSON mẫu: cập nhật mẫu.
- **Cách kiểm**: `adapters.test.mjs` URL chứa đủ `fields`; Maestro `barcode-typed.yaml` thêm `assertVisible: "Mã 3017620422003"`.

---

## 2. Câu trả lời cho các câu hỏi của giao việc

- **(a) Nên thêm chế độ ăn/dị ứng?** Có (p07-2). Chi phí M, rủi ro lưu trữ thấp **nếu** sửa cả `parseSettings.ts` và `parseBackup` (bẫy: `backup.ts:59-72` dựng lại `settings` theo trường nên sẽ làm rơi trường mới khi khôi phục). Tuân thủ ADR 0004 (cộng thêm, `version: 1`). Dùng ở ba chỗ: nhãn (p07-1, 5, 8), gợi ý (p07-4), món chụp (p07-5, 9).
- **(b) OFF**: `fields=` hiện là `product_name,brands,ingredients_text,allergens_tags,nutriments` (`openFoodFacts.ts:12`): **chưa xin** `ingredients_analysis_tags`, `traces_tags`, `labels_tags`; `allergens_tags` có xin nhưng chỉ đưa cho AI (`nutritionAi.ts:39`). Đề xuất p07-1: dùng chúng làm nguồn sự thật cho mã vạch; AI chỉ còn lo ảnh nhãn và đánh giá dinh dưỡng. Hạn chế phải nói thật: OFF suy luận chay từ thành phần nên nhiều sản phẩm ra `unknown`/`maybe`; dữ liệu là của cộng đồng.
- **(c) Vị trí/độ nổi bật/màu/thành phần**: p07-1, p07-3, p07-8.
- **(d) Sửa món**: p07-7 (số chưa tính lại là hành vi có chủ đích nhưng không nói cho người dùng; "Nướng" giữ nguyên là logic; "Tự nhập số" thiếu dấu hiệu).
- **(e) "Ăn gì tiếp?" có món chay?** Có đúng một món protein chay (`tofu`, `suggest.ts:30`) cùng cơm/khoai/yến mạch/chuối/rau/hạnh nhân; không đủ tạo lựa chọn đạt protein và không gắn nhãn chế độ ăn. p07-4.

## 3. Hiện tượng do môi trường test (không phải lỗi app)

- Quét nhãn bằng ảnh luôn ra "Sữa chua thử", rating `good`, cờ "Có sữa", thành phần "Sữa, Men" (`mock-server.mjs:19-21`). Vì vậy cảnh báo "Có sữa" xuất hiện cả khi quét Nutella (thật sự có sữa) lẫn khi không liên quan, và chữ "Nhiều protein, ít đường" cạnh Nutella/Coca là cố định của mock (u07-6: phần nội dung). Phần **bố cục** (cảnh báo nhỏ, bị che) là thật.
- "Cơm trắng + Sườn nướng" và 400 kcal / 20 g protein sau khi sửa tên: cố định của mock (u07-8, u07-9: **số** không thật; luồng và UX thật).
- "Món khác A/B" trong "Đổi thành": từ mock; "Nutella, Ferrero, Nutella" trong đó là tên món đã ăn.
- Barilla/Bjorg ra sản phẩm khác: dữ liệu OFF thật hoặc mã An đưa; app hiển thị đúng thứ nhận được (u07-7).
- Ô cân nặng dính chữ "test" và bố cục nhảy khi bàn phím ẩn: có thể do công cụ gõ; bản phát hành ẩn ô địa chỉ/key (gộp p01-1/p02-5/p02-2).
- Máy chủ giả không có trường chay/dị ứng nên mọi flow Maestro cho p07-1/p07-5 cần mock có nhánh riêng; việc của QE.
- **Chưa kiểm được** (không dùng giả lập ở bước này): có thật là bảng che làm `ScrollView` không cuộn được hay chỉ là hết nội dung (u07-4); cần xem bằng `adb`.

## 4. Câu hỏi cho phòng IT

1. **Chính sách nội dung sức khỏe**: app có được hiển thị cảnh báo dị ứng/chay không, với câu miễn trừ nào ("Không thay cho việc đọc nhãn")? Có cần xem xét pháp lý/store (nhóm ứng dụng y tế)? (p07-1, p07-2)
2. **Quyền riêng tư**: gửi `diet` và `allergens` cho Claude qua máy chủ cùng đường hiện gửi mục tiêu: có chấp nhận? Chúng không gửi tới OFF (chỉ gửi mã vạch). (p07-2, p07-5)
3. **`LABEL_SCHEMA` thêm trường `animal`/`unsure`** (cờ có cấu trúc) hay chỉ chuẩn hóa chuỗi `flags`? Máy chủ proxy có chặn thuộc tính lạ không? (p07-5)
4. **Dịch vụ phụ thuộc OFF**: chấp nhận dùng `ingredients_analysis_tags` làm nguồn chính cho mã vạch dù dữ liệu cộng đồng? Có thêm `labels_tags` ngay lần này?
5. **Ai duyệt số dinh dưỡng và nhãn `diet` của các món mới** (p07-4)? Cần người có chuyên môn, và người thứ hai kiểm bảng gán.
6. **Phạm vi dị ứng**: 5 nhóm (sữa, trứng, đậu phộng, gluten, hải sản) đủ chưa? Hạt cây, đậu nành, mè thường cần thêm; thêm vào enum sau này vẫn cộng thêm được (không đổi định dạng).
7. **Hành vi "chụp là lưu"** (p07-9 mục 3): có xem xét đổi thành "xem rồi lưu"? Ảnh hưởng nhiều flow Maestro và `FEATURES.md`.
8. **Thứ tự làm**: p07-6 (che bảng) nên đi cùng p05-4; p07-1 nên đi sau lưới chặn rating (p01-4/p02-3) để cùng đụng `nutritionAi.ts` một lần.

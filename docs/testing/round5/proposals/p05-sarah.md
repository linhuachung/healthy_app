# p05 - Đề xuất cải tiến từ u05 (Sarah, 31 tuổi, người Úc ở TP.HCM, không đọc được tiếng Việt, dùng English, tập 3 buổi/tuần, ăn ngoài nhiều)

Người viết: p05 (kỹ sư sản phẩm, đại diện người dùng tiếng Anh). Nguồn: `docs/testing/round5/users/u05-sarah.md`; ảnh đã xem: `D:/dev/ux5/shots/emulator-5556/201251-u05-01.png` (splash), `201443-u05-15.png` (meal details), `201757-u05-38.png` và `201805-u05-39.png` (kết quả barcode); mã `src/`, `src/i18n/en.ts` (đọc toàn bộ), `src/infra/ai/prompts.ts`, `e2e/mock-server.mjs`; đề xuất p01, p02, p03 (đã có, ghi "gộp" bên dưới). Không sửa mã, không dùng giả lập.

## 0. Tóm tắt

Điểm tốt thật: tiếng Anh của app phần lớn tự nhiên (Workout, lỗi mạng, cảnh báo y tế), đổi ngôn ngữ tức thì, số và ngày theo kiểu Anh đúng (`src/i18n/format.ts`: `enNumber` dùng `.` thập phân và `,` nghìn; `en.today` "Friday, 18 Dec"). Không có lỗi chặn người dùng.

Phần thật cần làm, theo giá trị:

1. **Lần mở đầu luôn là tiếng Việt** (`DEFAULT_SETTINGS.lang = 'vi'`, `settings.ts:30`; không có chỗ nào đọc ngôn ngữ máy). Người nước ngoài phải đoán icon Cài đặt. Sửa rẻ, giá trị cao với mọi người không đọc được tiếng Việt (p05-1, p05-7).
2. **Prompt cho Claude ở chế độ English vẫn chứa ví dụ tiếng Việt** ("Nhiều protein, ít đường.", "Có sữa", "Sườn nướng"). Câu dặn ngôn ngữ nằm cuối nên đa số sẽ đúng, nhưng ví dụ tiếng Việt là rủi ro rò rỉ thật với Claude thật (p05-2). Phần "chữ Việt trong nội dung AI" trong báo cáo (u05-10, u05-11) là **do mock**, không phải lỗi app.
3. **Tên sản phẩm barcode bị lặp** "Nutella, Ferrero, Nutella": lỗi dữ liệu thật ở `domain/label/product.ts:26` (p05-3).
4. Bảng nhập gram che nội dung: gộp với p01-8 / p02-9, chỉ bổ sung góc nhìn Sarah (p05-4); thêm gợi ý khẩu phần (p05-5).
5. Một loạt chữ tiếng Anh chưa chuẩn, có một lỗi số nhiều thật (`label.skipped`: "Only 1 photos") và câu nhắc iCloud trên Android (p05-6).
6. "Diary tiếng Việt cũ lộ phía sau màn bữa ăn": **không thể do state React** (xem p05-8), chưa xác minh nguyên nhân; đề xuất che bằng nền đặc và kiểm lại.
7. kg/lb: giá trị thấp so với chi phí; đề xuất hoãn (p05-10).

### Phân loại từng vấn đề của u05

| ID | Phân loại | Xác minh | Đề xuất |
|---|---|---|---|
| u05-1 | UX thật (thiếu tính năng nhỏ) | `settings.ts:30` mặc định `lang: 'vi'`; `parseSettings.ts:23` fallback `'vi'`; `repository.ts:54` đọc settings rỗng trả mặc định; không có import `I18nManager`/`Intl` nào trong `src/` ngoài `names.ts` (chỉ `toLocaleLowerCase('vi')`). Splash trống: `Shell.tsx:97-98` `ActivityIndicator` trên nền tối mặc định, ảnh `201251-u05-01` đúng là màn trống. | p05-1, p05-7 |
| u05-2 | Thiếu tính năng | Mọi số cân là kg: `en.ts:209,210,311,325,388`; domain `training/types.ts`, `body/body.ts`, `backup.ts` | p05-10 (hoãn) |
| u05-3 | Lỗi bố cục thật (nhiều khả năng), gộp | `LabelScreen.tsx:33,73-75`: `AddToDiarySheet` là anh em của `ScrollView`; `styles.page.paddingBottom: 24` (`:81`) nhỏ hơn chiều cao bảng (~550 px trong ảnh `201805-u05-39`, chữ "Ingredients" bị cắt đúng mép trên bảng). Mục "Ingredients" nằm sau bảng: `LabelResultView.tsx:93-97`. Khi người dùng vuốt mà nội dung "không đổi", khả năng cao là đã ở cuối vùng cuộn nhưng cuối vùng cuộn vẫn bị bảng đè lên 1 phần. **Chưa xác minh trên máy** | gộp p01-8, p02-9 -> p05-4 |
| u05-4 | Lỗi dữ liệu thật + chữ | `domain/label/product.ts:26`: `[product_name, brands].filter(Boolean).join(', ')`. Open Food Facts trả `brands` kiểu "Ferrero,Nutella" nên ra "Nutella, Ferrero,Nutella". Cũng đi vào tên bữa: `nutritionAi.ts:41`, `portion.ts:20` | p05-3 |
| u05-5 | UX | `AddToDiarySheet.tsx:41` `Field big` không placeholder, không chip; Open Food Facts có `serving_quantity` nhưng `openFoodFacts.ts:12` không xin trường đó | p05-5 |
| u05-6 | Tiếng Anh chưa tự nhiên | `en.ts:49` `perTick: 1 tick = N kcal`; `en.ts:38` `perCell: 1 block = 5 g`; vi `vi.ts:42,56` là "1 ô = 5 g", "1 vạch = N kcal" | p05-6 (gộp p02-10 phần "1 vạch/1 ô") |
| u05-7 | Tiếng Anh chưa tự nhiên (nhỏ) | `Suggestions.tsx:39-48`: mỗi lựa chọn là một combo nhiều món cộng tổng, nhưng chữ `en.ts:301` không nói "combo"; tiêu đề nút "What should I eat?" là ổn (vi "Ăn gì tiếp?" khác ý, chấp nhận) | p05-6 |
| u05-8 | Chữ khó hiểu | `en.ts:39-42`; `AccuracyCard` | p05-6; gộp p03-7, p02-10 |
| u05-9 | **Do môi trường test** (mock) + một việc kiểm | Dòng ghép ở `DishCard.tsx:44-45`: `t.meal.about(...)` (nhãn tiếng Anh theo ngôn ngữ) + `: ${d.ingredients.join(', ')}` (nguyên liệu từ AI). Chữ "nguyên liệu" đến từ `e2e/mock-server.mjs:10`. App **không** tự ghép chữ Việt. Với Claude thật + English prompt, nguyên liệu sẽ ra tiếng Anh (xem p05-2). Dữ liệu cũ lưu bằng tiếng Việt vẫn hiện tiếng Việt khi đổi sang English: thiết kế, đã có chú thích `en.ts:362` "Saved dishes keep the language they were captured in." | không cần sửa (p05-2 giảm rủi ro) |
| u05-10 | Do môi trường test | chip "Change to": `mock-server.mjs:10` `alternatives: ['Món khác A', 'Món khác B']`; gợi ý từ lịch sử `learning.ts` giữ tên đã lưu | không |
| u05-11 | Một nửa môi trường test, một nửa thật | Chữ Việt: mock (`mock-server.mjs:20`). Thật: prompt có ví dụ tiếng Việt (`prompts.ts:63`, `:65`). Rating "Often" cho Nutella 56,3 g đường: lỗi nội dung thật, đã có ở p01-4, p02-3 | p05-2; gộp p01-4, p02-3 |
| u05-12 | UX (đã có) | `workoutDevice.ts:25` xin quyền ngay khi bắt đầu nghỉ; dấu "ui tool còn liệt kê hộp cũ" là hiện tượng của công cụ test | gộp p01-6 |
| u05-13 | Không phải lỗi | `WorkoutScreen.tsx:94` `Math.floor((now - startedAt)/60000)`, `useNow(500)` (`:43`): làm tròn xuống, "0 min" cho 59 giây đầu là đúng. Chênh với timer nghỉ là do Sarah đo đồng hồ nghỉ khởi động sau khi tick set (bắt đầu buổi tập sớm hơn nên số phút lớn hơn, không nhỏ hơn). Không thấy bằng chứng lệch. "1 sets": `en.ts:198` đã xử lý số ít (`total === 1`), `plural()` ở `en.ts:231,232` | gộp p01-9 (chỉ phần Math.floor, không bắt buộc) |
| u05-14 | UX (nhỏ) | `WorkoutScreen.tsx:77-84` `swapExercise` xoay vòng `nextOption` (`session.ts:132`) nên bấm lần nữa sẽ sang bài khác; chỉ có khi `count === 0` (`ExerciseCard.tsx:101`) nên không mất dữ liệu; thiếu phản hồi "đã đổi sang X" | p05-9 |
| u05-15 | Sót bản địa hoá thật | `en.ts:349` (và vi `vi.ts:357`) nhắc "iCloud Drive or Google Drive" trên cả hai nền tảng | p05-6 |
| u05-16 | UX (đã có) | lưu mã/địa chỉ không báo; `ConnectionCard.tsx` | gộp p01-3, p03-4 (cùng kiểu "Đã lưu"); thêm dòng English ở danh sách chữ |
| u05-17 | Do môi trường test (một phần) | `Shell.tsx:92-94` đã có `KeyboardAvoidingView behavior="padding"` trên Android; `settings-keyboard.yaml` đã có flow | gộp p02-2 |
| u05-18 | Chưa xác minh nguyên nhân (không phải state React) | xem p05-8 | p05-8 |

## Danh sách đề xuất (sắp theo giá trị)

| ID | Ưu tiên | Công sức | Tóm tắt |
|---|---|---|---|
| p05-1 | P1 | M | Lần mở đầu theo ngôn ngữ máy (không thư viện mới) |
| p05-2 | P1 | S | Prompt English không còn ví dụ tiếng Việt; thêm test |
| p05-3 | P1 | S | Tên sản phẩm barcode: "Nutella (Ferrero)" |
| p05-4 | P1 | S | Bảng nhập gram không che "Ingredients" (gộp p01-8, p02-9) |
| p05-5 | P2 | S | Gợi ý khẩu phần: điền sẵn từ Open Food Facts + chip 30/50/100 g |
| p05-6 | P2 | S | Sửa chữ English (tick, block, accuracy, combo, backup theo nền tảng, "1 photos") |
| p05-7 | P2 | S | Thẻ Ngôn ngữ lên đầu Cài đặt, nhãn song ngữ |
| p05-8 | P2 | S | Màn bữa ăn nền đặc; tái hiện lại bóng Diary cũ |
| p05-9 | P3 | S | Đổi bài: nói rõ đã đổi sang bài gì |
| p05-10 | P3 | L | Đơn vị kg/lb: hoãn, ghi cách làm nếu cần |

---

## p05-1: Lần mở đầu theo ngôn ngữ máy

- **Liên quan**: u05-1. Không trùng p01-p04.
- **Vấn đề**: máy để tiếng Anh nhưng app mở bằng tiếng Việt; Sarah phải đoán icon Cài đặt rồi chạm "English" (2 bước, chỉ vì may mắn có icon). Người dùng nước ngoài không biết tìm gì.
- **Nguyên nhân gốc**: `DEFAULT_SETTINGS.lang = 'vi'` (`src/domain/settings/settings.ts:30`); `loadSettings` trả mặc định khi chưa có gì (`src/infra/storage/repository.ts:54`); `parseSettings.ts:23` cũng rơi về `'vi'`. Không đọc locale hệ thống ở đâu.
- **Thay đổi đề xuất**:
  1. Thêm hàm thuần `pickLang(tag: string | undefined): Lang` trong `src/domain/settings/` (không dính RN): tag bắt đầu bằng `vi` (`vi`, `vi-VN`, `vi_VN`) thì `'vi'`, mọi thứ khác thì `'en'`, không đọc được thì `'vi'` (giữ hành vi hiện tại khi không biết).
  2. Thêm `src/infra/device/locale.ts` đọc tag máy **không cần thư viện mới**: `I18nManager.getConstants().localeIdentifier` của React Native (có trên Android và iOS, trả dạng `en_AU`/`vi_VN`); nếu rỗng thì `Intl.DateTimeFormat().resolvedOptions().locale` trong `try/catch` (Hermes có Intl trên RN 0.88; chỉ dùng làm dự phòng). Không dùng `Intl` để định dạng số/ngày (giữ `format.ts`, để hai nền tảng cho cùng kết quả).
  3. `repository.loadSettings`: chỉ khi **không có trường `lang` trong dữ liệu đã lưu** (người dùng mới, hoặc bản lưu cũ trước khi có `lang`) thì mặc định `lang = pickLang(tag)`; đã có `lang` thì giữ nguyên. Người dùng cũ không bị đổi ngôn ngữ vì họ đã có trường `lang`? Cần kiểm: bản lưu cũ có thể thiếu trường này (`parseSettings` cho phép thiếu). Với người cũ thiếu trường thì mặc định `vi` như hiện nay: phân biệt bằng "có key settings trong kho lưu" (đã có dữ liệu) so với "chưa có gì" (cài mới). Chỉ cài mới mới theo máy.
  4. Lưu lựa chọn sau lần mở đầu (ghi `settings` ngay khi `ready` nếu chọn theo máy) để lần sau không đổi theo máy nữa.
  5. `docs/FEATURES.md` thêm dòng: "Lần mở đầu: ngôn ngữ theo máy (vi nếu máy tiếng Việt, ngược lại English)".
- **Phương án khác**: (a) hỏi ở màn chào đầu: thêm một bước cho mọi người, đa số người dùng Việt không cần; (b) luôn Việt + nút ngôn ngữ trên màn Nhật ký: bẩn giao diện; (c) cài `react-native-localize`: thêm native module để làm việc mà API sẵn có làm được. Không chọn.
- **File sẽ sửa**: `src/domain/settings/settings.ts` (hoặc file mới `lang.ts`), `src/infra/device/locale.ts` (mới), `src/infra/storage/repository.ts`, `src/services/*` (nối locale vào repository nếu qua dịch vụ), `docs/FEATURES.md`, `test/` (test mới).
- **Công sức**: M (mã S, nhưng flow Maestro cần chỉnh, xem Rủi ro).
- **Rủi ro**: (1) **Toàn bộ flow Maestro đang giả định tiếng Việt trên giả lập có thể để tiếng Anh**; cài mới theo máy sẽ chuyển flow sang English. Phải ép: `setup.yaml` mỗi thư mục seed `lang: 'vi'` (đã có `seed-data.sh`) hoặc đặt locale giả lập `vi-VN` trong `run-flows.sh`. (2) Dữ liệu cũ: không đổi (chỉ khi chưa có settings đã lưu). (3) Sao lưu: không đụng định dạng. (4) iOS: `CFBundleLocalizations` không ảnh hưởng đường đọc này. (5) Đọc đồng bộ lúc khởi động, không quyền.
- **Cách kiểm**: test đơn vị `pickLang` (`vi`, `vi-VN`, `vi_VN`, `en_AU`, `ko-KR`, `''`, `undefined`); test `repository.loadSettings` với kho trống (theo máy) so với kho có settings cũ không `lang` (giữ `vi`) so với đã có `lang: 'en'`. Maestro: thêm `shell/first-launch-english.yaml` (seed không có settings, locale giả lập `en-US`, `assertVisible: "Today"`... không có chữ đó: dùng chữ tab `Diary`); sửa `setup.yaml` các thư mục để ép `vi` nếu cần.
- **Ưu tiên**: P1. **Cần phòng IT quyết**: có, hai việc: (a) ngôn ngữ ngoài vi/en rơi về en (đề xuất) hay vi; (b) cách ép locale cho flow.

## p05-2: Prompt English không còn ví dụ tiếng Việt

- **Liên quan**: u05-9, u05-10, u05-11 (phần thật). Gộp ý với p01-4/p02-3 (nhận xét nhãn) nhưng khác chỗ sửa.
- **Vấn đề**: Sarah thấy "Nhiều protein, ít đường." và "Có sữa"; ở bản test là do mock. Nhưng prompt thật cũng đủ rủi ro: khi `lang = 'en'` câu hướng dẫn vẫn là tiếng Việt và mang ví dụ tiếng Việt ngay trong phần dặn: `rating()` có `(ví dụ "Nhiều protein, ít đường.")` (`prompts.ts:63`) và flags `(ví dụ "Có thêm đường", "Có sữa", "Nhiều natri")` (`prompts.ts:65`); `dishesPrompt` có `(ví dụ "Sườn nướng", không ghi chung "Thịt")` và `ingredients = nguyên liệu chính, dùng từ đi chợ hay nói` (`:19-20`). Câu dặn ngôn ngữ (`VOICE.en`, `:8`) nằm **cuối**, nên thường thắng, nhưng ví dụ cụ thể trong cùng prompt là thứ mô hình hay bám theo nhất, nhất là với `flags` và `reasons` ngắn.
- **Nguyên nhân gốc**: ví dụ nằm trong thân prompt dùng chung cho cả hai ngôn ngữ, chỉ `VOICE[lang]` và `strings[lang].goal` đổi theo ngôn ngữ.
- **Thay đổi đề xuất**:
  1. Đưa các ví dụ vào bảng theo ngôn ngữ như `VOICE`: `EXAMPLES: Record<Lang, { dish: string; summary: string; flags: string; ingredients: string }>`.
     - vi giữ nguyên: dish `"Sườn nướng"` / `"Thịt"`; summary `"Nhiều protein, ít đường."`; flags `"Có thêm đường", "Có sữa", "Nhiều natri"`; ingredients `dùng từ đi chợ hay nói`.
     - en: dish `"Grilled pork chop"` (not just `"Meat"`); summary `"High protein, low sugar."`; flags `"Added sugar", "Contains milk", "High sodium"`; ingredients `plain everyday grocery words`.
  2. Phần cố định còn lại của prompt giữ tiếng Việt (không đổi hành vi, không làm lệch golden quá nhiều) **nhưng** với `lang = 'en'` thêm một dòng đầu: `The user reads English. Every text field you return (names, ingredients, summary, reasons, flags) must be English.` để câu dặn không chỉ nằm cuối. `VOICE.en` giữ.
  3. Cập nhật `test/fixtures/prompts.golden.json` (chạy lại bước ghi golden, kiểm diff bằng mắt).
- **Phương án khác**: viết lại toàn bộ prompt song ngữ: gấp đôi bảo trì, golden phình; không chọn. Chỉ để `VOICE` như hiện tại: giữ rủi ro rò rỉ; không chọn.
- **File sẽ sửa**: `src/infra/ai/prompts.ts`, `test/fixtures/prompts.golden.json`, `test/prompts.test.mjs`.
- **Công sức**: S.
- **Rủi ro**: đổi prompt vi phải giữ nguyên **từng chữ** (golden vi không đổi); đổi prompt en chỉ ảnh hưởng người dùng English. Không đụng dữ liệu đã lưu, sao lưu, native. Cần một lần thử Claude thật (1 ảnh phở, 1 mã vạch) ở chế độ English và đọc kết quả bằng mắt.
- **Cách kiểm**: `prompts.test.mjs` thêm: với `lang='en'`, prompt **không** chứa các chuỗi ví dụ tiếng Việt (`Sườn nướng`, `Nhiều protein`, `Có sữa`) và có dòng "The user reads English"; với `lang='vi'` golden không đổi. Kiểm tay: ảnh Nutella, English: `summary`, `reasons`, `flags`, `ingredients` đều tiếng Anh.
- **Ưu tiên**: P1. **Cần phòng IT quyết**: không.

## p05-3: Tên sản phẩm barcode: "Nutella (Ferrero)"

- **Liên quan**: u05-4. Không trùng.
- **Vấn đề**: ảnh `201757-u05-38`: "Nutella, Ferrero, Nutella". Tên này còn vào nhật ký (tên bữa "Nutella, Ferrero, Nutella").
- **Nguyên nhân gốc**: `src/domain/label/product.ts:26` nối `product_name` và `brands` bằng ", "; `brands` của Open Food Facts là chuỗi phân cách phẩy và hay chứa cả tên sản phẩm ("Ferrero,Nutella"), không có khử trùng.
- **Thay đổi đề xuất**: hàm thuần `productTitle(name, brands)` trong `domain/label/product.ts`:
  1. Tách `brands` theo `,`, trim, bỏ rỗng; bỏ thương hiệu đã nằm trong tên (so khớp không phân biệt hoa thường, đã chuẩn hoá NFC), bỏ trùng nhau.
  2. Còn thương hiệu: lấy cái đầu, ra `Nutella (Ferrero)`; hết thương hiệu: chỉ `Nutella`; không có tên: dùng thương hiệu; cả hai rỗng: `''` (UI đã rơi về `t.label.product`).
  3. Giữ giới hạn 80 + 40 ký tự.
- **Phương án khác**: chỉ lấy `product_name`: mất tên hãng khi tên chung chung ("Chocolate spread"). Không chọn.
- **File sẽ sửa**: `src/domain/label/product.ts`, `test/label.test.mjs`.
- **Công sức**: S.
- **Rủi ro**: tên sản phẩm cũ đã lưu trong nhật ký giữ nguyên (không migrate). Không đụng sao lưu.
- **Cách kiểm**: `label.test.mjs`: ("Nutella","Ferrero,Nutella") -> "Nutella (Ferrero)"; ("Kinder Bueno","Kinder") -> "Kinder Bueno"; ("", "Ferrero") -> "Ferrero"; ("Oat milk", "") -> "Oat milk"; thương hiệu hoa thường lẫn. Maestro `label/barcode-typed.yaml` (mã Nutella dùng mock: nếu mock trả tên cố định thì thêm một sản phẩm mock có `brands` lặp tên).
- **Ưu tiên**: P1. **Cần phòng IT quyết**: không.

## p05-4: Bảng nhập gram không che "Ingredients" (gộp p01-8, p02-9)

- **Liên quan**: u05-3. **Gộp với p01-8 và p02-9** (cùng nguyên nhân gốc `LabelScreen.tsx:73-75` và `paddingBottom: 24`). Chỉ bổ sung góc nhìn Sarah.
- **Góc nhìn bổ sung**:
  1. Với Sarah (ăn ngoài, mua đồ gói), **danh sách thành phần chính là lý do quét nhãn**; không đọc được nó là mất nửa giá trị màn hình. Nên mục này đáng P1, không phải P2.
  2. Báo cáo nói đã vuốt mà nội dung không đổi: trong ảnh `201805-u05-39` giống hệt `201757-u05-38`, nên nội dung đã ở cuối vùng cuộn. Cách sửa `paddingBottom = chiều cao bảng + 24` (đo `onLayout`) giải quyết đúng việc này. Nếu thực tế bảng nằm **đè** lên `ScrollView` (như p01-8 và p02-9 mô tả) thì sửa này cũng đủ; nếu nó nằm cạnh (flex column) thì cần xem vì sao vùng cuộn dừng ở mép bảng: cần một lần xem bằng `adb` (không dùng giả lập ở bước này, ghi cho người sửa).
  3. Thêm bước kiểm: sau sửa, `assertVisible: "Ingredients"` **và** một dòng thành phần (mock đang trả `Sữa, Men`, `mock-server.mjs:20`) khi bảng đang hiện.
- **File sẽ sửa**: như p01-8 (`LabelScreen.tsx`, `AddToDiarySheet.tsx`). **Công sức** S. **Ưu tiên** P1 (nâng từ P2 của p01/p02). **Cần phòng IT quyết**: không.

## p05-5: Gợi ý khẩu phần khi thêm sản phẩm vào nhật ký

- **Liên quan**: u05-5. Không trùng.
- **Vấn đề**: ô "How much did you have? (g or ml)" trống, nút "Add to diary" xám cho tới khi gõ; người dùng phải biết trước 1 muỗng Nutella là bao nhiêu gram.
- **Nguyên nhân gốc**: `AddToDiarySheet.tsx:41` `Field big` không `placeholder`, không chip; `openFoodFacts.ts:12` chỉ xin `product_name,brands,ingredients_text,allergens_tags,nutriments`, thiếu `serving_quantity`/`serving_size`.
- **Thay đổi đề xuất**:
  1. Thêm `serving_quantity` vào `fields` (`openFoodFacts.ts:12`) và vào `parseProduct` (số gram, 1–2000, bỏ nếu không hợp lệ); đưa qua `LabelResult` thành `servingGrams?: number` (chỉ cho đường barcode).
  2. Bảng: hàng chip nhanh phía trên ô nhập: nếu có `servingGrams`: chip `1 serving (15 g)` (vi `1 khẩu phần (15 g)`) bấm điền 15; luôn có `30 g`, `50 g`, `100 g`. Bấm chip chỉ điền số vào ô, vẫn sửa được; không tự thêm vào nhật ký.
  3. Placeholder ô: `e.g. 30` (vi `ví dụ 30`).
  4. Chip dùng `Chip` có sẵn trong `ui/components`; chiều cao bảng tăng ~44 px, nên làm cùng p05-4.
- **Phương án khác**: điền sẵn 100 g: dễ bấm "Add" nhầm, ghi sai lệch rất lớn (Nutella 100 g = 539 kcal). Không chọn.
- **File sẽ sửa**: `src/infra/barcode/openFoodFacts.ts`, `src/domain/label/product.ts`, `src/domain/label/types.ts`, `src/features/label/AddToDiarySheet.tsx`, `src/i18n/vi.ts`, `en.ts` (`label.serving: (g) => \`1 serving (${g} g)\``, `label.eatenHint: 'e.g. 30'`), `test/label.test.mjs`.
- **Công sức**: S.
- **Rủi ro**: `LabelResult` có thêm trường tuỳ chọn: bản lưu và sao lưu không chứa `LabelResult` (chỉ `Meal`), nên không đổi định dạng. Chip làm bảng cao hơn, ép làm kèm p05-4.
- **Cách kiểm**: test `parseProduct` có/không `serving_quantity` (cả chuỗi "15", "15 g", số âm). Maestro `label/gram-input.yaml`: bấm chip `30 g`, kiểm "Add to diary" bật.
- **Ưu tiên**: P2. **Cần phòng IT quyết**: không.

## p05-6: Sửa chữ English (và vi tương ứng)

- **Liên quan**: u05-6, u05-7, u05-8, u05-15, u05-16. Gộp ý với p02-10 (chữ "1 vạch/1 ô"), p03-7 (thẻ "App đoán đúng"), p01-3/p03-4 ("Đã lưu"): **người viết bản vi của các đề xuất kia phải dùng bảng này để bản English khớp**.
- **Vấn đề**: chữ English còn cứng hoặc sai ở các chỗ liệt kê ở mục "Danh sách chữ tiếng Anh nên sửa" (cuối file). Nặng nhất: (1) `label.skipped` sai số nhiều ("Only 1 photos"); (2) nhắc iCloud Drive trên Android; (3) "tick" và "block" là từ lạ với người ngoài; (4) thẻ accuracy khó hiểu; (5) gợi ý "What should I eat?" không nói mỗi dòng là combo; (6) tên món Việt cho người nước ngoài không có giải thích (com tam, bun cha).
- **Nguyên nhân gốc**: viết thẳng từ bản vi: `en.ts:49` `perTick`, `en.ts:41` `accuracyDetail` dịch sát chữ; `en.ts:141` ghép số bằng chữ "photos" cố định; `en.ts:349`/`vi.ts:357` một câu cho cả hai nền tảng.
- **Thay đổi đề xuất**:
  1. Sửa các key trong bảng cuối file (cả `vi.ts` khi cần để giữ kiểu `Strings` khớp).
  2. Backup theo nền tảng: thêm hai key `backup.helpIos`, `backup.helpAndroid` thay `backup.help`; `BackupCard.tsx` chọn bằng `Platform.OS`. Vi: iOS "Nên lưu vào iCloud Drive hoặc Files", Android "Nên lưu vào Google Drive hoặc thư mục Tải xuống". (Dùng `Platform` ở `features`, không phạm luật lớp.)
  3. `label.skipped` dùng `plural()` như `en.ts:231`.
  4. Không đổi chữ khoá trong flow Maestro mà không cập nhật flow: kiểm bằng `grep` các chuỗi cũ trong `e2e/flows/**` (xem Cách kiểm).
- **Phương án khác**: bỏ hẳn chú thích "1 tick = N kcal": thông tin này hữu ích để Sarah hiểu vòng; chỉ đổi chữ. Bỏ cả "1 block = 5 g": block chỉ có ở cột protein; giữ, đổi chữ.
- **File sẽ sửa**: `src/i18n/en.ts`, `src/i18n/vi.ts`, `src/features/settings/BackupCard.tsx`, `e2e/flows/**` (nếu có flow khớp chữ cũ).
- **Công sức**: S.
- **Rủi ro**: Maestro khớp chữ: chữ nào đổi thì flow đó vỡ, kiểm bằng grep trước. Không đụng dữ liệu, sao lưu (`backup.help` chỉ là chữ hiển thị), native.
- **Cách kiểm**: `grep` toàn `e2e/flows` cho từng chuỗi cũ ("1 tick", "named right", "Target 96%", "iCloud", "photos could be sent"); test mới `test/` (hoặc mở rộng `trainingFormat.test.mjs`) cho `en.label.skipped(1, 1)` = "Only 1 photo could be sent here; 1 not read." và `(2,1)` dùng "photos"; flow `shell/restore-english.yaml` vẫn chạy.
- **Ưu tiên**: P2. **Cần phòng IT quyết**: không.

## p05-7: Ngôn ngữ dễ thấy cho người không đọc được tiếng Việt

- **Liên quan**: u05-1 (bổ sung cho p05-1 khi máy tiếng Việt nhưng người dùng cần English, hoặc người đã lỡ vào Việt). Không trùng.
- **Vấn đề**: nút ngôn ngữ nằm thẻ thứ hai của Cài đặt; nhãn thẻ chỉ có tiếng của ngôn ngữ hiện tại ("Ngôn ngữ"). Sarah tìm ra nhờ icon thanh trượt và nút "English" luôn hiển thị bằng đúng tên nó, tức là thiết kế đang cứu cô.
- **Nguyên nhân gốc**: `SettingsScreen.tsx` đặt thẻ ngôn ngữ sau thẻ khác (`AppearanceCard.tsx:19-27` là thẻ riêng).
- **Thay đổi đề xuất**:
  1. Đưa thẻ Ngôn ngữ lên **đầu** Cài đặt.
  2. Nhãn thẻ song ngữ cố định, không đổi theo ngôn ngữ: `Ngôn ngữ / Language` (đặt trong `AppearanceCard.tsx`, không qua `i18n` vì cố ý không đổi, giống tên nút "Tiếng Việt"/"English").
  3. Giữ nguyên hai nút. Không thêm nút ngôn ngữ ở Nhật ký (giữ màn chính gọn).
- **Phương án khác**: nút ngôn ngữ trên màn Nhật ký: xấu giao diện cho 95% người dùng; sau p05-1 nhu cầu thật còn rất nhỏ. Không chọn.
- **File sẽ sửa**: `src/features/settings/SettingsScreen.tsx`, `src/features/settings/AppearanceCard.tsx`.
- **Công sức**: S.
- **Rủi ro**: Maestro: flow nào cuộn đến thẻ Ngôn ngữ hoặc thẻ đứng trên nó có thể đổi vị trí; kiểm `settings-profile.yaml`, `settings-keyboard.yaml`, `restore-english.yaml`. Không đụng dữ liệu.
- **Cách kiểm**: flow mới `shell/language-first.yaml`: mở Cài đặt, thấy `Language` ngay không cuộn, bấm `English`, thấy `Settings`.
- **Ưu tiên**: P2. **Cần phòng IT quyết**: không.

## p05-8: Màn bữa ăn nền đặc; tái hiện bóng Diary cũ

- **Liên quan**: u05-18. Không trùng.
- **Vấn đề**: ảnh `201443-u05-15`: phía sau tiêu đề "Meal at 8:14 PM" thấy mờ vòng đồng hồ Diary **tiếng Việt** ("kcal còn lại", "1 vạch = 28 kcal", "0 / 2.200") dù app đang English và mục tiêu là 2.100.
- **Phân tích**: các con số "2.200", "28 kcal" (2200/78) là **số của trạng thái cũ** (trước khi đặt 2.100 và đổi English). Trạng thái React hiện tại không thể sinh ra chúng (`DayDial.tsx:95` dùng `t.dial.perTick` theo ngôn ngữ hiện tại). Vậy đây là **hình cũ còn sót của lớp vẽ**, không phải lỗi dữ liệu hay i18n. Nguyên nhân khả dĩ: (a) màn Diary được giữ mount nhưng ẩn bằng `display: 'none'` (`Shell.tsx:84,106-142`) và lớp vẽ SVG của đồng hồ (react-native-svg) không bị giải phóng trên Android; (b) `MealScreen` không có nền: gốc là `<View style={{ flex: 1 }}>` (`MealScreen.tsx:56`), khi bữa không có ảnh (`:67`) phần đầu chỉ là khoảng trống `insets.top + 64`, nên bất cứ thứ gì phía sau đều lộ. **Chưa xác minh**; có thể chỉ xảy ra trên giả lập.
- **Thay đổi đề xuất**:
  1. Gốc `MealScreen`: `style={{ flex: 1, backgroundColor: c.bg }}`. Một dòng; che mọi thứ phía sau.
  2. Tái hiện trước khi kết luận: trên máy thật hoặc giả lập, đổi lang/mục tiêu, vào bữa không có ảnh và có ảnh, chụp liên tiếp `adb exec-out screencap` mỗi 100 ms trong 1 giây sau khi bấm. Nếu bóng còn sau khi có nền đặc thì cần tìm lớp SVG đang vẽ đè (khi đó: ngưng render `DayDial` khi `open` có giá trị, ví dụ `{!open ? <TodayScreen/> : null}` kèm giữ state cuộn: **cần phòng IT cân nhắc** vì các tab được giữ nguyên có chủ đích, `Shell.tsx:105`).
- **Phương án khác**: bỏ giữ mount cho tab Nhật ký: tốn render lại khi quay về, mất vị trí cuộn; chưa cần.
- **File sẽ sửa**: `src/features/diary/MealScreen.tsx` (một dòng); có thể `src/app/Shell.tsx` nếu cần.
- **Công sức**: S.
- **Rủi ro**: màu nền phải đúng `c.bg` cả sáng và tối (đã có trong theme). Không đụng dữ liệu, sao lưu, native.
- **Cách kiểm**: Maestro `meal/capture-edit-delete.yaml`: thêm `assertNotVisible: "kcal còn lại"` / `"kcal left"` khi ở màn bữa ăn (nếu hierarchy của Maestro thấy cả view bị che thì không bắt được, ghi chú; khi đó dựa vào ảnh chụp thủ công).
- **Ưu tiên**: P2. **Cần phòng IT quyết**: không.

## p05-9: Đổi bài nói rõ đã đổi sang bài nào

- **Liên quan**: u05-14. Không trùng (p01-9 chỉ bàn "Đổi bài biến mất sau khi tick").
- **Vấn đề**: bấm "Swap exercise" tên bài đổi ngay, không phản hồi, không biết bấm tiếp sẽ ra gì.
- **Nguyên nhân gốc**: `WorkoutScreen.tsx:77-84` chỉ `haptics.select()` và cập nhật; `swapExercise` xoay vòng (`session.ts:130-139`), tức đã tự "undo" bằng cách bấm tiếp nhưng không nói. Đổi bài chỉ khả dụng khi chưa tick set (`ExerciseCard.tsx:101`), nên **không mất dữ liệu**: thứ thiếu chỉ là thông tin.
- **Thay đổi đề xuất**: nút đổi thành một dòng phụ dưới nút, hiện trong lúc `count === 0`: en `Swapped to Dumbbell bench press. Tap again for another.` / vi `Đã đổi sang Tạ đơn đẩy ngực. Bấm nữa để đổi tiếp.` (chỉ hiện sau lần đổi đầu của bài đó trong buổi, mất khi tick set). Không thêm hộp chọn: danh sách lựa chọn ngắn (2-3), xoay vòng là đủ.
- **Phương án khác**: hộp chọn bài: thêm một màn cho thao tác hiếm; Undo toast: không có gì để hoàn tác.
- **File sẽ sửa**: `src/features/training/WorkoutScreen.tsx`, `ExerciseCard.tsx`, `src/i18n/vi.ts`, `en.ts`.
- **Công sức**: S.
- **Rủi ro**: thấp; trạng thái "vừa đổi" chỉ trong bộ nhớ, không lưu. Gộp ý với p01-9 nếu cùng sửa `ExerciseCard.tsx`.
- **Cách kiểm**: Maestro `training/set-entry.yaml` hoặc `plan-editor.yaml`: bấm "Swap exercise", `assertVisible: "Swapped to"`.
- **Ưu tiên**: P3. **Cần phòng IT quyết**: không.

## p05-10: Đơn vị kg/lb

- **Liên quan**: u05-2. Không trùng.
- **Vấn đề**: không có lb. Sarah dùng metric nên không bị ảnh hưởng; nhiều người nói tiếng Anh (Mỹ, một số tập gym ở Úc/Anh dùng lb/stone) sẽ cần.
- **Chi phí thực**: lớn hơn vẻ ngoài. Phải đổi ở (1) ô nhập và hiển thị kg của set tập (`ExerciseCard.tsx:72,80`, `SetInput`, `session.ts` điền sẵn, `progress.ts`: bước tăng tạ 2,5 kg sẽ thành 5 lb, "lên tạ" `advice.up`), (2) lịch sử `historyMeta` "720 kg total" (`en.ts:191`), (3) màn Cân nặng và hồ sơ (`en.ts:311,321,323,325,388`, `retarget`, biểu đồ), (4) validate giới hạn (kg 1.000, cân 25-350), (5) chữ trong vi/en. Kho lưu giữ **kg** (không migrate), chỉ chuyển ở rìa UI; làm tròn hai chiều (135 lb -> 61,2 kg -> 135,0 lb) phải test.
- **Thay đổi đề xuất (nếu IT chọn làm)**: trường tuỳ chọn `settings.units: 'kg' | 'lb'` (mặc định `kg`, `parseSettings` bỏ qua giá trị lạ nên bản cũ/ sao lưu cũ vẫn đọc được); hàm thuần `toDisplay(kg, units)`/`fromInput(value, units)` trong `domain/shared`; bước tăng tạ theo `units`. Mặc định theo p05-1: `lb` chỉ khi locale `en_US`; còn lại `kg`.
- **Phương án khác**: **hoãn** (đề xuất). Lý do: người dùng mục tiêu là người Việt và expat ở Việt Nam, nơi kg là chuẩn và đĩa tạ phòng gym tính kg; công sức L, rủi ro sai số ở dữ liệu tập (thứ người dùng tin nhất). Làm khi mở thị trường Mỹ.
- **File sẽ sửa (nếu làm)**: `domain/settings/*`, `domain/shared/numbers.ts`, `domain/training/{session,progress}.ts`, `domain/body/body.ts`, `features/training/*`, `features/body/*`, `features/settings/GoalCard.tsx`, `i18n/*`, `domain/backup/backup.ts` (thêm `units` tuỳ chọn).
- **Công sức**: L. **Rủi ro**: sao lưu (thêm trường tuỳ chọn, tương thích ngược; golden backup cần thêm một ca), sai số làm tròn. **Cách kiểm**: test đơn vị quy đổi hai chiều; `backup.golden.test.mjs`; Maestro `training/kg-prefill.yaml` thêm biến thể lb.
- **Ưu tiên**: P3. **Cần phòng IT quyết**: có (làm hay hoãn).

---

## Gộp với đề xuất của kỹ sư khác (không viết lại)

| Vấn đề u05 | Gộp với | Ghi chú góc Sarah |
|---|---|---|
| u05-11 rating "Often" cho Nutella (56,3 g đường) | p01-4, p02-3 | Với người ăn ngoài, đây là rủi ro tin cậy lớn nhất của màn quét nhãn; lưới kiểm phía app nên áp cả đường barcode |
| u05-12 hộp quyền thông báo không giải thích | p01-6 | Dòng giải thích cần bản English: `Allow notifications so the app can ping you when rest is over.` (đã có ở p01-6) |
| u05-16 lưu mã/địa chỉ không báo | p01-3, p03-4 | English: `Saved.` toast, và ô mã nên hiện `Code saved` ngay dưới nút, không phải cuộn |
| u05-13 "0 min" | p01-9 | Không phải lỗi, chỉ làm tròn xuống |
| u05-17 form nhảy bố cục | p02-2 | đã có flow `settings-keyboard.yaml` |

## Hiện tượng do môi trường test (không phải lỗi app)

- u05-9: "nguyên liệu" trong "Cooked, about 200 g: nguyên liệu": mock `e2e/mock-server.mjs:10` (`ingredients: ['nguyên liệu']`). Dòng được app ghép đúng (nhãn English + dữ liệu AI). Với Claude thật và `lang = 'en'`, `VOICE.en` yêu cầu tiếng Anh (`prompts.ts:8`); p05-2 giảm rủi ro rò rỉ từ ví dụ.
- u05-10: chip "Món khác A/B", tên "Cơm trắng", "Sườn nướng": mock `mock-server.mjs:10`.
- u05-11 (chữ Việt): "Nhiều protein, ít đường.", "10 g protein mỗi 100 g", "Ít đường", "Có sữa": mock `mock-server.mjs:20`. Nội dung rating "Often" ngược số liệu cũng là mock cố định; vấn đề thật (không kiểm chéo với số liệu) nằm ở p01-4/p02-3.
- u05-12: "công cụ `ui` còn liệt kê hộp thoại cũ vài lần": hiện tượng của công cụ test, không phải app.
- u05-13: chênh "0 min" so với timer nghỉ: đo lường của người thử; mã đúng (`Math.floor`).
- u05-17: tuổi nhập thành "3162": chạm lệch của công cụ test.
- Ảnh `201251-u05-01` (splash trống vài giây): lần mở đầu trên giả lập chậm (cold start, JS bundle debug); với bản release ngắn hơn nhiều. Chỉ thật ở chỗ nền tối trước khi `ready` (`Shell.tsx:97-98`), xem p03-9 (màn khởi động có chữ).
- Dấu "Meal at 8:14 PM": giờ thật của giả lập, đúng.

## Danh sách chữ tiếng Anh nên sửa

Key trong `src/i18n/en.ts` (số dòng hiện tại). Bản vi tương ứng chỉ sửa ở nơi ghi chú.

| Key (dòng) | Chuỗi cũ | Chuỗi mới | Lý do |
|---|---|---|---|
| `dial.perTick` (49) | `1 tick = ${n} kcal` | `1 mark = ${n} kcal` | "tick" là từ của dev; người dùng thấy vạch trên vòng |
| `today_.perCell` (38) | `1 block = 5 g` | `1 block = 5 g protein` | nói rõ đơn vị của cột nào |
| `today_.accuracy` (39) | `${percent}% named right` | `Names right: ${percent}%` | bớt kiểu báo cáo nội bộ (hoặc theo p03-7 nếu IT bỏ thẻ) |
| `today_.accuracyGoal` (40) | `Target 96%` | `Aim for 96%` | "Target" đã dùng cho kcal/protein |
| `today_.accuracyDetail` (41) | `${correct} of your last ${total} dishes needed no rename. Only accurate if you fix every mistake.` | `The app named ${correct} of your last ${total} dishes right. This stays honest only if you fix every wrong name.` | giải thích đo gì, bỏ câu lạ |
| `today_.accuracyEmpty` (42) | `Fix any wrong dish after each photo and the app will track how often it gets names right.` | `When a dish is named wrong, fix it. The app will then show how often it gets names right.` | tự nhiên hơn |
| `app.noKey` (18) | `Add your Claude API key to start snapping.` | `Add your Claude API key to start logging meals.` | "snapping" lạ |
| `label.skipped` (141) | `Only ${sent} photos could be sent here; ${skipped} not read.` | `Only ${plural(sent,'photo')} could be sent; ${skipped} not read.` (dạng: "Only 1 photo could be sent; 1 not read.") | sai số nhiều "1 photos"; cần import `plural` (đã có ở `en.ts:2`) |
| `label.unreadable` (139) | `Couldn't read the label. Try closer and sharper.` | `Couldn't read the label. Move closer and hold steady.` | |
| `label.eaten` (150) | `How much did you have? (g or ml)` | giữ; thêm placeholder `e.g. 30` (key mới `label.eatenHint`) | p05-5 |
| `label.serving` (key mới) | (chưa có) | `1 serving (${g} g)` / vi `1 khẩu phần (${g} g)` | p05-5 |
| `suggest.note` (301) | `Estimates for a typical serving. “I ate this” adds it to your diary; you can edit it.` | `Each option is a ready-made combo of typical servings. "I ate this" adds all of it to your diary, and you can edit it afterwards.` | u05-7: người dùng không biết mỗi dòng là combo |
| `suggest.more` (300) | `Show others` | `Show other options` | |
| `foods.com_tam` (306) | `Com tam with pork chop` | `Broken rice (com tam) with pork chop` | người nước ngoài không biết com tam |
| `foods.bun_cha` (306) | `Bun cha` | `Bun cha (grilled pork with noodles)` | như trên |
| `foods.banh_mi_egg` (306) | `Egg banh mi` | giữ | đã quen |
| `settings.activity` (389) | `['Mostly sitting', '1–3 workouts', '3–5 workouts', '6–7 workouts']` | `['Mostly sitting, no workouts', '1–3 workouts a week', '3–5 workouts a week', '6–7 workouts a week']` | thiếu "a week"; vi cũng nên kiểm `vi.ts` đã có "/ tuần" chưa |
| `backup.help` (349) | `... ideally in iCloud Drive or Google Drive. The API key is not included.` | tách thành `backup.helpIos`: `Save your diary, workouts and measurements to a file, ideally in iCloud Drive or Files. The API key is not included.` và `backup.helpAndroid`: `... ideally in Google Drive or your Downloads folder. The API key is not included.` | u05-15; `BackupCard.tsx` chọn bằng `Platform.OS`; vi (`vi.ts:357`) tách tương tự |
| `settings.keySaved`/`codeSaved` (366,379) | `Code saved in the secure store on this phone.` | `Code saved on this phone (secure storage).` | ngắn gọn; kèm toast `Saved` theo p01-3/p03-4 |
| `settings.languageNote` (362) | `Saved dishes keep the language they were captured in.` | giữ | đúng và đã giải thích |
| `train.swap` (222) | `Swap exercise` | giữ; thêm key `train.swapped: (name) => \`Swapped to ${name}. Tap again for another.\`` | p05-9 |
| `goal.lean` (15) | `Lean body` | giữ ở bước này; xem p01-2 (đổi tên mục tiêu) | khỏi trùng việc |

Không cần sửa (đã kiểm): số nhiều `plural()` ở `en.ts:231,232,352`; `app.recognized`, `meal.needCheck`, `meal.pending` (xét `n === 1`); `train.progress` (`1/1 set`); `kg` chỉ dùng cho metric. Định dạng: số `enNumber` (`2,100`, `62.5`), ngày `en.day` "18 Dec 2026", giờ `enClock` "8:14 PM" (12 giờ, hợp Úc/Mỹ; người Anh quen 24 giờ: bỏ qua, không đáng công sức).

## Câu hỏi cho phòng IT

1. p05-1: ngôn ngữ máy không phải vi/en (Hàn, Nhật, Trung...) thì mặc định English (đề xuất) hay giữ tiếng Việt?
2. p05-1: cách ép tiếng Việt cho flow Maestro: seed `lang: 'vi'` trong từng `setup.yaml`, hay đặt locale giả lập `vi-VN` trong `run-flows.sh`? Đề xuất seed, vì không phụ thuộc máy.
3. p05-1: "cài mới" nhận biết bằng "chưa có key settings trong kho lưu" có đủ chắc không? (bản lưu rất cũ không có `lang`)
4. p05-2: ai chạy thử 2-3 lần với Claude thật ở English (ảnh phở, ảnh cơm tấm, mã vạch Nutella) để chốt kết quả tiếng Anh trước khi đổi golden?
5. p05-4: có sẵn một lần xem bằng `adb` để biết bảng đè lên hay nằm cạnh `ScrollView` trước khi sửa `paddingBottom`?
6. p05-8: có cho phép đổi `Shell.tsx` giữ mount các tab (hiện giữ nguyên có chủ đích để không mất ảnh nhãn đang làm dở) nếu nền đặc không xoá được bóng Diary?
7. p05-10: hoãn kg/lb tới khi có kế hoạch cho thị trường Mỹ, hay làm ngay vì nó rẻ hơn khi dữ liệu còn ít?
8. Có chấp nhận thêm `serving_quantity` vào truy vấn Open Food Facts (thêm một trường vào URL, nhẹ) cho p05-5?

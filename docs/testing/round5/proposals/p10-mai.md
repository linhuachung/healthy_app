# p10 - Đề xuất từ góc nhìn cô Mai (u10, 45 tuổi, tiểu đường type 2, kiểm soát carb/đường)

Người viết: kỹ sư sản phẩm p10. Đầu vào: `users/u10-mai.md`, mã nguồn tại nhánh `feat/bare-react-native`, đề xuất p01 đến p08. Không sửa mã, không dùng giả lập; mọi số dòng được đọc trực tiếp từ mã.

## 0. Tóm tắt

Cô Mai chấm 4/10. Cô khen số liệu (carb cộng khớp, x0,5 cơm đúng) nhưng **không tin lời khuyên** đi kèm. Sau khi đối chiếu mã, các phát hiện chính:

1. **Nhận xét nhãn không xét bệnh nền, và còn tệ hơn: câu dặn Claude chỉ hỏi "clean/healthy cho người tập gym"** (`src/infra/ai/prompts.ts:61`). Chữ "Tốt - Dùng thường xuyên được." do **app tự in** (`LabelResultView.tsx:41-43`, `vi.ts:139`), nên với người tiểu đường nó đọc như lời khuyên y tế. Đây là rủi ro thật, không chỉ do mock.
2. **Lưới chặn p01-4 không bắt được Coca-Cola.** Ngưỡng của p01-4 lấy theo bảng đèn giao thông Anh (đường "cao" khi > 22,5 g/100 g). Coca có 10,9 g/100 ml, không chỉ số nào "cao", nên vẫn không bị hạ. p02-3 (đường >= 10) bắt được, nhưng chỉ ép `limit` với mục tiêu `cut`/`lean`; mục tiêu `maintain` chỉ được `ok`. Cần thêm luật "hồ sơ nước ngọt" (xem p10-1).
3. **Carb/đường theo phần đã ăn không hiện ở đâu** khi thêm sản phẩm quét. `AddToDiarySheet.tsx:41-48` chỉ in `+kcal` và `+protein`, dù `portionOf` và `per100.sugar` đã có sẵn.
4. **Carb có trong dữ liệu nhưng không dùng để quyết định gì**: `Dish extends Nutrition` có `carbs` (`meals/types.ts:9`), `Food` của "Ăn gì tiếp?" có `carbs` (`suggest.ts:7-17`), nhưng `Option` (`suggest.ts:68-72`) bỏ carb khi cộng và `Suggestions.tsx:25,40-52` không in.
5. Câu "Có bệnh nền thì hỏi bác sĩ" chỉ có ở `vi.ts:403` (`GoalCard.tsx:82`); không có ở quét nhãn, chụp món, gợi ý.
6. "Đổi mục tiêu" và "Nhập key" chỉ gọi `onSettings` (đổi tab), không có cơ chế cuộn tới mục: trang Cài đặt luôn mở ở đầu (`SettingsScreen.tsx:20-26`), thứ tự Targets, Giao diện, Kết nối, Mục tiêu, Mô hình. Đã có p02-4/p02-5 xử lý; bổ sung ở p10-8.

**Không đề xuất** thêm ô "tôi bị tiểu đường" (xem mục "Vì sao không có cờ bệnh" ở cuối). Thay vào đó: một mức carb/ngày và carb/bữa **tùy chọn do người dùng tự nhập**, không bao giờ do app suy ra.

| ID | Ưu tiên | Công sức | Tóm tắt |
|---|---|---|---|
| p10-1 | P0 | M | Lưới chặn nhận xét nhãn có luật "nước ngọt/đồ ngọt"; thay câu app tự in khi bị hạ; thêm dòng "Dựa trên số liệu" (gộp p01-4, p02-3, p07-8) |
| p10-2 | P1 | S | Hiện carb và đường theo phần đã nhập ở bảng thêm vào nhật ký (330 ml Coca = 36 g đường) |
| p10-3 | P1 | M | Mức carb/ngày và carb/bữa tùy chọn, người dùng tự nhập; "carb còn lại" ở trang chủ (gộp p04-2, p08-8) |
| p10-4 | P1 | M | Cảnh báo nhẹ khi một bữa vượt mức carb đã đặt (chụp món, quét nhãn, danh sách) |
| p10-5 | P1 | M | "Ăn gì tiếp?" hiện carb từng gợi ý và tôn trọng mức carb đã đặt |
| p10-6 | P1 | S | Câu lưu ý sức khỏe đặt đúng chỗ; nói thẳng "nhận xét này không xét bệnh nền" |
| p10-7 | P2 | S | Giải thích mục tiêu (1.370 kcal, 132 g protein) và nhắc bệnh nền cụ thể (gộp p04-8) |
| p10-8 | P2 | S | "Đổi mục tiêu" và "Nhập key" tới đúng mục; bàn phím không nhảy (gộp p02-2, p02-4, p02-5) |
| p10-9 | P3 | M | Khẩu phần theo chén/muỗng/lon bên cạnh gram: làm phần đóng gói trước, món Việt sau |
| p10-10 | P3 | S | Thẻ "App đoán đúng 100%" nói rõ đo gì; màn tối khi mở (gộp p01-7, p02-7) |

---

## p10-1. Lưới chặn nhận xét nhãn: bắt cả nước ngọt, thay câu app tự in, hiện "Dựa trên số liệu"

- **ID**: p10-1. **Vấn đề liên quan**: u10-1, u10-2, u10-8 (một phần), u10 mong muốn #2. **Gộp với p01-4, p02-3, p07-8**; riêng phần bổ sung dưới đây là góc nhìn của cô Mai.
- **Vấn đề (bằng chứng)**: `203242-u10-30` Coca "Tốt - Dùng thường xuyên được. Nhiều protein, ít đường." cạnh bảng đường 10,9 g, protein 0 g; `203315-u10-32` Nutella cùng câu, protein ghi 10 g trong khi bảng 6,3 g. Với người tiểu đường, đây là chữ **của app** nói "dùng thường xuyên được" về nước ngọt.
- **Nguyên nhân gốc**:
  1. `prompts.ts:61`: tiêu chí là "clean/healthy cho người có mục tiêu {goal} và đang tập gym". Không có chỗ nào trong câu dặn hay dữ liệu nói về carb/đường cho người cần kiểm soát.
  2. `parse.ts:14-18`: `rating` bất kỳ ngoài `good`/`limit` thành `ok`; không đối chiếu `per100`.
  3. `nutritionAi.ts:36-42` (`analyzeProduct`): ghi đè `per100` bằng số OFF nhưng giữ nguyên `rating/summary/reasons` của Claude.
  4. `LabelResultView.tsx:41-43`: câu kết luận ("Dùng thường xuyên được.") **do app ghép** trước `summary` của AI, nên một lần AI chấm sai thì app tự khẳng định.
  5. Ngưỡng p01-4 (đường > 22,5 g/100 g mới là "cao") không bắt được đồ uống ngọt 10,9 g/100 ml.
- **Thay đổi đề xuất** (làm sau hoặc cùng `domain/label/guard.ts` của p01-4/p02-3, một hàm thuần duy nhất):
  1. **Luật "hồ sơ đường thuần"** (bổ sung vào guard, áp với mọi mục tiêu, kể cả `maintain`): nếu `sugar >= 5` **và** `protein < 1` **và** `fat < 1` (đo trên 100 g hoặc 100 ml; bỏ qua nếu có giá trị -1) thì ép `limit`. Đây là nước ngọt, nước ép, trà sữa đóng chai, kẹo dẻ. Coca (10,9 / 0 / 0): `limit`. Sữa chua Hy Lạp (sugar 4, protein 10): không kích hoạt. Mốc 5 g/100 ml là mức thấp của thuế đồ uống có đường ở Anh (cần chuyên gia dinh dưỡng xác nhận, xem câu hỏi IT).
  2. Thêm vào luật p02-3 một điều: mọi mục tiêu (kể cả `maintain`) nếu `sugar >= 15` thì ép `limit` (Nutella đã bị bắt bởi chất béo bão hòa, nhưng một thanh kẹo ít béo thì không).
  3. **Khi guard hạ rating**: không in câu "Dùng thường xuyên được."; in câu dựng từ số, màu cảnh báo, ví dụ vi `Nhiều đường: 10,9 g trên 100 ml. Nên hạn chế.` / en `High in sugar: 10.9 g per 100 ml. Best limited.` Bỏ `summary` và `reasons` của AI (p02-3 mục 2 đã đề xuất).
  4. **Khi guard không hạ nhưng `summary`/`reasons` của AI chứa lời nói về số không có thật**: bỏ dòng đó. Kiểm đơn giản: (a) nếu dòng nhắc `protein` kèm một số khác `per100.protein` làm tròn thì bỏ; (b) nếu `sugar >= 5` và dòng khớp `/ít đường|không đường|low sugar|no sugar/i` thì bỏ (Nutella: "ít đường" bị bỏ cả khi rating chưa hạ).
  5. **Dòng "Dựa trên số liệu"** (mục (e) của yêu cầu): dưới câu kết luận, một dòng `text.caption` do **app dựng từ `per100`**, không do AI: vi `Dựa trên (mỗi 100 g/ml): đường 10,9 g, protein 0 g, natri 4 mg.` / en `Based on (per 100 g/ml): sugar 10.9 g, protein 0 g, sodium 4 mg.` Chọn tối đa 3 chỉ số nổi nhất theo thứ tự đường, chất béo bão hòa, natri, protein; bỏ chỉ số `-1`. Lý do: người dùng thấy ngay cơ sở của nhận xét và thấy được nhận xét **không phải ý kiến riêng của AI** mà bám vào số trên bảng.
  6. Dưới dòng này giữ `t.label.disclaimer` đã có (xem p10-6 để sửa chữ).
- **Phương án khác**: (a) chỉ sửa câu dặn Claude: không bảo đảm, và golden `prompts.golden.json` phải cập nhật; vẫn nên thêm một dòng dặn (p01-4 mục 4) như lớp thứ hai. (b) Dùng `nutriscore_grade` của OFF: Coca là "E" nên bắt được, nhưng thiếu cho nhiều sản phẩm và là điểm cho dân số chung, không phải cho người kiểm soát đường; chỉ nên là tín hiệu phụ (p02-3 đã nêu). (c) Hạ rating khi vượt mức carb người dùng đặt (p10-3): không chọn, vì rating này là của **sản phẩm trên 100 g**, còn mức carb là của **bữa**; để p10-4 xử lý theo phần ăn.
- **File sẽ sửa**: `src/domain/label/guard.ts` (mới theo p01-4/p02-3), `src/infra/ai/nutritionAi.ts`, `src/features/label/LabelResultView.tsx:41-50`, `src/i18n/vi.ts`, `en.ts` (khóa `label.guardSugar`, `label.basedOn`), `src/infra/ai/prompts.ts:58-67` (+ `test/fixtures/prompts.golden.json`).
- **Công sức**: M (cùng lúc với p01-4/p02-3; phần riêng của p10 là luật 1-2, bước 4 và bước 5, khoảng S).
- **Rủi ro**: không đổi định dạng lưu (`LabelResult` không được lưu). **Golden prompt** phải cập nhật nếu sửa `prompts.ts`. Rủi ro chính là **chính sách nội dung**: ngưỡng phải có người có chuyên môn duyệt, không được diễn đạt như chẩn đoán (chữ "Nên hạn chế" là mức hiện có). Quá khắt: sữa uống vị trái cây (protein 3, sugar 9) không kích hoạt luật 1 nhờ `protein >= 1`; nước dừa (sugar 5, protein 0) sẽ bị `limit`, chấp nhận được và nên ghi vào test.
- **Cách kiểm**: `test/label.test.mjs`: Coca (44 kcal, protein 0, sugar 10,9) với `lean`, `cut`, `maintain` đều `limit`; nước ép (sugar 9, protein 0,5, fat 0) `limit`; sữa chua (sugar 4, protein 10) giữ `good`; số -1 không kích hoạt; không bao giờ nâng; bước 4 bỏ "ít đường" khi sugar 56,3; câu dựng từ số dùng đúng dấu phẩy (`t.fmt`). Maestro: `label/barcode-typed.yaml` thêm `assertNotVisible: "Dùng thường xuyên được"` cho mã 5449000000996 **sau khi** mock được sửa để trả `good` có chủ đích cho mã đó (việc của QE), và `assertVisible: "Dựa trên"`.
- **Ưu tiên**: **P0** cho nhóm có bệnh nền (nếu IT đã xếp p01-4 là P1, xin nâng khi phát hành rộng, vì app tự in "Dùng thường xuyên được" lên nước ngọt). **Cần phòng IT quyết**: có (ngưỡng, chính sách nội dung sức khỏe).

---

## p10-2. Hiện carb và đường theo phần đã nhập khi thêm sản phẩm quét

- **ID**: p10-2. **Liên quan**: u10-6. Không trùng; **liên quan p05-4/p07-6 (bảng che nội dung)** nên chỉ thêm đúng một dòng chữ, không thêm hàng.
- **Vấn đề (bằng chứng)**: `203250-u10-31`: gõ 330 ml, bảng chỉ có "+145 kcal" và "+0 g protein". Cả lon Coca là ~36 g đường, con số cô Mai cần nhất.
- **Nguyên nhân gốc**: `AddToDiarySheet.tsx:41-48` in `+kcal` và `t.label.plusProtein`; `portionOf` (`portion.ts:8`) đã dùng được cho `carbs` và `sugar`. `mealFromLabel` (`portion.ts:16-34`) đã lưu `carbs` vào bữa, nên số carb **vào nhật ký đúng**, chỉ là người dùng không thấy trước.
- **Thay đổi đề xuất**:
  1. Cột phải của bảng: giữ `+145 kcal` (cỡ lớn), dòng dưới đổi từ `+0 g protein` thành **một dòng** `text.sub` cho phép xuống hàng: vi `+0 g protein, +35,9 g carb, trong đó đường 36 g` / en `+0 g protein, +35.9 g carbs (sugar 36 g)`. Lấy từ `portionOf(per100.protein|carbs|sugar, grams)`. Làm tròn hiển thị: số nguyên khi >= 10, một chữ số thập phân khi < 10 (tránh "35,9" cạnh "36").
  2. Nếu `sugar > carbs` (dữ liệu OFF lệch) thì chỉ hiện carb. Nếu `sugar` hoặc `carbs` là -1 thì bỏ phần đó; dòng `t.label.missing(...)` (`AddToDiarySheet.tsx:49`, đã có) vẫn báo thiếu carb.
  3. Nếu có mức carb (p10-3): thêm một dòng `text.caption` dưới thanh calo: vi `Carb cả ngày nếu thêm: 71 / 150 g` / en `Carbs for the day after adding: 71 / 150 g`. Không thêm thanh thứ hai (giữ chiều cao bảng).
  4. Không lưu đường vào bữa (`Dish` không có trường đường). Nếu muốn cộng đường cả ngày thì phải thêm trường vào `Dish`, đụng định dạng lưu: để P3, ghi trong câu hỏi IT.
- **Phương án khác**: (a) chip nhanh "1 lon 330 ml" khi OFF có `quantity`: hay nhưng thuộc p05-5. (b) Hiện đường cả ngày: cần đổi `Dish`, loại ở bước này. (c) Thanh Segments thứ hai cho carb: thêm ~50 dp chiều cao đúng chỗ p05-4/p07-6 đang cố giảm, loại.
- **File sẽ sửa**: `src/features/label/AddToDiarySheet.tsx`, `src/i18n/vi.ts`, `en.ts` (`label.plusMacros(protein, carbs, sugar)`), `src/features/label/LabelScreen.tsx` (truyền `carbsEaten`, `carbsTarget` nếu làm bước 3).
- **Công sức**: S.
- **Rủi ro**: không đổi định dạng lưu, không đổi native. Chiều cao bảng có thể tăng một dòng ở cỡ chữ 1,3: kiểm cùng lúc với p05-4. Bản dịch số thập phân phải qua `t.fmt` (dấu phẩy).
- **Cách kiểm**: test đơn vị cho một hàm nhỏ `portionLine(per100, grams)` ở `domain/label/portion.ts` (Coca 330 ml: carb 35,9, đường 36; sugar -1: bỏ phần đường; sugar > carbs: chỉ carb). Maestro: `label/gram-input.yaml` thêm `assertVisible: ".*g carb.*"` sau khi gõ số.
- **Ưu tiên**: P1. **Cần phòng IT quyết**: không.

---

## p10-3. Mức carb/ngày và carb/bữa tùy chọn, do người dùng tự nhập; "carb còn lại" ở trang chủ

- **ID**: p10-3. **Liên quan**: u10-3, u10-4, mong muốn #1. **Gộp và hoàn thiện p04-2, p08-8** (cùng trường `carbsTarget`); khác ở chỗ **không tự điền mức gợi ý**.
- **Vấn đề (bằng chứng)**: `202932-u10-04`: Cài đặt chỉ có Mục tiêu thể hình; `203200-u10-24`: trang chủ "35 g Carb" ở góc, không mốc, không "còn lại".
- **Nguyên nhân gốc**: `Settings` chỉ có `kcalTarget`, `proteinTarget` (`settings.ts:20-28`); `DayDial.tsx:96-118` in số carb/fat đã ăn không có đích.
- **Khác biệt so với p04-2 và vì sao quan trọng**: p04-2 điền sẵn `carbs = macroSplit(kcal, protein)` (với Mai: 1.370 kcal, 132 g protein, 66 kg: fat = max(25% x 1370 / 9 = 38, 0,8 x 66 = 53) = 53 g; carb = (1370 - 528 - 477) / 4 = **91 g/ngày**). Con số này hợp lý với người tập, nhưng với người tiểu đường nó đọc như "app bảo tôi ăn 91 g carb". Đề xuất: **với người dùng không tự đặt, ô để trống** và hiện số gợi ý của `macroSplit` chỉ như `placeholder` xám (không lưu, không tô màu, không dùng để cảnh báo) hoặc ẩn hẳn; giá trị chỉ có hiệu lực khi người dùng gõ hoặc bấm "Dùng số gợi ý". Với người tập macro như Tuấn, một chạm vẫn đủ.
- **Thay đổi đề xuất**:
  1. `Settings` thêm hai trường **tùy chọn** (không vào `DEFAULT_SETTINGS`): `carbsTarget?: number` (g/ngày, **dùng chung** với p04-2) và `carbsPerMeal?: number` (g/bữa, mới). Mỗi trường số nguyên 1 đến 1000, sai thì bỏ. Thêm `carbs: 1000` vào `MAX_TARGET` và dùng `parseTarget` (`targets.ts:48-55`).
  2. **Phải thêm cả vào `parseSettings.ts:19-27` và khối `settings` của `parseBackup` (`backup.ts:61-70`)**, nếu không khôi phục sao lưu làm rơi mất (đã nêu ở p04-2, p07-1). Bản cũ không có trường: không cần migrate.
  3. `GoalCard`: dưới hai ô Calo/Protein, nhóm thu gọn tiêu đề vi `Giới hạn carb (tùy chọn)` / en `Carb limits (optional)` gồm hai ô: vi `Carb mỗi bữa (g)` / en `Carbs per meal (g)` và vi `Carb mỗi ngày (g)` / en `Carbs per day (g)`. Chú thích `text.caption`: vi `Nhập theo lời bác sĩ hoặc chuyên gia dinh dưỡng của bạn. App không tự đặt mức này.` / en `Enter the figures from your doctor or dietitian. The app never sets these for you.` Nút `Bỏ giới hạn carb` / `Clear carb limits` đặt hai trường về `undefined`. Nên đặt cùng lần sửa với p10-8 (thứ tự thẻ).
  4. `retargetFromWeight` (`targets.ts:37-42`) **không đụng** hai trường này (khác p04-2 bước 5): mức carb do bác sĩ dặn, không phụ thuộc cân nặng; xóa chúng khi người dùng đổi cân sẽ gây ngạc nhiên nguy hiểm.
  5. Trang chủ, **chỉ khi** có `carbsTarget`: nhãn Carb bên đồng hồ (`DayDial.tsx:96-118`) từ `35 g` thành `35 / 150 g` (số nhỏ), và dưới thanh Protein (`TodayScreen.tsx:60-71`) thêm một dòng `text.sub`: vi `Carb còn 115 g` / en `Carbs left: 115 g`; khi vượt: vi `Carb vượt mức bạn đặt 12 g` / en `Carbs 12 g over the limit you set`. Màu `c.warn`, không đỏ (p10-4 giải thích). Không thêm `Segments` thứ hai.
  6. Danh sách bữa trong ngày (`DiaryList.tsx:23,51`): thêm carb vào dòng phụ **chỉ khi** có `carbsTarget` hoặc `carbsPerMeal`: vi `{giờ}, {protein} g protein, {carb} g carb` / en `{time}, {protein} g protein, {carb} g carbs`, tổng ngày tương tự. Khi không đặt: giữ nguyên.
- **Phương án khác**: (a) Khai báo "tôi bị tiểu đường" rồi app đặt mặc định 45-60 g/bữa: loại, xem mục "Vì sao không có cờ bệnh". (b) Đặt theo phần trăm calo: loại vì bác sĩ thường dặn bằng gram. (c) Hiện carb cho mọi người luôn có đích gợi ý: loại vì ép khái niệm lên người không cần (cùng lý do p04-2).
- **File sẽ sửa**: `src/domain/settings/settings.ts`, `parseSettings.ts`, `targets.ts`, `src/domain/backup/backup.ts`, `src/features/settings/GoalCard.tsx`, `src/features/diary/DayDial.tsx`, `TodayScreen.tsx`, `DiaryList.tsx`, `src/i18n/vi.ts`, `en.ts`, `docs/PERSISTENCE.md`, `docs/FEATURES.md`.
- **Công sức**: M (hoặc S phần riêng của p10 nếu p04-2 đã làm).
- **Rủi ro**: **định dạng lưu và sao lưu** (quy tắc "chỉ thêm trường", ADR 0004); thiếu `parseBackup` là mất dữ liệu âm thầm: cần golden. `DayDial` đo theo hình 440x292: nhãn `35 / 150 g` dài hơn, kiểm ở cỡ chữ 1,3 và 1,5. **Chính sách store**: đây chỉ là bộ đếm do người dùng đặt, không phải chẩn đoán hay lời khuyên điều trị, nên ở mức tương tự mục tiêu calo; vẫn cần IT/pháp lý xác nhận.
- **Cách kiểm**: `test/settings.test.mjs`: bản cũ không có trường khôi phục đúng; bản có `carbsTarget=150`, `carbsPerMeal=60` khôi phục đủ; giá trị -1, chuỗi, 0 bị bỏ; `retargetFromWeight` giữ nguyên hai trường. `backup.golden.test.mjs` thêm mẫu thứ hai. Maestro: `shell/settings-profile.yaml` thêm bước gõ 60 và 150, `assertVisible: "Carb còn"`.
- **Ưu tiên**: P1. **Cần phòng IT quyết**: có (thêm trường vào định dạng đóng băng; xác nhận không điền sẵn số gợi ý).

---

## p10-4. Cảnh báo nhẹ khi một bữa vượt mức carb đã đặt

- **ID**: p10-4. **Liên quan**: u10-5, u10-4. Phụ thuộc p10-3 (có `carbsPerMeal`).
- **Vấn đề (bằng chứng)**: `203131-u10-20`: bữa 63 g carb, không một dòng nào nhắc. Thanh bữa chỉ có "Bữa này: x% calo, y% protein" (`MealHeader.tsx:52`, `vi.ts:59`).
- **Nguyên nhân gốc**: `MealHeader` không nhận mức carb; `meal.thisMeal` chỉ có hai phần trăm.
- **Thay đổi đề xuất** (chỉ hiện khi `carbsPerMeal` đã đặt, và `sum.carbs > carbsPerMeal`; không có ngưỡng "gần tới"):
  1. `MealHeader`: dưới dòng "Bữa này: ..." thêm một dòng `text.sub` màu `c.warn` kèm biểu tượng `warn`: vi `Bữa này có 63 g carb, cao hơn mức 60 g bạn đặt.` / en `This meal has 63 g of carbs, above the 60 g you set.` Khi không vượt: không hiện gì (không khen, không chấm điểm).
  2. Nhật ký: bữa vượt có chấm `c.warn` nhỏ cạnh số carb (p10-3 bước 6); không đổi màu cả hàng.
  3. `AddToDiarySheet` (quét nhãn): cùng câu, tính theo `portionOf(carbs, grams)`: vi `Phần này có 36 g carb.` khi dưới mức, và khi vượt `Thêm phần này, bữa sẽ vượt mức 60 g carb bạn đặt.` / en `Adding this puts the meal over the 60 g carb limit you set.` Vì sao "bữa": quét nhãn tạo một bữa mới (`mealFromLabel`) nên so với `carbsPerMeal` chứ không cộng vào bữa trước.
  4. **Giọng văn** (hỏi (d)): dùng màu cảnh báo vàng/cam (`c.warn`) thay đỏ (`c.bad` đang dành cho lỗi), chữ trung tính nêu số của chính người dùng, không dùng "nguy hiểm", "phải", "cấm". Không chặn nút Lưu, không hộp thoại. Cô Mai muốn "cảnh báo đỏ"; đề xuất giữ vàng đậm vì app không phải thiết bị y tế và người dùng lo lắng sẵn (cô Mai tự nhận "lo sợ lời khuyên sai").
- **Phương án khác**: (a) Cảnh báo đỏ chặn: loại (hoảng, và dễ thành nội dung y tế). (b) Hiện thanh carb bữa: thêm chiều cao. (c) Cảnh báo ở mức 80%: hai ngưỡng thành thêm khái niệm; để sau nếu người dùng đòi.
- **File sẽ sửa**: `src/features/diary/MealHeader.tsx`, `MealScreen.tsx` (truyền `carbsPerMeal`), `DiaryList.tsx`, `src/features/label/AddToDiarySheet.tsx`, `src/i18n/vi.ts`, `en.ts`.
- **Công sức**: M.
- **Rủi ro**: không đổi định dạng lưu. Dễ hỏng: `MealHeader` đã chật (ba cột bên phải khi kcal >= 1.000, `MealHeader.tsx:27-28`); câu dài xuống hàng. Chiều cao bảng quét nhãn: gộp xem với p10-2, p05-4.
- **Cách kiểm**: hàm thuần `mealCarbNote(carbs, limit)` trong `domain/meals/nutrition.ts` (hoặc `domain/settings`): 63 vs 60 là `over`; 60 vs 60 không; không đặt giới hạn trả `none`. Test chữ có số đúng. Maestro: `meal/capture-basic.yaml` (mock trả 63 g) với `carbsPerMeal=60` thì `assertVisible: "cao hơn mức 60 g"`; không đặt thì `assertNotVisible`.
- **Ưu tiên**: P1. **Cần phòng IT quyết**: không (giọng văn nên được người có chuyên môn đọc).

---

## p10-5. "Ăn gì tiếp?" hiện carb từng gợi ý và tôn trọng mức carb đã đặt

- **ID**: p10-5. **Liên quan**: u10-7. Không trùng (p02 chỉ nói "vượt phần còn lại" theo kcal).
- **Vấn đề (bằng chứng)**: `203420-u10-37`: gợi ý phở bò 600 g, bún chả 500 g, bánh mì trứng; không có số carb. Mã: `suggest()` (`suggest.ts:77-108`) chấm theo khớp calo và protein; `Option` chỉ có `kcal` và `protein` (`:68-72`); `Suggestions.tsx:40-52` in `t.suggest.total(kcal, protein)`.
- **Nguyên nhân gốc**: `Food.carbs` có sẵn cho toàn bộ 25 món (`suggest.ts:21-47`, ví dụ phở 60 g, bún chả 70 g, cơm tấm 80 g) và cho `favourites` (`:65`), nhưng `consider` (`:83-90`) không cộng carb.
- **Thay đổi đề xuất**:
  1. `Option` thêm `carbs: number` (tổng); `consider` cộng thêm. Luôn hiện, **kể cả khi chưa đặt giới hạn**: `total` thành vi `{kcal} kcal, {protein} g protein, {carbs} g carb` / en `{kcal} kcal, {protein} g protein, {carbs} g carbs` (ví dụ "Ức gà 150 g + Phở bò 600 g: 690 kcal, 71 g protein, 60 g carb").
  2. Thêm tham số vào `suggest(kcalLeft, proteinLeft, extra, page, carbCap?)` với `carbCap = min(carbsPerMeal ?? ∞, carbsLeft ?? ∞)` (carbsLeft = `carbsTarget` - carb đã ăn hôm nay, tối thiểu 0). Khi `carbCap` hữu hạn: **loại** các lựa chọn có `carbs > carbCap` (chặt, không có dung sai kiểu +50 kcal của `suggest.ts:86`, vì đây là mức người dùng đặt). Khi không đặt: hành vi cũ, **không** lọc theo carb (không ép khái niệm lên người không cần).
  3. Nếu lọc xong rỗng: `Suggestions` hiện `text.sub`: vi `Không có gợi ý nào nằm trong mức carb còn lại. Thử bớt tinh bột hoặc tăng khẩu phần rau và đạm.` / en `No suggestion fits the carbs you have left. Try less starch, more vegetables and protein.` (dòng cuối có thể bỏ nếu IT thấy giống lời khuyên). Không hiện nút "Ăn món này".
  4. Dòng ghi chú `suggest.note` (`vi.ts:309`) thêm lời lưu ý (xem p10-6): vi `Số ước lượng cho một phần thường gặp, không thay lời khuyên của bác sĩ hay chuyên gia dinh dưỡng.`
  5. Mở dòng đầu `t.suggest.left` thêm carb khi đặt giới hạn: vi `Còn 920 kcal, thiếu 101 g protein, còn 115 g carb.` / en `920 kcal, 101 g protein to go, 115 g carbs left.`
  6. **Không** thêm điểm thưởng cho món ít carb khi chưa có giới hạn.
- **Phương án khác**: (a) lọc ít tinh bột cho tất cả: loại, đổi hành vi với mọi người. (b) Điểm phạt mềm thay vì loại: dễ còn hiện món vượt, mất ý nghĩa "tôn trọng". (c) Thêm món ít tinh bột vào `FOODS`: tốt (hiện chỉ có `chicken_salad` 12 g carb là món trọn bữa ít carb) nhưng cần người duyệt số liệu; để đề xuất sau.
- **File sẽ sửa**: `src/domain/meals/suggest.ts`, `src/features/diary/Suggestions.tsx`, `TodayScreen.tsx:87` (truyền carb), `src/i18n/vi.ts`, `en.ts`, `test/suggest.test.mjs` (nếu có; kiểm tên file).
- **Công sức**: M.
- **Rủi ro**: không đổi định dạng lưu. Dễ hỏng: các flow Maestro khớp chuỗi "kcal, ... g protein" (`rtk grep "g protein" e2e/flows`); số thứ tự gợi ý thay đổi khi lọc (cùng trang) nên `page % pages` đổi. `FOODS` là ước lượng, không phải số đo: lọc theo carb làm sai số này có hệ quả với người bệnh; ghi rõ trong ghi chú.
- **Cách kiểm**: `test/suggest.test.mjs`: không giới hạn thì kết quả giống bản cũ (so snapshot); `carbCap = 60`: không có lựa chọn nào `carbs > 60` (bún chả 70 bị loại, ức gà + phở 60 được giữ); `carbCap = 5`: rỗng; `favourites` mang carb đúng. Maestro: flow "Ăn gì tiếp?" thêm `assertVisible: ".*g carb"`.
- **Ưu tiên**: P1. **Cần phòng IT quyết**: không.

---

## p10-6. Câu lưu ý sức khỏe đặt đúng chỗ, nói thẳng "nhận xét này không xét bệnh nền"

- **ID**: p10-6. **Liên quan**: u10-8, u10-11 (một phần). **Liên quan p07-1** (câu miễn trừ cho dị ứng/chế độ): dùng chung một chuỗi `healthNote` để không có hai câu miễn trừ khác nhau.
- **Vấn đề (bằng chứng)**: chỉ có `vi.ts:403` ("Có bệnh nền thì hỏi bác sĩ", cuối thẻ Mục tiêu), `vi.ts:202` (lịch tập: chấn thương, tim mạch). Quét nhãn có `t.label.disclaimer` "AI chấm theo mục tiêu của bạn, không phải điểm Nutri-Score chính thức" (`vi.ts:148`, `LabelResultView.tsx:49`), nói đúng một ý (không phải Nutri-Score) mà **không nói điều cô Mai cần biết**: cách chấm không xét bệnh nền (`prompts.ts:61`).
- **Nguyên nhân gốc**: câu lưu ý được viết theo từng màn, chỉ ở hai nơi; không có chuỗi dùng chung.
- **Thay đổi đề xuất** (hỏi (d)):
  1. **Chuỗi dùng chung** `t.healthNote`: vi `Số liệu để tham khảo, không thay lời khuyên của bác sĩ hoặc chuyên gia dinh dưỡng.` / en `For reference only. Not a substitute for advice from your doctor or dietitian.`
  2. **Quét nhãn** (`LabelResultView.tsx:49`): đổi `label.disclaimer` thành hai ý: vi `AI chấm theo mục tiêu tập luyện của bạn, không xét bệnh nền và không phải điểm Nutri-Score. Bạn có bệnh nền (như tiểu đường) thì dựa vào số trong bảng và lời bác sĩ.` / en `Scored by AI against your fitness goal. It does not take medical conditions into account and is not a Nutri-Score. If you have a condition such as diabetes, go by the numbers in the table and your doctor's advice.` Giữ `text.sub`, đặt ngay dưới câu kết luận (vị trí hiện có).
  3. **Ăn gì tiếp?**: thêm `t.healthNote` vào cuối `suggest.note` (p10-5 bước 4).
  4. **Kết quả chụp món**: **không** thêm (đây là ước lượng khẩu phần, `meal.saved` đã nói "Món nào sai thì bấm vào sửa"); để tránh người dùng thấy cảnh báo mọi lúc. Chỉ khi người dùng đã đặt mức carb thì cảnh báo của p10-4 đã đủ.
  5. **Cài đặt**: giữ câu ở `GoalCard.tsx:82`, thêm cụ thể ở p10-7.
  6. **Giọng**: không in chữ in hoa, không dấu chấm than, không nhắc "nguy hiểm"; chỉ nói app **không làm gì** (không xét, không thay), tránh làm người dùng hoảng.
- **Phương án khác**: (a) màn "Giới thiệu và lưu ý" toàn cục bắt buộc khi mở lần đầu: tăng ma sát, người dùng bỏ qua, và cô Mai đã nói muốn thấy ở **màn có nhận xét**. (b) Hiện ở mọi màn: nhiễu. Chọn đặt đúng nơi app đưa ra phán xét (nhãn, gợi ý, mục tiêu). Ghi thêm trong mục Cài đặt, thẻ "Về app" (nếu có) hoặc README store, việc của IT.
- **File sẽ sửa**: `src/i18n/vi.ts`, `en.ts` (khóa `healthNote`, `label.disclaimer`, `suggest.note`), `LabelResultView.tsx`, `Suggestions.tsx` (đã dùng `t.suggest.note`).
- **Công sức**: S.
- **Rủi ro**: không đổi dữ liệu. **Chính sách store**: câu "không thay lời khuyên bác sĩ" là chuẩn của app sức khỏe và giúp ích cho hồ sơ duyệt; nhưng câu "như tiểu đường" là lần đầu app nhắc một bệnh cụ thể; IT/pháp lý nên xem. Chữ dài hơn ở cỡ chữ 1,3.
- **Cách kiểm**: test i18n kiểm vi/en có đủ khóa (test hiện có về `Strings`); Maestro: `label/barcode-typed.yaml` thêm `assertVisible: "không xét bệnh nền"`; flow gợi ý thêm `assertVisible: "không thay lời khuyên"`.
- **Ưu tiên**: P1 (rẻ, và đỡ rủi ro pháp lý ngay). **Cần phòng IT quyết**: có (nhắc tên bệnh trong chữ giao diện).

---

## p10-7. Giải thích mục tiêu, nhắc bệnh nền cụ thể ở mục tiêu protein

- **ID**: p10-7. **Liên quan**: u10-11. **Gộp với p04-8** (dòng giải thích số); bổ sung phần bệnh nền.
- **Vấn đề (bằng chứng)**: `203017-u10-10`: 1.370 kcal, 132 g protein, không giải thích và không thấy xác nhận "đã lưu". Với cô Mai: `perKg` là 2 cho `cut` và `lean` (`targets.ts:25`, `goal === 'maintain' ? 1.6 : bulk ? 1.8 : 2`), nên 66 kg x 2 = 132 g. Mức protein cao như vậy với người có bệnh thận (là biến chứng thường gặp của tiểu đường) có thể không phù hợp, mà app chỉ nói "Có bệnh nền thì hỏi bác sĩ" ở cuối trang.
- **Nguyên nhân gốc**: `suggestTargets` không trả `tdee`, `delta`, `perKg` (p04-8); câu `settings.formula` (`vi.ts:403`) chỉ nói chung.
- **Thay đổi đề xuất**:
  1. Làm p04-8 bước 1-3 (dòng giải thích, ví dụ Mai: `Duy trì khoảng 1.570 kcal. Lean body trừ 200, nên 1.370 kcal. Protein 2,0 g mỗi kg x 66 kg = 132 g.` Con số duy trì cần tính lại bằng hàm thật khi viết test).
  2. Thêm một câu `text.sub` ngay dưới dòng đó khi `proteinTarget / weightKg >= 1,6` (hoặc luôn hiện): vi `Mức protein là con số tham khảo cho người khỏe mạnh. Bạn có bệnh thận hoặc đang theo chế độ riêng thì nhờ bác sĩ cho mức phù hợp, rồi gõ lại vào ô Protein.` / en `The protein figure is a general guide for healthy adults. If you have kidney disease or follow a special diet, ask your doctor for the right amount and type it into the Protein box.`
  3. Xác nhận khi bấm `Tính mục tiêu`: dùng `Toast` có sẵn (`src/app/Toast.tsx`): vi `Đã lưu mục tiêu: 1.370 kcal, 132 g protein.` / en `Target saved: 1,370 kcal, 132 g protein.`
  4. **Không đổi** giá trị `perKg` (đó là quyết định dinh dưỡng, xem câu hỏi IT).
- **Phương án khác**: hạ `perKg` cho người "có bệnh": cần cờ bệnh, đã loại. Hỏi "bạn có bệnh thận/tiểu đường không" trước khi tính: loại (dữ liệu sức khỏe nhạy cảm, nặng nề).
- **File sẽ sửa**: `src/domain/settings/targets.ts`, `src/features/settings/GoalCard.tsx`, `src/i18n/vi.ts`, `en.ts`, test targets.
- **Công sức**: S (sau p04-8).
- **Rủi ro**: không đổi định dạng lưu. Câu dài. Câu nhắc thận là lời nhắc chung, không phải đánh giá.
- **Cách kiểm**: test `targets` cho ca Mai (nữ, 45, 155 cm, 66 kg, hoạt động 1,375, `lean`) ra `kcal 1370`, `protein 132`. Maestro: `shell/settings-profile.yaml` `assertVisible: "bệnh thận"`.
- **Ưu tiên**: P2. **Cần phòng IT quyết**: có (câu nhắc thận, mức `perKg`).

---

## p10-8. "Đổi mục tiêu" và "Nhập key" tới đúng mục; bàn phím không nhảy

- **ID**: p10-8. **Liên quan**: u10-9, u10-10. **Gộp với p02-2 (form không nhảy), p02-4 (mở thẳng form mục tiêu), p02-5 (đặt thẻ kết nối lên đầu).**
- **Vấn đề (bằng chứng)**: `202917-u10-02` và `203034-u10-12`: hai nút chỉ đổi sang tab Cài đặt ở đầu trang; muốn đổi phải cuộn dài; sau "Nhập key" trang cuộn lệch.
- **Nguyên nhân gốc (đã kiểm cơ chế cuộn)**: không có cơ chế cuộn tới mục. `TodayScreen.tsx:61` gọi `onSettings`, `Notices.tsx:13` gọi `onSettings`; cả hai chỉ đổi tab. `SettingsScreen.tsx:19-26` là `ScrollView` không có tham số `focus`, không đo `onLayout` từng thẻ, thứ tự cố định `TargetsSummary, AppearanceCard, ConnectionCard, GoalCard`. Báo cáo "nhảy vào giữa trang" của "Nhập key" **có thể là hiệu ứng phụ của `useKeyboardScroll`** (`useKeyboardScroll.ts:15-24`: khi một ô được focus, cuộn có hoạt hình lên mép trên) chứ không phải cuộn tới mục; p02-2 đã phân tích đúng nguyên nhân bàn phím.
- **Thay đổi đề xuất**: theo p02-4/p02-5 (Modal mục tiêu; thẻ Kết nối lên đầu khi chưa kết nối). **Bổ sung** từ cô Mai: (1) thứ tự mới khi đã kết nối: `TargetsSummary`, `GoalCard`, rồi mới Giao diện, Kết nối, Mô hình: thẻ cô cần nhất (mục tiêu và mức carb ở p10-3) ở trên. (2) Nút "Đổi mục tiêu" ở Nhật ký nên đưa tới thẻ này mà không cần Modal nếu p02-4 chưa làm: tham số điều hướng `focus: 'goal'` + `onLayout` y của thẻ + `scrollTo({ y, animated: false })`; chi phí S, rủi ro lệch khi cỡ chữ đổi (p02-5 đã cảnh báo), nên chỉ là phương án tạm.
- **Phương án khác**: như p02-5: đặt thẻ lên đầu là chắc nhất; tự cuộn là dễ lệch.
- **File sẽ sửa**: `src/features/settings/SettingsScreen.tsx`, `src/app/Shell.tsx`, `Notices.tsx`, `useKeyboardScroll.ts` (theo p02-2).
- **Công sức**: S (phần riêng).
- **Rủi ro**: Maestro `setup.yaml` dùng chữ cũ "Nhập key" (p02-5 đã liệt kê bốn file). Không đổi dữ liệu.
- **Cách kiểm**: như p02-4/p02-5 cộng `assertVisible: "Tính mục tiêu"` ngay sau khi bấm "Đổi mục tiêu" không cần cuộn.
- **Ưu tiên**: P2. **Cần phòng IT quyết**: không.

---

## p10-9. Khẩu phần theo chén/muỗng/lon bên cạnh gram: đánh giá chi phí

- **ID**: p10-9. **Liên quan**: u10-13. **Liên quan p05-5** (chip khẩu phần cho đồ đóng gói: nên làm trước).
- **Vấn đề (bằng chứng)**: `203141-u10-21`: chỉ có "x0,5" và số gram. Cô Mai nghĩ "nửa chén cơm".
- **Nguyên nhân gốc**: `Dish.grams` là thước đo duy nhất (`meals/types.ts:13`); `DishEditor` chỉ có ô gram và nút nhân.
- **Đánh giá chi phí** (không tự thêm đơn vị lớn):
  - **Mức rẻ (S)**: nút "x0,5" đã có và đã đủ cho cô Mai ("sửa nửa chén cơm thì carb giảm đúng"). Không cần làm gì thêm ở bước đầu.
  - **Đồ đóng gói (S)**: chip `1 lon (330 ml)`, `1 hộp (170 g)` từ `quantity`/`serving_size` của OFF: làm theo p05-5.
  - **Món Việt (M)**: bảng nhỏ `unitsOf(name)` trong `domain/meals`, khớp theo tên đã chuẩn hóa (`normName`): `cơm` -> `1 chén ≈ 150 g` (cùng số với `rice` 150 g trong `suggest.ts:33`), `1/2 chén ≈ 75 g`; `phở` -> `1 tô ≈ 500-600 g`; `bún` -> `1 tô`; `bánh mì` -> `1 ổ`. Bấm chip chỉ điền ô gram, không đổi định dạng lưu. Hạn chế: tên do AI sinh ("Cơm trắng", "Cơm gạo lứt") nên khớp thiếu; một chén ở mỗi nhà khác nhau (130-200 g) nên số "≈" dễ gây hiểu là chính xác; cần ai duyệt bảng.
  - **Lưu "đơn vị" vào bữa (L)**: thêm trường `unit`/`servings` vào `Dish`: đụng định dạng lưu và sao lưu, không đáng.
- **Đề xuất**: chỉ làm "món Việt" sau khi p05-5 xong, tối đa 6-8 món phổ biến, chip có chữ `≈`, và ô gram vẫn là nguồn sự thật.
- **File sẽ sửa**: `src/domain/meals/portions.ts` (mới), `src/features/diary/DishEditor.tsx`, `src/i18n/vi.ts`, `en.ts`.
- **Công sức**: M. **Rủi ro**: sai số mang tính khái quát; không đổi định dạng lưu.
- **Cách kiểm**: test thuần `unitsOf`: "Cơm trắng" -> `chén`, "Sườn nướng" -> rỗng; Maestro: `meal/edit-grams.yaml` `assertVisible: "1 chén"`.
- **Ưu tiên**: P3. **Cần phòng IT quyết**: có (bảng số liệu có ai duyệt).

---

## p10-10. Thẻ "App đoán đúng 100%" nói rõ đo gì; màn tối lúc mở app

- **ID**: p10-10. **Liên quan**: u10-12, u10-14. **Gộp với p01-7 (thẻ đo cái gì), p02-7 (u02-7).**
- **Vấn đề**: `203200-u10-24`: sau khi giảm cơm 200 g xuống 100 g, thẻ vẫn "App đoán đúng 100%". Nguyên nhân gốc đã xác nhận: `dishOutcome` (`learning.ts:39-43`) chỉ so **tên** món với `aiName`, nên đổi khẩu phần không làm giảm tỉ lệ; `AccuracyCard.tsx:12` tính `percent`. Cô Mai hiểu "100% đúng" là cả số liệu. Với người bệnh, tin vào "đúng 100%" cho carb là rủi ro nhỏ nhưng thật.
- **Thay đổi đề xuất**: theo p01-7: đổi chữ vi `App nhận đúng tên 100% món` / en `App named 100% of dishes correctly` và `accuracyDetail` thêm `Khẩu phần (gram) chưa tính.` / `Portion sizes are not counted.` Có thể ẩn thẻ mặc định (p02-7).
- **u10-14 (màn tối lúc mở)**: trong báo cáo ghi "có thể chỉ do emulator chậm". Chưa kiểm được nguyên nhân (không dùng giả lập ở bước này); việc của QE: đo trên máy thật, và nếu thật thì thêm `splash` nền tối + logo (cấu hình native, bước riêng). Không kết luận lỗi.
- **File sẽ sửa**: `src/i18n/vi.ts`, `en.ts` (khóa `today_.accuracy`, `accuracyDetail`), `AccuracyCard.tsx`.
- **Công sức**: S. **Rủi ro**: Maestro khớp chuỗi `App đoán đúng` (`rtk grep "đoán đúng" e2e/flows`).
- **Ưu tiên**: P3. **Cần phòng IT quyết**: không.

---

## Vì sao không có cờ "tôi bị tiểu đường"

Cô Mai muốn "khai tiểu đường". Đề xuất **không làm**, lý do:

1. **Là dữ liệu sức khỏe nhạy cảm** nằm cùng `Settings` được lưu vào máy và vào **file sao lưu JSON** (`backup.ts`) mà người dùng có thể chia sẻ qua bảng chia sẻ (cô Mai đã bấm nhầm bảng này, u10-9). Thêm một cờ bệnh thì phải nói rõ nó nằm ở đâu và có rời máy không.
2. Có cờ bệnh thì app **ngầm hứa** điều chỉnh theo bệnh (carb mặc định, ngưỡng đường, protein), tức tiến gần chức năng của thiết bị/ứng dụng y tế; ngoài khả năng kiểm chứng của dự án. Chính sách store (Apple về ứng dụng sức khỏe và dữ liệu sức khỏe; Google Play phần khai báo ứng dụng sức khỏe) cần được IT/pháp lý kiểm trước; tôi **chưa kiểm** nội dung các chính sách này nên không khẳng định điều khoản cụ thể.
3. Mức cần thiết thật sự (đặt giới hạn carb, thấy carb còn lại, cảnh báo nhẹ) **đạt được mà không cần biết tên bệnh** nhờ p10-3, p10-4, p10-5. Người dùng nhập con số theo lời bác sĩ; app đếm. Đó là bộ đếm, không phải lời khuyên.
4. Tránh phản tác dụng: nếu app biết "tiểu đường" mà `perKg` protein và rating vẫn không xét bệnh, nó trông như hiểu mà không hiểu. Câu trung thực hơn là p10-6: "nhận xét này không xét bệnh nền".

## Hiện tượng do môi trường test (không phải lỗi sản phẩm)

- **"Coca và Nutella được chấm Tốt"**: do máy chủ giả trả cố định `rating: 'good'`, "Nhiều protein, ít đường", "10 g protein mỗi 100 g", sản phẩm "Sữa chua thử" (`e2e/mock-server.mjs:19-21`). Với Claude thật xác suất thấp hơn. **Nhưng** rủi ro cấu trúc là thật (không có đối chiếu `per100`; câu "Dùng thường xuyên được." do app tự in; tiêu chí `prompts.ts:61` không xét bệnh), nên p10-1 và p10-6 vẫn cần. Ngoài ra, ngưỡng của p01-4 không bắt Coca ngay cả khi AI chấm đúng "good"; đây là lỗ hổng lưới chặn, không do mock.
- **Mọi ảnh ra "Cơm trắng 200 g (57 g carb) + Sườn nướng 120 g (6 g carb)"**: mock cố định (`mock-server.mjs:17`). Vì vậy kết luận "63 g carb vượt 60" ở u10-5 là đúng về logic nhưng số liệu không phản ánh nhận diện thật. Test cảnh báo carb (p10-4) cần mock có biến thể (ví dụ mã `carb` trả bữa 70 g).
- **"Nhận xét 'Nhiều protein' cho Nutella"** (protein 10 g so với 6,3 g thật): cũng do mock, không kết luận gì về Claude.
- **Số liệu /100 g sau quét mã vạch**: lấy từ Open Food Facts thật (do người dùng đóng góp, có thể sai: app đã nhắc ở `vi.ts:353`). Số đường 10,9 g/100 ml của Coca và 56,3 g của Nutella khớp thực tế.
- **Màn "2.200 / 130 g" mờ ở nền khi xem kết quả chụp** (mục 4 của báo cáo): không có đủ bằng chứng để kết luận lỗi hay hiện tượng; có thể là màn Nhật ký bên dưới chưa cập nhật mục tiêu sau khi đổi (khung `Shell` đổi `key` để các ô đọc lại, `SettingsScreen` có nói ở comment đầu file) hoặc một lớp mờ cũ. Cần QE tái hiện (không dùng giả lập ở bước này); **không** có đề xuất riêng.
- **u10-9 gõ dồn "53155-66" và bấm nhầm "Sao lưu ra file"**: báo cáo ghi "có thể một phần do công cụ test"; p02-2 đã phân tích nguyên nhân cuộn có hoạt hình (`useKeyboardScroll.ts`). Chạm trượt do công cụ tự động có phần chắc chắn là yếu tố, nhưng nguyên nhân app cũng thật.
- **u10-14 màn tối 1-2 giây**: có thể do emulator chậm; chưa kiểm.
- **Điểm 4/10 và "chỉ dùng như cuốn sổ ghi calo"**: phản ánh trải nghiệm trên dữ liệu mock.

## Câu hỏi cho phòng IT

1. **Chính sách dữ liệu sức khỏe và store**: IT/pháp lý xác nhận việc (a) thêm mức carb do người dùng nhập (không có cờ bệnh) có ổn với hồ sơ duyệt Apple và Google Play cho ứng dụng sức khỏe/thể hình hay không; (b) nhắc tên "tiểu đường" trong chữ giao diện (p10-6) có ổn không, hay chỉ dùng "bệnh nền" chung.
2. **Ngưỡng dinh dưỡng của lưới chặn (p10-1)**: ai có chuyên môn duyệt các mốc 5 g/100 ml (hồ sơ đường thuần), 10 g, 15 g? Ngưỡng bảng đèn giao thông Anh (22,5 g) không bắt nước ngọt; chọn nguồn nào làm căn cứ và có ghi nguồn trong app không?
3. **p04-2 và p10-3 dùng chung `carbsTarget`**: đồng ý rằng giá trị gợi ý `macroSplit` chỉ làm `placeholder`, không điền sẵn, và `retargetFromWeight` không xóa `carbsTarget`/`carbsPerMeal`? (Hai kỹ sư khác nhau về điểm này.)
4. **Giọng cảnh báo carb**: dùng vàng/cam `c.warn` thay vì đỏ (cô Mai muốn đỏ). Chấp nhận?
5. **`perKg` protein = 2 g/kg cho `cut` và `lean` (`targets.ts:25`)** cho mọi người: có đổi/giới hạn trên (ví dụ tối đa 1,6 g/kg khi chưa có thông tin khác) không? Tôi không đề xuất đổi con số ở đây.
6. **Đường theo ngày**: có muốn thêm trường `sugar` vào `Dish` (đổi định dạng lưu và sao lưu, ADR 0004) để cộng đường cả ngày? Hiện p10-2 chỉ hiện đường **theo phần** ở lúc thêm, carb thì đã được lưu.
7. **Nội dung `FOODS` trong `suggest.ts`**: số carb của 25 món là ước lượng viết tay; ai duyệt trước khi dùng để lọc theo mức carb của người dùng (p10-5)? Có thêm món ít tinh bột trọn bữa không?
8. **Mock server**: QE thêm mã trả rating sai có chủ đích cho mã Coca, bữa carb 70 g, để kiểm p10-1 và p10-4.

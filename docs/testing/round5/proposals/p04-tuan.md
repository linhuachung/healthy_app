# p04 - Đề xuất cải tiến từ u04 (Tuấn, 28 tuổi, PT, tập 6 năm, đang cut, ăn theo macro)

Người viết: p04 (kỹ sư sản phẩm). Nguồn: `docs/testing/round5/users/u04-tuan.md`, ảnh `D:/dev/ux5/shots/emulator-5558/` (đã xem `u04-after`, `u04-dbg`, `u04-home`, `u04-manual`), mã trong `src/`, và `proposals/p01`, `p02`, `p03` (đã đọc, chỗ trùng ghi "gộp"). Không sửa mã, không dùng giả lập.

## 0. Tóm tắt

Tuấn chấm 6,5/10 và nói đúng một điều: phần **ghi set** của app đã đạt chuẩn người tập lâu năm (số lẻ 62,5 / 22,25 giữ nguyên, tạ tự điền xuống, gợi ý lần sau, số liệu cộng đúng từng con số ông tự tính lại, xem mục 4 của báo cáo). Cái thiếu nằm ở hai chỗ: **dinh dưỡng theo macro** (không có mục tiêu carb/fat, calo không đi theo macro khi tự nhập) và **lịch tập không chỉnh được**.

Xác minh trong mã đổi một số điều trong báo cáo (dev đừng làm theo báo cáo thô):

| Điều báo cáo nói | Thực tế trong mã | Hệ quả |
|---|---|---|
| u04-2 "không sửa được lịch" | Một phần có, nhưng khó tìm và không đủ. `Đổi bài` trong buổi **được lưu cho các buổi sau**: `TrainScreen.tsx:84` ghi `swaps[base] = id`, `buildPlan` đọc lại (`plan.ts:48-52`). Nhưng nút chỉ hiện khi chưa tick set nào (`ExerciseCard.tsx:101`), **xoay vòng** qua bài kế tiếp cùng nhóm (`exercises.ts:75-83`, không có danh sách để chọn), và không có chữ nào nói "áp dụng cho cả lịch". Còn lại **thật sự thiếu**: sửa số set, khoảng rep, giây nghỉ của lịch; bỏ bài; thêm bài. `Thêm set/Bớt set` chỉ đổi buổi đang tập (`session.ts:addSet`), lần sau lại về số set cũ. Dòng bài trong lịch (`ExerciseList.tsx`) không có `onPress` nên chạm không phản hồi. | p04-4 |
| u04-12 "bài mới chưa có gợi ý tạ, nên nhớ mức tạ bài cùng tên ở buổi khác" | **Đã có.** `lastOf(id, sessions)` (`progress.ts:5-10`) quét mọi buổi theo id bài, không theo ngày tập. Chỉ bài chưa từng tập (như đẩy vai tạ đơn lần đầu) mới để trống "–". | Không phải vấn đề. |
| u04-13 "gợi ý không nói kg" | Logic có: đủ rep ở mọi set thì `advise` trả `up` và **tự điền sẵn `top + step`** (`progress.ts:21-22`). Chỉ có **chữ** không nêu con số ("Lần trước đủ rep hết rồi, hôm nay tăng tạ", `vi.ts:212`), và quy tắc không được giải thích. Có một lỗi nhỏ: `up` điền cùng một mức `top` cho mọi set, nên bài tập kiểu tháp (62,5 / 62,5 / 60) bị đẩy cả ba set lên 65. | p04-3 |
| u04-9 "gõ calo xong bấm tab khác thì mất số" | Theo mã **không nên mất**: các tab được giữ nguyên bằng `display: none` (`Shell.tsx:84,116`), `GoalCard` giữ state `kcal`/`protein` (`GoalCard.tsx:27-28`). Chỉ remount khi `key` đổi (`restores`/`retargets`, `Shell.tsx:153`), việc Tuấn không làm. Ảnh `u04-after` chụp lúc còn đang gõ, không chứng minh việc mất. **Chưa tái hiện được**, cần QE thử lại. Phần chắc chắn: không có dấu hiệu "chưa lưu" nào nên người dùng không biết số gõ dở có hiệu lực hay không. | p04-10 |
| u04-8 "tuần đếm 1/6 dù mới làm nửa buổi" | Đúng: `weekSummary` đếm mọi session có >= 1 set (`log.ts:10-17`) và `nextDay` cũng cho buổi dở đẩy "buổi tiếp theo" sang buổi B (`plan.ts:nextDay`). Là thiết kế, nhưng người dùng không được báo. | p04-5 |
| u04-5 "calo không đổi khi sửa carb" | Đúng và có nguyên nhân: `buildEditedDish` chỉ ghi đè ô **đã gõ** (`dishEdit.ts:54-65`), `kcal` không được suy ra từ macro. Chữ "Số bạn tự nhập thì giữ nguyên" (`vi.ts:101`) đúng nhưng chỉ nói một nửa. | p04-1 |
| u04-14 "Allow phải bấm hai lần" | Chưa xác minh được trong mã (hộp quyền là của hệ điều hành). Xem mục môi trường test. Phần chắc chắn: app xin quyền ngay khi tick set đầu (`workoutDevice.ts:25`). | gộp p01-6 |

## Danh sách (sắp theo giá trị cho nhiều người dùng)

| ID | Ưu tiên | Công sức | Tóm tắt |
|---|---|---|---|
| p04-1 | P1 | S-M | Calo tự khớp theo macro khi tự nhập số; cho thêm món chỉ bằng P/C/F (không gọi AI) |
| p04-2 | P1 | M | Mục tiêu carb và fat (gram, tùy chọn, mặc định suy ra), hiện "còn lại" trên trang chủ |
| p04-3 | P1 | S | Gợi ý tăng tạ nêu con số kg + rep mục tiêu + quy tắc; sửa lỗi "tháp" |
| p04-4 | P1 | M (giai đoạn A) / L (B) | Sửa lịch tập: số set, khoảng rep, nghỉ, chọn bài cụ thể, bỏ/thêm bài |
| p04-5 | P2 | S | "Xong buổi" hỏi lại khi còn nhiều set; hiện "6/13 set" trong lịch sử (gộp p01-5) |
| p04-6 | P2 | S | Thanh nghỉ gọn lại khi bàn phím mở, không che set |
| p04-7 | P2 | M | Xuất CSV (nhật ký món, cân nặng, set tập) |
| p04-8 | P2 | S | Giải thích số mục tiêu: duy trì, mức thiếu hụt, g/kg protein |
| p04-9 | P2 | M | Ghi nhanh món quen và sao chép bữa/ngày hôm qua (gộp p02-1, p02-8, góc nhìn của Tuấn) |
| p04-10 | P3 | S | Mục tiêu "chưa lưu" + ngày tập theo thứ (tùy chọn) + gộp quyền thông báo vào p01-6 |

---

## p04-1: Calo tự khớp theo macro; thêm món chỉ bằng P/C/F không cần AI

- **Liên quan**: u04-5, một phần u04-6, u04-15. **Ưu tiên P1** (số liệu nhật ký tự mâu thuẫn nhau là loại lỗi làm người ăn theo macro bỏ app). **Công sức S-M**. **Cần phòng IT quyết**: không (không đổi định dạng lưu).
- **Vấn đề** (ảnh `u04-manual`): sửa Carb 52,7 thành 50, tổng bữa cập nhật đúng nhưng ô Calo vẫn 241 (macro mới cho khoảng 224 với hệ số 4/4/9). Dòng xem trước ở đầu màn cũng giữ 241. Với người nhập số từ nhãn sản phẩm hoặc từ MyFitnessPal, kcal và macro phải khớp. Thêm nữa: ở chế độ **Thêm món**, gõ P/C/F mà không gõ calo thì `recalculate` thành `true` và app **gọi AI** để lấy calo (`dishEdit.ts:64`), chậm, tốn tiền, và số calo do AI đoán theo tên món chứ không theo macro vừa gõ (bản test: luôn 400).
- **Nguyên nhân gốc**: `buildEditedDish` (`dishEdit.ts:53-65`) chỉ đưa vào `keep` những ô người dùng gõ; `kcal` không bao giờ được suy ra. `DishEditor.tsx:63` (`shown`) cũng chỉ lấy `typed[key] ?? scaled[key]`.
- **Thay đổi đề xuất**:
  1. Hàm thuần mới trong `domain/meals/dishEdit.ts`: `deriveKcal(base: Nutrition | undefined, typed: parsed số đã gõ): number | undefined`.
     - **Sửa món có sẵn** (có `base = scaled`): chỉ khi ô Calo **không** được gõ và có ít nhất một ô P/C/F được gõ: `kcal = max(0, round(base.kcal + 4*(p - base.protein) + 4*(c - base.carbs) + 9*(f - base.fat)))`, với ô macro không gõ coi như không đổi. Dùng **chênh lệch** thay vì tính lại từ 0 để giữ phần chênh của AI/nhãn (chất xơ, hệ số Atwater; ví dụ báo cáo: cơm 260 so với 253 tính tay): carb 52,7 thành 50 cho 241 - 10,8 = **230**.
     - **Thêm món mới** (không có `base`): chỉ khi **cả ba** ô P/C/F được gõ và calo bỏ trống: `kcal = round(4p + 4c + 9f)`. Khi đó cả bốn số đều do người dùng cung cấp nên `recalculate = false`, **không gọi AI**.
     - Không suy ra khi món cần tính lại vì đổi tên/cách nấu mà chưa đủ bốn số (số gốc đã sai nghĩa).
  2. `buildEditedDish`: nếu `deriveKcal` trả số thì đặt `keep.kcal` (đi qua `round1`). Điều kiện `Object.keys(keep).length < NUMBERS.length` đã có sẽ tự cho `recalculate = false` ở ca thêm món đủ ba macro.
  3. `DishEditor`: ô Calo hiện số suy ra theo thời gian thực khi chưa gõ (thay `shown('kcal')`) kèm chữ nhỏ dưới ô: vi `Tính từ macro (4/4/9)` / en `Calculated from macros (4/4/9)`. Người dùng gõ vào ô Calo thì ghi đè như hiện nay (flow `manual-kcal-kept.yaml` giữ nguyên).
  4. Cảnh báo mềm, **không chặn**: nếu cả bốn số đều do người dùng gõ và `|kcal - (4p+4c+9f)| > 15%` (nền tối thiểu 20 kcal): dòng chữ vàng dưới ô, vi `Calo (300) lệch so với macro (khoảng 253). Kiểm tra lại số.` / en `Calories (300) differ from macros (about 253). Double-check.` Lý do không chặn: nhãn có chất xơ, cồn, polyol; người dùng pro biết.
- **Phương án khác**: (a) tính lại calo từ macro **luôn** bằng 4/4/9 thay vì chênh lệch: loại vì làm nhảy số của mọi món AI/nhãn ngay khi chạm một ô (cơm 241 đột ngột thành 224 dù chỉ xem). (b) Nút riêng "Tính lại calo từ macro" (đề xuất của Tuấn): hợp lý nhưng thêm một bước cho cả nhóm quen nhập số; để làm phương án phụ nếu IT không thích tự động. (c) Chỉ cảnh báo mà không tự tính: loại vì vẫn để người dùng tự cộng.
- **File sẽ sửa**: `src/domain/meals/dishEdit.ts`, `src/features/diary/DishEditor.tsx`, `src/i18n/vi.ts`, `en.ts` (khối `editor`, đổi cả `hint`: vi `Đổi tên hoặc cách nấu rồi lưu là app tính lại calo. Sửa protein, carb hoặc fat thì calo đi theo; calo bạn tự gõ thì giữ nguyên.`; en `Change the name or cooking method and save to recalculate. Edit protein, carbs or fat and calories follow; calories you type are kept.`).
- **Rủi ro**: không đổi định dạng lưu (`kcal` vẫn là số trong `Dish`). Dễ hỏng: món `stale` còn `manual` (giữ ngữ nghĩa ở `dishEdit.ts:54`); `scaleDish` sau đó vẫn nhân tỷ lệ đúng; flow cũ `meal/typed-validation-macro.yaml` gõ Protein 60 rồi Lưu (kcal bỏ trống) sẽ lưu calo suy ra thay vì giữ nguyên, kiểm lại các `assertVisible` số tổng nếu có.
- **Cách kiểm**: test đơn vị trong `test/inputValidation.test.mjs` hoặc `test/meals.test.mjs`: (1) cơm 241/4,6/52,7/0,6, carb 50 -> kcal 230; (2) đổi protein và fat cùng lúc; (3) kcal gõ tay thì không bị suy ra; (4) thêm món đủ P20/C40/F15 không calo -> 375 (`4*20 + 4*40 + 9*15`), `recalculate=false`; (5) thêm món thiếu một macro -> vẫn `recalculate=true`; (6) calo âm bị chặn về 0, `typedProblems` không đổi. Maestro: thêm `meal/macro-derived-kcal.yaml` (sửa carb cơm, thấy calo mới và tổng bữa, không gọi mock); cập nhật `typed-validation-macro.yaml` nếu cần.

## p04-2: Mục tiêu carb và fat (gram), tùy chọn, mặc định suy ra từ calo và protein

- **Liên quan**: u04-1 (mong muốn #1 của Tuấn), một phần u04-10. **Ưu tiên P1** cho nhóm theo dõi macro; với người dùng phổ thông thì ẩn mặc định nên không thêm rối. **Công sức M**. **Cần phòng IT quyết**: có, vì thêm trường vào `Settings` (định dạng đóng băng, `docs/PERSISTENCE.md`, `adr/0004`); chỉ thêm trường tùy chọn.
- **Vấn đề** (ảnh `u04-home`): trang chủ hiện Carb 56 g và Fat 21 g ở hai bên đồng hồ nhưng không có đích và không có "còn lại", trong khi protein có thanh 33/160. Người ăn theo macro chỉ nhìn được một trong ba chất.
- **Nguyên nhân gốc**: `Settings` chỉ có `kcalTarget`, `proteinTarget` (`settings.ts:17-25`); `DayDial.tsx:97-118` in số carb/fat ăn được mà không có đích.
- **Thay đổi đề xuất**:
  1. `Settings` thêm `carbsTarget?: number` và `fatTarget?: number` (gram). **Không thêm vào `DEFAULT_SETTINGS`**. Phải copy hai trường này trong `parseSettings.ts:19-27` và khối `settings` của `parseBackup` (`backup.ts:61-70`), nếu không khôi phục sao lưu sẽ làm rơi mất (trường lạ bị bỏ). Mỗi trường: số dương hữu hạn, tối đa 2000, nếu sai thì bỏ (như `positive` hiện có).
  2. Hàm thuần `macroSplit(kcal, protein, weightKg?)` trong `domain/settings/targets.ts` để **gợi ý** khi người dùng chưa đặt: `fat = round(25% * kcal / 9)` (hoặc `0,8 g/kg` nếu có `profile.weightKg`, lấy số lớn hơn của hai, tối thiểu `20% kcal / 9`), `carbs = max(0, round((kcal - 4*protein - 9*fat) / 4))`. Ví dụ Tuấn: 2250 kcal, 180 g protein, 80 kg: fat = max(63, 64) = 64 g, carbs = (2250 - 720 - 576) / 4 = **238 g**.
  3. `GoalCard`: dưới hai ô Calo/Protein thêm nút `link` vi `Đặt mục tiêu carb và fat` / en `Set carb and fat targets`. Bấm mở thêm hai ô Carb (g), Fat (g) điền sẵn bằng `macroSplit(...)` và dòng phụ vi `Calo từ macro: 2.250 kcal` / en `Calories from macros: 2,250 kcal` (= `4p + 4c + 9f`, đổi theo khi gõ, đổi màu cảnh báo nếu lệch mục tiêu calo hơn 5%). Nút `Lưu mục tiêu` có sẵn (`GoalCard.tsx:81`) lưu cả bốn số. Nút phụ vi `Bỏ mục tiêu carb/fat` / en `Clear carb/fat targets` đặt hai trường về `undefined`.
  4. Trang chủ: **chỉ khi** có `carbsTarget` hoặc `fatTarget`, hai nhãn bên đồng hồ đổi từ `56 g` thành `56 / 238 g` (số nhỏ hơn, `text.sub`), và dưới thanh Protein thêm một dòng nhỏ vi `Carb còn 182 g, Fat còn 43 g` / en `Carbs 182 g left, fat 43 g left` (`today_.macroLeft`). Khi ăn quá: `Carb dư 12 g` / `Carbs 12 g over`. Không có `Segments` thứ hai để không dài trang. Khi chưa đặt: giữ nguyên bố cục hiện tại.
  5. Không đổi cách `suggestTargets` tính `kcal` và `protein`; `retargetFromWeight` (`targets.ts`) khi tính lại thì **xóa** `carbsTarget`/`fatTarget` (nếu giữ số cũ sẽ lệch với calo mới) và báo trong `Notice` vi `Đã tính lại calo và protein. Carb và fat đã đặt trước đó được xóa.` / en `Calories and protein recalculated. Your carb and fat targets were cleared.` (ca này hiếm; nếu IT thích thì thay bằng tính lại bằng `macroSplit`).
- **Phương án khác**: (a) đặt theo phần trăm P/C/F: người pro thường nghĩ bằng gram và g/kg, còn phần trăm làm hai nguồn sự thật cho calo; không chọn. (b) Hiện thanh `Segments` cho cả Carb và Fat: đẹp nhưng thêm ~120 dp chiều cao cho mọi người; để lại cho `p03-6` (chế độ đơn giản) quyết, hoặc bật khi người dùng đặt mục tiêu. (c) Tự động hiển thị đích mặc định suy ra cho mọi người: loại vì ép khái niệm macro lên người không quan tâm (bác Hùng).
- **File sẽ sửa**: `src/domain/settings/settings.ts`, `parseSettings.ts`, `targets.ts`, `src/domain/backup/backup.ts`, `src/features/settings/GoalCard.tsx`, `src/features/diary/DayDial.tsx`, `TodayScreen.tsx`, `src/i18n/vi.ts`, `en.ts`, `docs/PERSISTENCE.md`, `docs/FEATURES.md`.
- **Rủi ro**: **định dạng lưu và sao lưu** (xem mục 1): thiếu `parseBackup` là mất dữ liệu âm thầm, nên cần test golden. Dễ hỏng: `DayDial` đo vị trí theo hình 440x292, chữ dài hơn cần kiểm ở cỡ chữ 1,3/1,5 (`dialLabels.test.mjs` không đo phần này); `Shell.tsx:153` đổi `key` của `SettingsScreen` theo `retargets` để ô nhập đọc lại.
- **Cách kiểm**: test đơn vị `macroSplit` (Tuấn: 64 g fat, 238 g carb; người nặng 50 kg và kcal 1400 cho carb không âm; kcal nhỏ hơn 4*protein thì carb về 0), `parseSettings` bỏ giá trị `-1`/chuỗi, `backup.golden.test.mjs` thêm bản golden có hai trường mới và bản cũ không có (cả hai khôi phục đúng). Maestro: `shell/settings-profile.yaml` thêm bước đặt carb/fat và `assertVisible` "Carb còn"; flow mới `shell/macro-targets.yaml`.

## p04-3: Gợi ý tăng tạ nêu số, rep mục tiêu, quy tắc; sửa "tháp"

- **Liên quan**: u04-13, mong muốn #2 của Tuấn. **Ưu tiên P1** (rẻ, nhìn thấy ngay với mọi người tập). **Công sức S**. **Cần phòng IT quyết**: không.
- **Vấn đề**: câu `up` (`vi.ts:212`) và `more`/`hold` (`:213-214`) không nêu con số nào; ô kg đã tự điền đúng nhưng người dùng phải đoán ý của app. Tuấn nhận ra chính xác quy tắc "double progression" nhưng app không nói tên và không nói ngưỡng rep (6-10).
- **Nguyên nhân gốc**: `ExerciseCard.tsx:48,67` chỉ in `t.train.advice[advice]`, không dùng `sets` mà `advise` trả về. `advise` (`progress.ts:21-22`) trả `fresh(top + e.step, () => item.min)`: mọi set cùng một mức tạ.
- **Thay đổi đề xuất**:
  1. Đổi chữ (có số): `up`: vi `Lần trước đủ ${max} rep ở mọi set. Hôm nay tăng lên ${kg} kg, làm ${min} rep trở lên.` / en `Last time you hit ${max} reps on every set. Go up to ${kg} kg today and aim for ${min}+ reps.`; `more`: vi `Giữ ${kg} kg, cố thêm 1-2 rep mỗi set. Đủ ${max} rep ở mọi set thì tăng tạ.` / en `Stay at ${kg} kg and add 1-2 reps per set. Hit ${max} on every set, then go up.`; `hold`: vi `Giữ ${kg} kg đến khi set nào cũng đạt ${min} rep, rồi cố lên ${max}.` / en `Stay at ${kg} kg until every set reaches ${min} reps, then push to ${max}.` `first` giữ nguyên. `kg` là mức tạ cao nhất của bộ set điền sẵn, dùng `formatKg(kg, t.fmt)` (đã có) để đúng dấu phẩy và 62,5.
  2. `t.train.advice` đổi từ chuỗi sang hàm `(kg, min, max)` ở cả vi và en (kiểu `Strings` bắt thiếu khóa).
  3. Sửa tháp: trong nhánh `up`, giữ **chênh lệch giữa các set** của lần trước: set `i` = `last.sets[i].kg + e.step` (thay vì `top + step` cho mọi set), rep điền sẵn = `item.min`. Với bài chỉ một mức tạ (đa số) kết quả không đổi.
  4. Không đổi điều kiện đạt (`full`) hay `step`; bài tạ đơn tăng 2,5 kg mỗi cặp là bước lớn với người cut: ghi vào câu hỏi IT (xem dưới), không đổi ở đây.
- **Phương án khác**: nút "+2,5 kg" ngay trong thẻ: thừa vì ô đã điền sẵn. Hiện biểu đồ tạ theo thời gian: giá trị cao với pro nhưng L, để P3 (xem mục cuối).
- **File sẽ sửa**: `src/domain/training/progress.ts`, `src/features/training/ExerciseCard.tsx`, `src/i18n/vi.ts`, `en.ts` (khối `train.advice`).
- **Rủi ro**: chữ dài hơn trong thẻ mở (cỡ chữ 1,3 xuống dòng, chấp nhận được). Không đổi dữ liệu lưu. `advise` được `startSession` và `swapExercise` gọi, nên test phải bao cả hai.
- **Cách kiểm**: test đơn vị `test/training.test.mjs`: tháp 62,5/62,5/60 đủ rep -> 65/65/62,5; một mức -> như cũ; câu chữ chứa đúng `kg`. Maestro: `training/last-set.yaml` và `kg-prefill.yaml` (seed có sẵn lịch sử; kiểm `assertVisible` câu có số); `rtk grep "Giữ mức cũ" e2e/flows` để đổi các assert chữ cũ.

## p04-4: Sửa lịch tập (số set, khoảng rep, giây nghỉ, chọn bài, bỏ/thêm bài)

- **Liên quan**: u04-2 (mong muốn #2 của Tuấn), một phần u04-3. **Ưu tiên P1**. **Công sức M (giai đoạn A) + L (giai đoạn B)**. **Cần phòng IT quyết**: có (thêm trường tùy chọn vào `Training`; ADR 0004).
- **Vấn đề** (ảnh `u04-exedit`, `u04-longpress`, `u04-sessionedit`): chạm hay nhấn giữ dòng bài trong lịch không có gì xảy ra. Với PT, lịch mặc định (3x6-10 cho bài chính, `plan.ts:33-38`) chỉ là điểm xuất phát; ai cũng có bài yêu thích hay bỏ bài không có máy ở phòng. Chỉ có `Đổi bài` trong buổi, xoay vòng và chỉ trước khi tick.
- **Nguyên nhân gốc**: lịch là hàm thuần của (mục tiêu, số buổi, chỗ tập, `swaps`) (`buildPlan`, `plan.ts:43-61`); không có chỗ lưu số set/rep/nghỉ riêng, và `ExerciseList.tsx:14-18` không tương tác.
- **Thay đổi đề xuất**:
  - **Giai đoạn A (M, làm trước)**: sửa bài **đang có** trong lịch.
    1. `Training` thêm `tweaks?: Record<string, { sets?: number; min?: number; max?: number; rest?: number; hidden?: boolean }>`. Khóa là `base` của bài (đã là khóa ổn định, giống `swaps`; đổi mục tiêu/số buổi/chỗ tập không làm mất, vì `base` là id bài mặc định). `buildPlan` nhận thêm tham số `tweaks` và áp lên `items` sau khi tính `[sets, min, max, rest]` (`plan.ts:54-57`); `hidden` thì bỏ item (nhưng không bỏ nếu là bài duy nhất của buổi).
    2. `ExerciseList` thêm `onPress` tùy chọn; ở `PlanDaysCard` (xem trước buổi) và thẻ "Buổi tiếp theo" của `TrainScreen`, mỗi dòng bài là nút (`accessibilityRole="button"`, `minHeight: 48`, có mũi tên nhỏ). Chạm mở `ExerciseSheet` (Modal slide như `DishEditor`) gồm: stepper **Số set** (1-10), hai ô **Rep từ / đến** (số nguyên, từ nhỏ hơn đến; bài `time` đổi thành giây), stepper **Nghỉ** (bước 15 giây, 15-300), danh sách **Đổi bài** (mọi bài cùng nhóm động tác và hợp `place`, `options(pattern, place)`, chọn trực tiếp thay vì xoay vòng; ghi `swaps[base]`), nút `danger` vi `Bỏ bài này khỏi lịch` / en `Remove from plan`, nút `link` vi `Về mặc định` / en `Reset to default` (xóa `tweaks[base]`), và nút `Lưu`.
    3. Chữ chính (vi / en): tiêu đề sheet `Sửa bài trong lịch` / `Edit plan exercise`; dòng phụ `Áp dụng cho mọi buổi sau. Buổi đang tập không đổi.` / `Applies to all future sessions. A session in progress is unchanged.`; nhãn `Số set` / `Sets`, `Rep từ` / `Reps from`, `đến` / `to`, `Nghỉ (giây)` / `Rest (sec)`.
    4. Buổi đang tập (`active`) đã chụp sẵn bản sao `exercises`, nên sửa lịch không đụng buổi dở (`startSession` ở `session.ts`).
    5. Trong `WorkoutScreen`/`ExerciseCard`, sau khi người dùng bấm `Thêm set`/`Bớt set` thì dòng link nhỏ vi `Dùng ${n} set cho các buổi sau` / en `Use ${n} sets from now on` (chỉ hiện khi số set của bài khác số set của lịch); bấm ghi `tweaks[base].sets = n`. Giải quyết đúng nhu cầu "thêm set lần này và lưu lại" mà không cần vào sheet.
  - **Giai đoạn B (L, sau)**: **thêm bài** vào một buổi: `Training.extras?: Record<string /*dayId*/, string[] /*exercise id*/>` (id buổi đổi theo số buổi/tuần nên mất khi đổi số buổi; ghi rõ trong chữ cảnh báo), nút `Thêm bài` ở `ExerciseSheet` mở danh sách theo nhóm động tác. Chỉ làm khi A đã được dùng.
  - **Giải quyết "khó tìm"**: ở `PlanEditor`/thẻ buổi tiếp theo thêm dòng gợi ý nhỏ vi `Chạm vào bài để sửa số set, rep và đổi bài.` / en `Tap an exercise to edit sets, reps, or swap it.`
- **Phương án khác**: (a) cho sửa `Item` đầy đủ lưu thành lịch riêng (`customPlan: PlanDay[]`): linh hoạt nhưng tách khỏi `buildPlan`, mất cơ chế tự cập nhật khi đổi mục tiêu/số buổi và làm sao lưu cũ/mới khó tương thích; không chọn ở giai đoạn A. (b) Chỉ thêm nhấn giữ trong buổi: không giải quyết lịch cố định.
- **File sẽ sửa**: `src/domain/training/types.ts` (+`EMPTY_TRAINING` không đổi), `plan.ts`, `src/domain/backup/backup.ts` (khối `training`, copy và kiểm `tweaks`; thiếu là mất khi khôi phục), `src/features/training/ExerciseList.tsx`, `PlanDaysCard.tsx`, `TrainScreen.tsx`, `ExerciseCard.tsx`, mới `ExerciseSheet.tsx`, `src/i18n/vi.ts`, `en.ts` (khối `train`), `docs/PERSISTENCE.md`, `docs/FEATURES.md`.
- **Rủi ro**: **định dạng lưu và sao lưu** (như p04-2); `repository.ts` đọc `training` có kiểm tra riêng (xem `sanitizeActive` ở `session.ts`) cần cho qua `tweaks`. Dễ hỏng: `key={e.base}` trong `WorkoutScreen.tsx` đang dựa vào `base` duy nhất; `hidden` hết cả buổi; giá trị `min > max` (chặn ở sheet và ở `buildPlan`: kẹp về `min = max`). Kiểu bài `time`/`body` đang bị `buildPlan` ghi đè khoảng rep (`plan.ts:55-56`): `tweaks` phải áp **sau** dòng đó.
- **Cách kiểm**: test đơn vị `test/training.test.mjs`: `buildPlan` có `tweaks` (set/rep/nghỉ đúng, `hidden` bỏ bài, không bỏ bài duy nhất, `min > max` kẹp), đổi `days`/`goal` không mất `tweaks`; `backup.test.mjs` hai chiều. Maestro: mở rộng `training/plan-editor.yaml` (chạm "Squat tạ đòn" trong lịch, đổi set thành 5, đóng, mở lại app, `assertVisible: "5 set × .*"`); `kg-prefill.yaml` vẫn đúng.

## p04-5: "Xong buổi" khi còn nhiều set: hỏi lại, hiện "6/13 set" (gộp p01-5)

- **Liên quan**: u04-8. **Ưu tiên P2**. **Công sức S**. **Cần phòng IT quyết**: có nhẹ (cách đếm buổi trong tuần, xem dưới). **Gộp với p01-5** (cùng mục xác nhận, ngưỡng 50%); đề xuất này chỉ bổ sung góc nhìn của Tuấn.
- **Vấn đề**: bấm `Xong buổi` ở 6/13 set lưu ngay, tính là 1 buổi (1/6), và "Buổi tiếp theo" nhảy sang buổi B. Ngược lại, người cố ý kết thúc sớm (chấn thương, hết giờ) lại không muốn bị hỏi nhiều.
- **Nguyên nhân gốc**: `WorkoutScreen.tsx:121` chỉ khóa khi 0 set; `finishSession` (`session.ts`) cho bất kỳ buổi >= 1 set; `weekSummary` (`log.ts:10-17`) và `nextDay` (`plan.ts`) không phân biệt buổi dở.
- **Thay đổi đề xuất**:
  1. Theo p01-5: dưới 50% set đã tick thì bấm lần đầu đổi nhãn nút thành vi `Mới xong ${n}/${total} set. Bấm lần nữa để lưu` / en `Only ${n} of ${total} sets done. Tap again to save`, tự hủy sau 5 giây. Dùng cùng hàm `needsFinishConfirm(ticked, total)`.
  2. Lưu `planned` đã có sẵn trong `Session.exercises[].planned` (`types.ts`): ở `HistoryCard.tsx` dòng tóm tắt thêm chữ `6/13 set` khi số set làm < tổng `planned` (vi `${done}/${planned} set` / en `${done}/${planned} sets`). **Không cần trường mới.**
  3. **Không đổi** cách đếm buổi trong tuần và `nextDay` ở bước này; ghi vào câu hỏi IT: nếu muốn "buổi dở không tính", ngưỡng đề xuất là `>= 50% set theo kế hoạch`, tính được từ `planned` nên áp được cả cho dữ liệu cũ.
- **Phương án khác**: hộp thoại hệ thống (loại, thêm một lớp bấm; xem p01-5). Tuần đếm theo tỷ lệ set (`0,46 buổi`): số lẻ khó hiểu, loại.
- **File sẽ sửa**: `src/features/training/WorkoutScreen.tsx`, `HistoryCard.tsx`, `src/domain/training/session.ts` (`needsFinishConfirm` nếu p01-5 chưa làm), i18n.
- **Rủi ro**: thấp, không đổi dữ liệu. Android Back khi đang ở trạng thái xác nhận (p01-5 đã nêu).
- **Cách kiểm**: test đơn vị `needsFinishConfirm`; `test/trainingFormat.test.mjs` cho chữ `6/13 set` ở vi và en. Maestro: `training/set-entry.yaml`, `one-set.yaml` (bấm `Xong buổi` hai lần khi dưới 50%).

## p04-6: Thanh nghỉ gọn lại khi bàn phím mở

- **Liên quan**: u04-11. **Ưu tiên P2**. **Công sức S**. **Cần phòng IT quyết**: không.
- **Vấn đề** (ảnh `u04-dbg`): bàn phím mở + thanh nghỉ cao 64 dp+ làm vùng cuộn còn nhỏ, set 3 bị cắt nửa dưới. Người đang gõ set 2 vẫn thấy ô của mình, nhưng không thấy ô kế tiếp và nút tick.
- **Nguyên nhân gốc**: `WorkoutScreen.tsx:126` đặt `RestBar` (`RestBar.tsx:24`, `minHeight: 64`, số 32 pt) làm anh em dưới `ScrollView`; bàn phím đẩy cả khối lên (`Shell.tsx:102` KAV) nên thanh nghỉ nằm ngay trên bàn phím. `automaticallyAdjustKeyboardInsets` chỉ có tác dụng iOS.
- **Thay đổi đề xuất**:
  1. `WorkoutScreen` đọc `Keyboard` (sự kiện `keyboardDidShow/Hide`, đã có mẫu ở `useKeyboardScroll.ts`) và truyền `compact` xuống `RestBar`. `compact`: một dòng cao 40 dp, chữ `1:31` cỡ 20, nút `+15s` và `Bỏ qua` giữ chữ thường (vi `+15 giây` rút thành `+15s` chỉ ở chế độ gọn; en `+15s`). Khi bàn phím đóng trở về dạng đầy đủ.
  2. Khi bàn phím mở, `ScrollView` thêm `paddingBottom` = chiều cao thanh nghỉ để ô cuối cuộn được lên khỏi thanh.
  3. Không đổi vị trí thanh nghỉ (không nổi đè), vì dưới bàn phím thì người dùng không bấm được.
- **Phương án khác**: ẩn thanh nghỉ khi bàn phím mở: loại vì mất đồng hồ giữa lúc gõ số lần kế tiếp. Chuyển thanh nghỉ lên đầu màn: thay đổi lớn, người dùng quen vị trí dưới.
- **File sẽ sửa**: `src/features/training/WorkoutScreen.tsx`, `RestBar.tsx`, i18n (`train.moreRestShort`).
- **Rủi ro**: thấp; chỉ bố cục. Dễ hỏng: cỡ chữ 1,3/1,5 (kiểm bằng `font_scale`), và `accessibilityLiveRegion` của thanh nghỉ phải giữ.
- **Cách kiểm**: không có logic thuần. Maestro: `training/set-entry.yaml` (tick set 1, mở bàn phím ở set 2, `assertVisible: "Set 3"` còn thấy được); chụp ảnh ở font 1,0 và 1,5 theo `docs/TESTING.md`.

## p04-7: Xuất CSV (nhật ký món, cân nặng, set tập)

- **Liên quan**: u04-15. **Ưu tiên P2** (giá trị cao với nhóm pro và cho "dữ liệu của tôi", ít cho người dùng phổ thông). **Công sức M**. **Cần phòng IT quyết**: có nhẹ (quyền riêng tư của file ra khỏi máy; thêm kiểu `mime` vào cổng `FileExchange`).
- **Vấn đề**: chỉ có `Sao lưu ra file` (JSON dùng để khôi phục, `BackupCard.tsx`); Tuấn muốn mở bằng Excel/Google Sheets để tự phân tích (cân nặng theo tuần, protein trung bình, tổng khối lượng theo bài).
- **Nguyên nhân gốc**: chỉ có `buildBackup` (`backup.ts`); `saveFile` cố định `type: 'application/json'` và dọn file cũ chỉ theo mẫu `gymfood-*.json` (`fileExchange.ts:10,24`).
- **Thay đổi đề xuất**:
  1. Hàm thuần mới `src/domain/backup/csv.ts`: `buildCsv(data: AppData, kind: 'meals' | 'body' | 'sets'): string`. UTF-8 có BOM (`\uFEFF`) để Excel đọc tiếng Việt; dấu ngăn cách `,`, số thập phân dấu chấm (CSV quốc tế; ghi rõ ở chữ); ô chứa `,`, `"`, xuống dòng thì bọc `"` và nhân đôi `"`; **chống chèn công thức**: ô văn bản bắt đầu bằng `=`, `+`, `-`, `@` thì thêm `'` phía trước (tên món do AI hoặc người dùng gõ).
     - `meals`: `date,time,meal_id,dish,method,grams,kcal,protein_g,carbs_g,fat_g,removed` (một dòng mỗi món, bỏ ảnh `thumb`; món `removed` ghi cờ).
     - `body`: các cột của `BodyEntry` (cân nặng, eo...).
     - `sets`: `date,session_id,day,exercise,set,kg,reps` (một dòng mỗi set; khối lượng tính được bằng bảng tính).
  2. `BackupCard`: thêm nút `ghost` vi `Xuất CSV` / en `Export CSV`, bấm hiện ba lựa chọn (`Nhật ký món` / `Food log`, `Cân nặng` / `Weight`, `Set tập` / `Training sets`), mỗi lựa chọn gọi `files.save('gymfood-meals-2026-12-18.csv', csv, 'text/csv')`.
  3. Cổng `FileExchange.save(name, text, mime = 'application/json')` (`ports.ts:110`): thêm tham số có mặc định nên không phá bản giả hiện có; `fileExchange.ts` dùng `mime`, và mẫu dọn file cũ mở rộng thành `/^gymfood-[\w.-]*\.(json|csv)$/` (bảo đảm file CSV chứa nhật ký ăn không nằm lại trong cache, đúng lý do ở comment dòng 9).
  4. Chữ phụ vi `File CSV mở được bằng Excel hoặc Google Sheets. Không chứa API key hay mã truy cập.` / en `Opens in Excel or Google Sheets. It contains no API key or access code.`
- **Phương án khác**: một file CSV duy nhất (gộp ba bảng): loại vì ba bảng có hình dạng khác nhau, khó dùng. Gửi qua Health/Drive tự động: ngoài phạm vi.
- **File sẽ sửa**: mới `src/domain/backup/csv.ts`, `src/features/settings/BackupCard.tsx`, `src/services/ports.ts`, `src/infra/files/fileExchange.ts`, `src/testing/fakes.ts`, i18n, `docs/FEATURES.md`.
- **Rủi ro**: không đổi định dạng lưu hay sao lưu. Quyền riêng tư: file ra khỏi máy tùy người dùng chọn nơi gửi (giống sao lưu hiện có). Dễ hỏng: BOM làm lệch một số trình đọc (chấp nhận); `Share.open` với `type: 'text/csv'` trên iOS.
- **Cách kiểm**: test đơn vị `test/csv.test.mjs`: bọc dấu `,` và `"`, tên món `=HYPERLINK(...)` bị vô hiệu, tiếng Việt giữ dấu, số có dấu chấm thập phân, `thumb` không xuất hiện, dữ liệu rỗng cho đúng một dòng tiêu đề. `adapters.test.mjs` cho `mime`. Maestro: thêm bước trong flow sao lưu hiện có (nút `Xuất CSV` thấy được).

## p04-8: Giải thích số mục tiêu (duy trì, mức thiếu hụt, g/kg protein)

- **Liên quan**: u04-4, một phần u04-10. **Ưu tiên P2**. **Công sức S**. **Cần phòng IT quyết**: có, về một con số y khoa (protein khi cut, xem câu hỏi IT).
- **Vấn đề**: "2260 kcal / 160 g" xuất hiện không kèm lý do (ảnh `u04-goalpick2`); Tuấn phải tự tính Mifflin-St Jeor mới tin được (số hợp lý: 2755 - 500 = 2255, app 2260, làm tròn 10). Người mới cũng cần hiểu "thiếu hụt" để không tự hạ thêm.
- **Nguyên nhân gốc**: `suggestTargets` (`targets.ts:9-26`) chỉ trả `kcal`, `protein`, `notes`; `GoalCard` chỉ hiện chữ chung `t.settings.formula` (`vi.ts`, "Công thức Mifflin-St Jeor chỉ cho con số để bắt đầu...").
- **Thay đổi đề xuất**:
  1. `suggestTargets` trả thêm `tdee` và `delta` (số đã tính, `Math.round`) và `perKg` (đang là biến cục bộ, `targets.ts:25`). Không đổi giá trị kcal/protein trả về.
  2. `GoalCard` sau khi bấm `Tính mục tiêu` hiện một dòng `text.sub` dưới nút: vi `Duy trì khoảng 2.755 kcal. Giảm mỡ trừ 500, nên 2.260 kcal. Protein 2,0 g mỗi kg × 80 kg = 160 g.` / en `Maintenance is about 2,755 kcal. Fat loss subtracts 500, so 2,260 kcal. Protein 2.0 g per kg × 80 kg = 160 g.` Ba mẫu theo dấu của `delta` (`Giảm mỡ trừ`, `Tăng cơ cộng`, `Giữ cân`); câu `floor` (`notes`) giữ nguyên.
  3. Dòng này mất khi người dùng gõ tay calo/protein (đã không còn đúng), để tránh mâu thuẫn.
  4. **Không đổi** `perKg` ở bước này.
- **Phương án khác**: thêm chip chọn tốc độ giảm cân (0,25/0,5/0,75 kg mỗi tuần) và g/kg protein: hữu ích với pro (u04-4) nhưng thêm ba khái niệm cho mọi người và thêm trường lưu (`rate`); để lại nếu IT muốn (P3). Hiện BMR: người dùng phổ thông không cần.
- **File sẽ sửa**: `src/domain/settings/targets.ts`, `src/features/settings/GoalCard.tsx`, i18n (`settings.explain`).
- **Rủi ro**: không. Chỗ dễ hỏng: làm tròn `delta` cho cut (`-min(500, tdee*0.2)`); câu dài ở cỡ chữ 1,3.
- **Cách kiểm**: test đơn vị: nam 28 tuổi 178 cm 80 kg hoạt động 1,55 cut -> `tdee 2755`, `delta -500`, `kcal 2260`, `protein 160` (số của Tuấn, nên đưa vào test hiện có của targets). Maestro: `shell/settings-profile.yaml` thêm `assertVisible: "Duy trì khoảng .*"`.

## p04-9: Ghi nhanh món quen, sao chép bữa/ngày hôm qua (gộp p02-1, p02-8)

- **Liên quan**: u04-6, u04-15. **Ưu tiên P2**. **Công sức M**. **Cần phòng IT quyết**: không. **Gộp với p02-1** (`recentDishes`, chip "Món hay ăn", `mealFromDish`) và **p02-8** (`duplicateMeal`); không lặp lại thiết kế, chỉ bổ sung góc nhìn của Tuấn.
- **Vấn đề (góc nhìn Tuấn)**: người cut ăn lặp lại gần như cùng bộ món mỗi ngày (yến mạch, ức gà, whey); MyFitnessPal có "copy bữa hôm qua". Ở app này mỗi lần phải chụp lại (tốn lượt AI, kết quả lệch vài chục kcal giữa hai lần chụp) hoặc `Thêm món` gõ tên (ảnh `u04-add`: chỉ có tên, gram, cách nấu; mock trả 400 cố định nên số không đáng tin trong bản test, nhưng thiếu ô gợi ý tên là thật).
- **Nguyên nhân gốc**: như p02-1: không có đường tạo bữa từ món đã biết; `favourites` đòi >= 2 lần và chỉ phục vụ gợi ý (`suggest.ts:49-66`).
- **Bổ sung ngoài p02-1/p02-8**:
  1. **Số chính xác phải đi theo bản sao**: `mealFromDish`/`duplicateMeal` giữ `kcal/protein/carbs/fat` và cờ `manual` đúng như lần ăn trước (số Tuấn đã tự sửa không bị tính lại). Test bắt buộc.
  2. `DishEditor` chế độ Thêm món (p02-1 mục 4): chip "Gần đây" hiện **kèm kcal và protein** (`Ức gà luộc · 165 kcal · 31 g`) để người theo macro chọn đúng; chạm điền cả bốn số vào `typed` nên **không gọi AI** (kết hợp p04-1 mục 1).
  3. Nút "Ghi lại hôm nay" ở `MealScreen` (p02-8): thêm biến thể `Ghi lại cả ngày` / `Log this whole day again` ở tiêu đề các ngày cũ trong `DiaryList` (một chạm sao chép toàn bộ bữa của ngày đó sang hôm nay, mỗi bữa giữ giờ cũ nhưng ngày hôm nay, có `Hoàn tác` toast). Với người ăn theo kế hoạch đây là thao tác dùng nhiều nhất. Nếu p02-8 chưa làm, làm trước phần này.
- **Phương án khác**: thư viện món/mã vạch kiểu MFP: ngoài phạm vi (cần dữ liệu, bảo trì). Lưu "bữa mẫu" có tên: đẹp nhưng thêm kiểu dữ liệu; `Ghi lại cả ngày` giải quyết 80% nhu cầu.
- **File sẽ sửa**: như p02-1/p02-8, cộng `src/features/diary/DiaryList.tsx`, `src/domain/meals/meals.ts` (`duplicateDay`).
- **Rủi ro**: như p02-1/p02-8 (không đổi định dạng; dung lượng `thumb` nếu giữ ảnh, đề xuất cho `duplicateDay` **bỏ** `thumb` để không nhân ảnh). Dễ hỏng: chồng lặp 60 bữa còn `thumb` (`PERSISTENCE.md`).
- **Cách kiểm**: test `duplicateDay` (id mới, đúng số lượng bữa, giữ `manual`, bỏ `aiName`/`missedByApp`/`removed`, `createdAt` thuộc hôm nay); flow `meal/log-again.yaml` dùng seed `clock-and-old-days.seed.sh` có sẵn.

## p04-10: Mục tiêu "chưa lưu", ngày tập theo thứ (tùy chọn), quyền thông báo

- **Liên quan**: u04-9, u04-3, u04-14. **Ưu tiên P3**. **Công sức S** (từng mục). **Cần phòng IT quyết**: không (mục 2 nếu làm thì thêm trường tùy chọn).
- **1. Dấu hiệu "chưa lưu" ở mục tiêu (u04-9)**: `GoalCard.tsx:41-42` đã biết `changed`. Khi `changed` thì ngay trên nút `Lưu mục tiêu` thêm chữ vi `Chưa lưu. Bấm Lưu mục tiêu để áp dụng.` / en `Not saved yet. Tap Save target to apply.` màu cảnh báo (`c.warn`). Nếu QE xác nhận số gõ dở **thật sự** mất khi đổi tab (mã cho thấy không), điều tra `key` của `SettingsScreen` (`Shell.tsx:153`) trước khi sửa. Cần thêm flow `shell/settings-keyboard.yaml` đoạn: gõ calo, chuyển sang Nhật ký, quay lại, `assertVisible` giá trị còn nguyên.
- **2. Ngày tập theo thứ (u04-3)**: hiện thiết kế có chủ ý là "buổi tiếp theo, không gắn với thứ" (`plan.ts`, comment trước `nextDay`). Đề xuất **không** làm thành lịch theo thứ ở vòng này (rủi ro lệch: bỏ lỡ một ngày thì cả tuần sai). Nếu muốn: `Training.weekdays?: number[]` (thứ 2 = 1... độ dài = `days`) chỉ để **nhắc** "Hôm nay là ngày tập" và đánh dấu ô tuần, `nextDay` giữ nguyên. Để IT quyết có nhu cầu thật hay không.
- **3. Quyền thông báo giữa buổi (u04-14)**: **gộp với p01-6** (giải thích trước bằng `Notice` trong màn tập và chỉ hỏi khi người dùng bấm `Cho phép`). Bổ sung góc nhìn Tuấn: hộp xin quyền xuất hiện đúng lúc đang cố gõ kg của set tiếp theo và làm mất tập trung giữa các set; nên xin quyền ở **lúc bắt đầu buổi đầu tiên** (nút `Bắt đầu tập` → trước khi vào màn tập, một dòng giải thích) hoặc ở màn Lịch tập, không phải lúc tick set. Việc "Allow phải bấm hai lần" chưa tái hiện được (xem mục môi trường test).
- **File sẽ sửa**: mục 1 `src/features/settings/GoalCard.tsx`, i18n; mục 3 theo p01-6.
- **Rủi ro**: thấp (mục 1). **Cách kiểm**: `shell/settings-keyboard.yaml`; p01-6 cho mục 3.

---

## Không đề xuất (đã đúng hoặc ngoài phạm vi)

- Ghi set: giữ nguyên toàn bộ hành vi Tuấn khen (dấu phẩy, 62,5/22,25, điền kg xuống set dưới, báo khi tick thiếu kg `session.ts:toggleSet`, đồng hồ nghỉ theo từng bài). Mọi đề xuất trên phải không làm hỏng các điểm này.
- **Biểu đồ tạ theo bài / 1RM / RPE / ghi chú set / đơn vị lb** (u04-15): giá trị cao với pro nhưng L và mở rộng `LoggedSet` (định dạng lưu). Nếu IT muốn một bước nhỏ: hiện `Tốt nhất: 62,5 kg × 8` trong thẻ bài (tính từ `sessions`, không đổi dữ liệu). Chưa đề xuất chính thức để giữ app cho người dùng phổ thông.
- **Quét mã vạch thật** (u04-15): đã có `Quét nhãn` bằng mã vạch + OFF (`FEATURES.md`); lời "chỉ đọc nhãn bằng AI" của Tuấn là chưa thử `Gõ số dưới mã vạch`. Không phải thiếu tính năng.
- **Mức protein cho cut = 2,0 g/kg** (u04-4): chấp nhận được và nằm trong khoảng 1,6-2,4 g/kg; đổi mặc định là quyết định y khoa/sản phẩm (câu hỏi IT 2).
- **Gộp hai nơi đổi mục tiêu** (u04-10) và **mã truy cập nằm cuối Cài đặt** (bước 1 của hành trình): đã được p02-4, p02-5, p03-1, p03-3 xử lý (thiết lập mục tiêu lần đầu, đưa `ConnectionCard` lên đầu khi chưa kết nối). Không lặp lại.
- **Chữ "nguyên liệu" không rõ nghĩa** (u04-7): do dữ liệu máy chủ giả (`mock-server.mjs:10`, `ingredients: ['nguyên liệu']`). Chữ "Nguyên liệu:" của app là chữ thường dùng.

## Hiện tượng do môi trường test (không phải lỗi app)

- **Mọi ảnh ra "Cơm trắng + Sườn nướng", tính lại món luôn ra 400 kcal / P20 / C40 / F15** (u04-6, và dòng "Thêm món 400 kcal" trong mục 4 của báo cáo): `e2e/mock-server.mjs`. Số tổng cộng đúng với phép cộng của Tuấn nên chỉ chứng minh phần **cộng** đúng, không đánh giá được độ chính xác nhận diện.
- **"Món khác A / B"** và **"Nguyên liệu: nguyên liệu"** (u04-7): `mock-server.mjs:10`.
- **"App đoán đúng 66%"** (sau khi xóa món): theo định nghĩa của `dishOutcome` (so tên, `learning.ts`); với dữ liệu giả chỉ có 3 món nên một món thêm tay/xóa làm tụt mạnh. Chữ khó hiểu là thật, đã có p01-7/p02-10/p03-7.
- **Phải gõ địa chỉ máy chủ, mã truy cập nằm cuối Cài đặt** (bước 1): bản debug để `SERVER_URL = ''` (`config.ts`); bản thật ẩn ô địa chỉ và key (`ConnectionCard.tsx:16`). Phần thông báo "Claude API key" vẫn sai ở bản thật (p02-5, p03-1).
- **Công cụ `ui` đôi khi trả giá trị cũ của ô kg/rep**: `SetInput` là `TextInput` có điều khiển (`value={set.kg}`, `SetInput.tsx`), `typeIntoSet` thuần (`session.ts`); không thấy đường nào để ô hiện số khác với state. Coi là giới hạn uiautomator (accessibility text trễ so với ô vừa gõ), không phải lỗi app.
- **"Lịch sử ghi 3 phút cho cả buổi"**: Tuấn thao tác nhanh trong bản test (đo từ `startedAt` đến `finishedAt`, `HistoryCard.tsx` dùng `Math.round(... / 60000)` tối thiểu 1). Buổi tập thật dài hơn; không phải lỗi.
- **Hộp xin quyền thông báo tiếng Anh, "Allow" phải bấm hai lần**: hộp là của hệ điều hành (giả lập đặt tiếng Anh; Android 13+ đôi khi cần chạm lần hai trên giả lập khi hộp chưa nhận focus). Phần app tự quyết định (xin quyền khi tick set đầu) vẫn là thật, p01-6.
- **Đồng hồ giả lập 20:12 / ngày 18/12**: giờ bữa ăn trong danh sách là giờ giả lập.

## Câu hỏi cho phòng IT

1. **Định dạng lưu (p04-2, p04-4)**: chấp nhận thêm `Settings.carbsTarget?`, `fatTarget?` và `Training.tweaks?` (cả ba tùy chọn, chỉ thêm) có cần ADR mới theo `docs/adr/0004-dinh-dang-dong-bang.md` không? Cả `parseSettings.ts`, `backup.ts` (khối `settings` và `training`) và `repository.ts` phải copy trường mới, nếu không khôi phục/đọc sẽ làm rơi dữ liệu; có đồng ý bắt buộc test golden hai chiều không?
2. **Protein khi cut (p04-8 / u04-4)**: giữ 2,0 g/kg hay 2,2 g/kg cho nhóm tập luyện? Trong khi `perKg` chung cho mọi tuổi (`targets.ts:25`), bác Hùng 58 tuổi có thể không hợp 2,2. Nếu muốn đổi thì cần theo `age`/`activity` và có người duyệt chữ cảnh báo.
3. **Calo suy ra từ macro (p04-1)**: chấp nhận cách **chênh lệch** (giữ phần dư của AI) thay vì 4/4/9 thuần? Ngưỡng cảnh báo lệch 15% (nền 20 kcal) có hợp không?
4. **Buổi tập dở (p04-5)**: có muốn đếm tuần và `nextDay` chỉ cho buổi đạt `>= 50%` set theo kế hoạch? Đổi này làm số "x/6 buổi" của người dùng cũ thay đổi (tính được từ `planned`, không cần dữ liệu mới). Nếu chưa thì chỉ làm xác nhận và nhãn `6/13 set`.
5. **Bước tăng tạ (p04-3)**: `step = 2,5` cho cả bài tạ đơn mỗi tay (`db_shoulder_press`, `exercises.ts:40`) là bước lớn (5 kg cho cặp). Có muốn bước 1 kg cho tạ đơn nhóm vai/tay (đã có cho `lateral_raise`, `db_curl`)?
6. **Xuất CSV (p04-7)**: chấp nhận dấu `,` và số thập phân `.` (quốc tế) hay cần phiên bản `;`/`,` cho Excel tiếng Việt? Chấp nhận mở rộng `FileExchange.save` thêm tham số `mime`?
7. **Phạm vi nhóm pro**: mục tiêu carb/fat, sửa lịch, CSV có đi ngược định hướng "người dùng phổ thông Việt Nam"? Đề xuất của tôi: p04-2 ẩn sau nút phụ, p04-4 giai đoạn A chỉ hiện khi chạm bài, p04-7 nằm trong thẻ Sao lưu; không có mục nào thay đổi màn mặc định của người mới.
8. **QE cần thử tay**: (a) u04-9: gõ calo ở Cài đặt, đổi tab, quay lại, số còn không (mã nói còn); (b) "Allow" hai lần trên máy thật Android 13+; (c) thanh nghỉ + bàn phím ở font 1,3/1,5 (p04-6) trước và sau.

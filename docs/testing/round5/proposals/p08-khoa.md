# p08 - Đề xuất cải tiến từ u08 (Anh Khoa, 40 tuổi, chạy marathon nghiệp dư, đeo đồng hồ chạy bộ)

Người viết: kỹ sư p08, bênh vực nhóm người tập sức bền và người dùng thiết bị đeo. Giữ nguyên tắc: GymFood là app phổ thông cho người ăn uống và tập có kiểm soát, **không** trở thành app chạy bộ chuyên dụng (không pace, không vùng nhịp tim, không bản đồ GPS). Chỉ làm phần nhỏ nhất đủ để người chạy bộ và người đạp xe, bơi, đi bộ không thấy app "mù" trước buổi tập của họ.

Đã đọc: `u08-khoa.md`, p01, p02, p03, p04, p05 (p06, p07 chưa có lúc viết), `PERSISTENCE.md`, ADR 0006, mã ở `src/domain/training/*`, `src/features/training/WeekCard.tsx`, `src/features/body/*`, `src/infra/health/health.android.ts`, `src/domain/settings/targets.ts`, `AndroidManifest.xml`. Chưa mở ảnh chụp; kết luận dựa trên báo cáo và mã.

## Tóm tắt xác minh các vấn đề u08

| Vấn đề | Kết luận | Nguyên nhân gốc / ghi chú |
|---|---|---|
| u08-1 chỉ +10/+20/+30 | **Thật** | `WeekCard.tsx:31-33` cố định `[10, 20, 30]`; `addCardio(t, minutes, at)` (`log.ts:5`) chỉ nhận phút; kiểu `cardio: { at, minutes }[]` (`types.ts`, cuối `Training`). Không có loại, km, calo. |
| u08-2 không có calo đốt, "còn lại" không đổi | **Thật, và nửa là cố ý** | `DayDial target={settings.kcalTarget}` (`TodayScreen.tsx:68`) và `Suggestions kcalLeft` (`:87`) không đọc `training` nào. Không có hàm tính calo vận động ở `domain/`. Việc "không cộng" là hợp lý ở mặc định (xem p08-3), nhưng **không hiện con số** thì không hợp lý. |
| u08-3 Health Connect nằm cuối màn Cân nặng | **Thật** | `BodyScreen.tsx:100` đặt `StepsCard` cuối trang; `SettingsScreen` không có thẻ Sức khỏe. Nút là `Button kind="ghost"` (`StepsCard.tsx:31`) nhưng nhãn `showSteps` ("Đồng bộ với ứng dụng Sức khỏe", `vi.ts:338`) và `stepsNote` ngay dưới nó đọc như một đoạn mô tả. |
| u08-4 không có trạng thái sau khi kết nối | **Thật** | `useHealthSync.ts` chỉ có `steps` (null hoặc mảng) và `error`; không có "đã kết nối" và không có giờ đồng bộ. Khi quyền ok mà không có dữ liệu thì `weekOfSteps()` trả 7 ngày `0` (`health.android.ts`, `result.COUNT_TOTAL ?? 0`) và `StepsCard.tsx:20-29` vẽ số `0` lớn cùng 7 dòng trống, không phân biệt "chưa có dữ liệu" với "đi 0 bước". |
| u08-5 không xin quyền đọc buổi tập | **Thật, theo thiết kế** | `connect()` (`health.android.ts`) xin `read Steps`, `read Weight`, `write Weight`, `write ExerciseSession`; manifest `AndroidManifest.xml:10-13` khớp. Đây là quyết định về quyền, thuộc phòng IT (p08-5). |
| u08-6 không có lịch chạy + sức mạnh | **Thật** | `Training` chỉ có `days`, `place`, `goal` (`types.ts`); `plan.ts` chỉ 4 mục tiêu và mẫu tạ. |
| u08-7 mức vận động / carb | **Một phần thật** | 4 nấc 1,2 / 1,375 / 1,55 / 1,725 (`GoalCard.tsx:12`), nhãn `vi.ts:397`. Anh Khoa chọn đúng nấc cao nhất và ra 2.720 kcal, đúng: BMR = 10·68 + 6,25·175 − 5·40 + 5 = 1.579; ×1,725 = 2.723 -> 2.720. Carb: gộp p04-2. |
| u08-8 ô số bị lệch "4068" | **Do môi trường test** | Công cụ gõ tự động trên bàn phím giả lập. Không đề xuất. |
| u08-9 "0 phút" khi tập, quyền thông báo | **Một phần thật** | `WorkoutScreen.tsx:95` dùng `Math.floor(... / 60000)`: phút đầu tiên luôn là "0 phút". Buổi thử của anh Khoa chỉ vài chục giây nên cái "0" là đúng về số học nhưng trông như hỏng. Quyền thông báo: gộp p01-6. |
| u08-10 "App đoán đúng 100%" sau khi sửa gram | **Thật, đã có người xử lý** | Gộp p01-7 / p03-7 (so tên món, không so gram). Không thêm. |
| u08-11 carb không có đích, cardio không hiện trên Hôm nay | **Thật** | Carb: gộp p04-2. Cardio trên Hôm nay: p08-2. |
| u08-12 "Ăn bằng mức tiêu hao." | **Thật, chữ khó hiểu** | `vi.ts:182` (mục tiêu `maintain`), cụm này đứng một mình; tương tự `cut`: "Mỡ giảm chủ yếu nhờ ăn ít hơn mức tiêu hao" (`vi.ts:180`). Người dùng tưởng app có đo "mức tiêu hao". Xem p08-6. |
| u08-13 cân nặng chờ 3 lần | **Chấp nhận** | Cố ý (có giải thích). Không đề xuất. |

## Cân nhắc chung về calo vận động (đọc trước p08-2, p08-3)

1. **Đồng hồ hay đo dư.** Calo hoạt động trên đồng hồ chạy bộ thường lệch 10-40% so với đo thật. Mọi con số app hiện ra phải có chữ "ước tính" và làm tròn đến 10 kcal.
2. **Không nên cộng toàn bộ.** Khuyến nghị thường gặp (và cách các app lớn làm có thể chỉnh): cộng một phần, khoảng 50%, và chặn trần. Lý do: lệch thiết bị, người ta ăn bù quá tay sau buổi chạy ("tôi vừa chạy 10 km"), và nhiều người ăn theo calo vận động mà không cân thực sự.
3. **Tính hai lần.** Mục tiêu hiện đã nhân hệ số vận động (`suggestTargets`, `targets.ts:9`: `tdee = bmr * p.activity`). Với "Tập 6-7 buổi/tuần" (×1,725) phần cộng thêm so với ít vận động (×1,2) là 0,525 × 1.579 ≈ **830 kcal/ngày** đã nằm sẵn trong 2.720. Thực tế anh Khoa đốt khoảng: 4-5 buổi chạy ×(~620 kcal) + 1,5 buổi tạ ×(~250) ≈ 3.100-3.500 kcal/tuần ≈ **450-500 kcal/ngày trung bình**. Tức nấc 1,725 đã *hào phóng* với anh; cộng thêm chạy 10 km vào 2.720 là cộng hai lần. **Hệ quả thiết kế**: cộng calo vận động chỉ an toàn khi người dùng chọn nấc thấp ("Ít vận động" hoặc "1-3 buổi") làm nền, hoặc khi cộng ít. Phải nói điều này bằng chữ, không giấu.
4. **Ước tính khi không có đồng hồ**: `kcal = MET × cân nặng (kg) × giờ`, đó là calo *toàn phần* (gồm 1 MET nghỉ). Để cộng vào ngân sách nên dùng **calo ròng** = `(MET − 1) × kg × giờ`. MET tham khảo (Compendium of Physical Activities): chạy ~10,9 km/h ≈ 11; chạy 9,7 km/h = 9,8; đi bộ nhanh 6 km/h = 4,3; đạp xe vừa = 7,5 (đua 8-10; thong thả 4); bơi vừa = 6; tạ tổng quát = 3,5; tạ nặng = 6. Ví dụ anh Khoa 10 km / 55 phút / 68 kg: tốc độ 10,9 km/h -> MET 11 -> toàn phần 11×68×0,917 = **686 kcal**, ròng **613 kcal**, hiện "khoảng 600-700 kcal".
5. **Mô hình khi có km**: nếu có quãng đường, dùng quy tắc `ròng ≈ 0,9-1,0 kcal × kg × km` cho chạy/đi bộ (ít phụ thuộc tốc độ hơn MET), lấy `MET × kg × giờ` cho loại khác. Một công thức đơn giản duy nhất cho v1: **chạy: ròng = 0,95 × kg × km** nếu có km, nếu không thì MET theo bảng; ghi chú trong mã là xấp xỉ.

---

## p08-1: Ghi một buổi cardio đúng nghĩa: phút tự do, loại hình, quãng đường tùy chọn

- **Vấn đề u08**: u08-1 (chặn với người chạy), một phần u08-11. Gộp góc nhìn với **p03-8 (A)** (nút nhanh +15/+30/+45 cho kiểu "đi bộ là chính"): hai đề xuất cùng sửa `WeekCard`; làm chung một lần, nút nhanh theo p03-8 và ô nhập theo p08-1.
- **Ưu tiên**: **P1**. **Công sức**: M. **Phòng IT quyết**: có (thêm trường vào `Training`, định dạng đóng băng).
- **Vấn đề (bằng chứng)**: anh chạy 10 km / 55 phút, chỉ ghi được bội số 10: bấm +30 rồi +20 ra 50/150 (ảnh `202508-u08-20`). Không ghi được loại hình nên không tính được calo (p08-2).
- **Nguyên nhân gốc**: `WeekCard.tsx:31-33` (ba nút cố định); `log.ts:5` `addCardio(t, minutes, at)`; kiểu `cardio: { at: number; minutes: number }[]`.
- **Thay đổi đề xuất**
  1. **Dữ liệu** (chỉ thêm trường tùy chọn, không đổi tên): `cardio: { at: number; minutes: number; type?: CardioType; km?: number }[]` với `type: 'run' | 'walk' | 'bike' | 'swim' | 'other'`. Bản ghi cũ không có `type` coi như `other` (hiện là "Cardio"). **Không cần đổi định dạng lưu hay chạy chuyển đổi**; bản cũ đọc lại bình thường.
  2. **Bắt buộc sửa `parseBackup`**: `backup.ts:92` hiện chỉ giữ `at` và `minutes` (`.map((c) => ({ at: c.at, minutes: c.minutes }))`); nếu không thêm `type`/`km` thì khôi phục sao lưu **âm thầm làm rơi** hai trường mới (đúng bẫy p04-2 đã nêu). Hợp lệ: `type` thuộc danh sách trên, `km` là số hữu hạn trong (0, 1000]; sai thì bỏ riêng trường đó, giữ bản ghi. Cũng sửa `docs/PERSISTENCE.md` (bảng định dạng, dòng `gymfood.training.v1`).
  3. **Giao diện** (`WeekCard`, giữ vị trí hiện tại): giữ ba chip nhanh (đổi thành `+15`, `+30`, `+45` nếu p03-8 được chọn, còn không giữ nguyên `+10/+20/+30` để không phá flow) và thêm chip `Ghi buổi tập khác...` / `Log a workout...`. Bấm mở `Modal` nhỏ (kiểu `BodyForm`/ô nhập có sẵn) gồm:
     - Hàng chip loại: vi `Chạy` / `Đi bộ` / `Đạp xe` / `Bơi` / `Khác`, en `Run` / `Walk` / `Cycle` / `Swim` / `Other` (mặc định lần gần nhất).
     - Ô `Số phút` / `Minutes` (số nguyên 1-600, bàn phím số). Có dấu `:` thì không cần; v1 chỉ phút.
     - Ô `Quãng đường (km), có thể bỏ trống` / `Distance (km), optional` (dùng `parseAmount` có sẵn để chấp nhận `10,5` và `10.5`; 0 < km ≤ 1000).
     - Dòng xem trước (sau p08-2): `Ước tính khoảng 610 kcal` / `About 610 kcal (estimate)`.
     - Nút `Lưu` / `Save`; lỗi nhập hiện ngay dưới ô như `parseTarget` đang làm.
  4. Danh sách tuần: dưới thanh phút, liệt kê các bản ghi tuần này mới nhất trước, mỗi dòng `Chạy · 55 phút · 10 km · ~610 kcal` / `Run · 55 min · 10 km · ~610 kcal` kèm nút xóa từng dòng (hiện chỉ `undoCardio` bỏ cái cuối cùng, `log.ts:6`). Thêm `removeCardio(t, at)` thuần.
  5. `weekSummary` (`log.ts:11-19`) giữ nguyên cách cộng phút; có thể thêm `km` tuần cho dòng phụ `Tuần này: 38 km` chỉ khi có bản ghi chạy/đạp xe có km.
  6. Trần `slice(-200)` ở `addCardio` giữ nguyên.
- **Phương án khác đã cân nhắc**: (a) chỉ thêm ô phút tự do, không loại và không km: rẻ nhất (S), nhưng không tính được calo (người đạp xe và người đi bộ MET khác nhau 2 lần). Chọn bản đầy đủ vì thêm hai trường tùy chọn không tốn thêm rủi ro dữ liệu so với thêm một. (b) Thêm pace, nhịp tim, độ cao: loại, thuộc app chuyên dụng. (c) Dùng lại cấu trúc `Session` của tạ cho cardio: loại, `Session` gắn `dayId` và `exercises`, trộn hai khái niệm sẽ phá `HistoryCard` và `progress.ts`.
- **File sẽ sửa**: `src/domain/training/types.ts`, `log.ts`, `src/domain/backup/backup.ts`, `src/features/training/WeekCard.tsx` (+ file mới `CardioForm.tsx` hoặc `CardioList.tsx` trong cùng thư mục), `src/i18n/vi.ts`, `en.ts`, `docs/PERSISTENCE.md`, `docs/FEATURES.md:51`.
- **Rủi ro**: **định dạng lưu và sao lưu** (thấp nếu làm đúng bước 2; cao nếu quên). Bản cũ của app đọc dữ liệu mới: trường lạ bị bỏ khi khôi phục (đúng hành vi hiện tại, chấp nhận). Không đụng native, quyền, store.
- **Cách kiểm**: test đơn vị: `addCardio` với `type`/`km`; `removeCardio`; `parseBackup` round-trip có và không có hai trường mới, km sai (`-1`, `"10"`, `NaN`, `1e9`) bị bỏ mà giữ bản ghi; golden backup cũ vẫn khôi phục (`test/backup.golden.test.mjs`). Maestro: `e2e/flows/training/cardio.yaml` hiện chạm `+10/+20/+30` và `60/90 phút` nên giữ ba chip hoặc sửa; thêm `training/cardio-custom.yaml`: nhập 55 phút, km 10, loại Chạy -> `assertVisible: "55/90 phút"` và dòng `Chạy`.

## p08-2: Hiện calo ước tính (MET × kg × giờ) cho cardio và buổi tạ, và dòng "Vận động hôm nay" trên Nhật ký (chưa cộng vào ngân sách)

- **Vấn đề u08**: u08-2 (phần "không hiện calo"), u08-11 (cardio không hiện trên Hôm nay).
- **Ưu tiên**: **P1**. **Công sức**: M. **Phòng IT quyết**: không (không đổi dữ liệu lưu; chỉ thêm hàm tính thuần).
- **Vấn đề (bằng chứng)**: ghi 50 phút cardio xong, cả Lịch tập lẫn Nhật ký không có con số nào về năng lượng (ảnh `202520-u08-22`).
- **Nguyên nhân gốc**: không có hàm tính ở `domain/`; `TodayScreen.tsx` không đọc `training`.
- **Thay đổi đề xuất**
  1. Mới `src/domain/training/burn.ts`, thuần, test được bằng node:
     ```ts
     export const MET = { run: 9.8, walk: 4.3, bike: 7.5, swim: 6, other: 5, strength: 3.5 } as const;
     /** Calo ròng ước tính, làm tròn 10. Không có cân nặng thì trả null (đừng đoán). */
     export function cardioKcal(c: CardioEntry, weightKg?: number): number | null
     export function sessionKcal(s: Session, weightKg?: number): number | null   // MET.strength, theo (finishedAt-startedAt)
     ```
     Công thức: chạy có km: `0,95 × kg × km`; còn lại `(MET − 1) × kg × giờ`. Ghi trần hợp lý: 1 buổi cardio không quá 1.500 kcal (chặn nhập sai 600 phút). Làm tròn đến 10.
  2. Cân nặng lấy theo thứ tự: bản ghi cân nặng mới nhất trong `body[]`, rồi `settings.profile.weightKg`, rồi null. Null thì **không hiện kcal** (không đoán), dòng thay thế vi `Thêm cân nặng để xem calo ước tính.` / en `Add your weight to see estimated calories.`
  3. `WeekCard` (cùng p08-1): dòng phụ dưới thanh phút, vi `Tuần này đốt khoảng 2.300 kcal (ước tính)` / en `About 2,300 kcal burned this week (estimate)`. Tổng gồm cardio và buổi tạ trong tuần.
  4. `TodayScreen`: một dòng nhỏ (`text.sub`) dưới đồng hồ chỉ khi hôm nay có vận động: vi `Hôm nay: Chạy 55 phút, khoảng 610 kcal (ước tính)` / en `Today: Run, 55 min, about 610 kcal (estimate)`. Nhiều bản ghi: `Hôm nay vận động khoảng 860 kcal (ước tính)`. Bấm vào dòng mở Lịch tập. **Chưa đổi** "kcal còn lại" ở bước này.
  5. Câu giải thích ngắn hiện một lần sau dấu chấm hỏi nhỏ hoặc `caption` dưới `WeekCard`: vi `Ước tính theo cân nặng, loại và thời gian tập. Đồng hồ thường đo cao hơn; số này chỉ để tham khảo.` / en `Estimated from your weight, activity and time. Watches often read higher; treat it as a guide.`
- **Phương án khác**: dùng calo do đồng hồ đo (từ Health Connect) thay công thức: không chọn cho v1 vì cần thêm quyền (p08-5) và chỉ có một số người có đồng hồ. Công thức giữ làm dự phòng kể cả sau p08-5. Hiện cả khoảng "600-700": loại ở UI chính vì rối, dùng một số có "khoảng".
- **File sẽ sửa**: `src/domain/training/burn.ts` (mới), `WeekCard.tsx`, `src/features/diary/TodayScreen.tsx`, `src/i18n/vi.ts`, `en.ts`, `docs/FEATURES.md`. Cần truyền `training` và `body` vào `TodayScreen` (xem `Shell.tsx`; kiểm `test/architecture.test.mjs`: `features/diary` được import `domain/training`? Đây là domain nên được phép, nhưng cần xác nhận luật giữa các feature).
- **Rủi ro**: thấp. Không đụng dữ liệu lưu, quyền, native. Rủi ro giao diện: thêm một dòng trên Nhật ký; có thể làm lệch flow Maestro đo vị trí; dòng chỉ hiện khi có vận động.
- **Cách kiểm**: test đơn vị `burn.test.mjs`: anh Khoa (68 kg, 55 phút, 10 km, chạy) cho khoảng 610-620 (0,95×68×10 = 646 -> 650; kiểm giá trị thực sau khi chọn công thức); không có cân nặng -> null; trần 1.500; tạ 45 phút. Maestro: mở rộng `cardio.yaml` kiểm `assertVisible: "kcal"`; flow Nhật ký kiểm dòng `Hôm nay:` chỉ sau khi ghi cardio.

## p08-3: Tùy chọn "Cộng một phần calo vận động vào mức ăn" (mặc định TẮT, 50%, có trần, có cảnh báo tính hai lần)

- **Vấn đề u08**: u08-2 (mong muốn #1 của anh Khoa), u08-7.
- **Ưu tiên**: **P2** (giá trị cao với người tập sức bền; làm sau p08-1 và p08-2; có thể bỏ nếu IT thấy rủi ro sức khỏe). **Công sức**: M. **Phòng IT quyết**: **có** (thêm trường vào `Settings`; và quyết định sản phẩm: có cộng calo hay không).
- **Vấn đề (bằng chứng)**: "kcal còn lại" vẫn 2.720 sau khi chạy; anh Khoa muốn bật tùy chọn cộng vào mục tiêu.
- **Nguyên nhân gốc**: ngân sách ngày chính là `settings.kcalTarget` (`TodayScreen.tsx:68, 87`), cố định. Và `kcalTarget` đã nhân hệ số vận động (`targets.ts:9`), nên **cộng thêm một cách ngây thơ là tính hai lần** (xem phần "Cân nhắc chung" mục 3).
- **Thay đổi đề xuất** (không đổi `kcalTarget` đã lưu; cộng khi hiển thị):
  1. `Settings` thêm `burnCredit?: boolean` (mặc định `undefined` = tắt, **không** thêm vào `DEFAULT_SETTINGS`). Phải copy trong `parseSettings.ts` và khối `settings` của `parseBackup` (`backup.ts`), nếu không khôi phục sao lưu làm rơi (cùng bẫy p04-2, p03-6). Cả ba proposal thêm trường vào `Settings`: nên gom một lần sửa `parseSettings`/`parseBackup`.
  2. Công thức thuần trong `burn.ts`: `credit = min(500, round10(0,5 × tổng calo ròng ước tính của hôm nay))` với `hôm nay` theo cùng quy ước ngày của `weekStart`/ngày nhật ký (kiểm `domain/shared/dates.ts`). Ngân sách hiển thị = `kcalTarget + credit`. Nếu `credit` là 0 thì không đổi gì.
  3. Công tắc ở Cài đặt, trong `GoalCard` ngay dưới ô Calo/Protein (cạnh khu mục tiêu để người dùng hiểu liên hệ): hàng `Switch` với nhãn vi `Cộng một nửa calo vận động vào mức ăn` / en `Add half of workout calories to my daily budget`; dòng phụ vi `Ví dụ chạy 55 phút (khoảng 610 kcal): mức ăn hôm nay tăng thêm khoảng 300 kcal. Chỉ tính phần ghi trong app.` / en `Example: a 55-minute run (about 610 kcal) raises today's budget by about 300 kcal. Only counts workouts logged in the app.`
  4. **Cảnh báo tính hai lần**: khi công tắc bật và `profile.activity >= 1,55` hiện `Notice` vi `Mục tiêu của bạn đã tính cả việc tập nhiều. Cộng thêm có thể làm bạn ăn dư. Nếu muốn dùng cách này, chọn "Ít vận động" hoặc "Tập 1-3 buổi/tuần" khi tính mục tiêu.` / en `Your target already includes plenty of training. Adding more may push you over. To use this, pick "Mostly sitting" or "1-3 workouts" when you calculate your target.` Người dùng quyết; app không tự đổi.
  5. Nhật ký: khi `credit > 0`, thông số dưới đồng hồ ghi vi `2.720 + 310 vận động` / en `2,720 + 310 workout` (số nhỏ `text.sub`), và `Suggestions kcalLeft` dùng ngân sách đã cộng. `DayDial` nhận `target = kcalTarget + credit`: chú ý đồng hồ vẽ 60+ vạch theo `target`, vạch đổi theo ngày: ghi nhận trong test hiển thị.
  6. Không cộng cho protein/carb.
- **Phương án khác**: (a) Cộng 100%: loại (đồng hồ đo dư, dễ ăn bù quá tay, phụ thuộc cách người dùng nhớ). (b) Chuyển mô hình hẳn sang "mục tiêu nền ít vận động + cộng vận động thật" (cách MyFitnessPal): đúng về mặt khoa học nhất và không còn tính hai lần, nhưng phá ý nghĩa `kcalTarget` hiện có, buộc người dùng cũ tính lại, và nhiều người ghi vận động không đều làm số ngày dao động mạnh; để phòng IT cân nhắc sau, không làm ở vòng này. (c) Cộng tự động ngầm: loại, người dùng không hiểu số đổi vì sao. (d) Chỉ hiện "đã đốt X" mà không cộng (đó là p08-2): vẫn là phương án mặc định cho mọi người.
- **File sẽ sửa**: `src/domain/settings/settings.ts`, `parseSettings.ts`, `src/domain/backup/backup.ts`, `src/domain/training/burn.ts`, `src/features/settings/GoalCard.tsx`, `src/features/diary/TodayScreen.tsx`, `DayDial.tsx` (nếu cần dòng "+ vận động"), `src/i18n/vi.ts`, `en.ts`, `docs/PERSISTENCE.md`.
- **Rủi ro**: **định dạng lưu và sao lưu** (trường tùy chọn mới, bắt buộc test golden). **Sức khỏe/chính sách**: cộng calo trong lúc người dùng đang giảm cân có thể làm họ ăn nhiều hơn mức dự kiến; vì vậy mặc định tắt, 50%, trần 500 và cảnh báo. Ghi rõ trong câu hỏi cho phòng IT. Không đụng native hay store.
- **Cách kiểm**: test đơn vị: `credit` với 0, 1 và nhiều bản ghi, trần 500, ngày khác không tính, công tắc tắt trả 0; `parseSettings`/`parseBackup` giữ `burnCredit` đúng và bỏ giá trị không phải boolean; hiển thị `kcalLeft` đúng. Maestro: flow mới `shell/burn-credit.yaml`: bật công tắc, ghi cardio, `assertVisible: "vận động"` ở Nhật ký.

## p08-4: Health Connect: thẻ "Sức khỏe" trong Cài đặt, trạng thái kết nối, giờ đồng bộ lần cuối, trạng thái rỗng giải thích

- **Vấn đề u08**: u08-3, u08-4, mong muốn #2 của anh Khoa. **Gộp với p03-5** (nút mở cài đặt, dẫn từng bước, tự đọc khi đã có quyền): làm cùng nhau, phần dưới đây là phần **chưa có** trong p03-5.
- **Ưu tiên**: **P1**. **Công sức**: M. **Phòng IT quyết**: không (không thêm quyền; nếu p08-5 được chọn thì thay đổi quyền riêng).
- **Vấn đề (bằng chứng)**: sau khi cấp quyền, quay lại thấy `0` lớn và 7 dòng 0, không "đã kết nối", không giờ, không nút đồng bộ lại, không rõ cân nặng và buổi tập đã ghi sang chưa (ảnh `202609-u08-29`). Màn nằm cuối Cân nặng (ảnh `202545-u08-25`).
- **Nguyên nhân gốc**: `StepsCard` là nơi duy nhất (`BodyScreen.tsx:100`); `useHealthSync.ts` không lưu giờ đồng bộ nào; `weekOfSteps()` luôn trả 7 ngày `0` kể cả khi không có dữ liệu; `saveWeight`/`saveWorkout` (`ports.ts:106-107`) ghi im lặng và nuốt lỗi (`BodyScreen.tsx:51` `.catch(() => {})`, `TrainScreen.tsx:57`).
- **Thay đổi đề xuất**
  1. **Chỗ đặt**: thêm thẻ `Sức khỏe` / `Health` vào `SettingsScreen` (mới `HealthCard.tsx`, sau `ConnectionCard`/trước `BackupCard`; xác nhận vị trí hợp lý với bố cục hiện tại). Giữ `StepsCard` ở màn Cân nặng như cũ (người dùng đã quen), nhưng đổi nút thành nhãn hành động (p03-5 2b: `Lấy số bước chân`) và thêm dòng `Quản lý ở Cài đặt > Sức khỏe` / `Manage in Settings > Health`.
  2. **Trạng thái** trên thẻ (một dòng đậm + dòng phụ):
     - Chưa cấp quyền: `Chưa kết nối` / `Not connected`, nút `Kết nối Health Connect` (Android) hoặc `Kết nối Apple Health` (iOS), chọn bằng `Platform.OS`.
     - Đã cấp: `Đã kết nối` / `Connected`, dòng phụ `Đồng bộ lần cuối: hôm nay 07:42` / `Last synced: today 7:42 AM`, nút `Đồng bộ lại` / `Sync again`.
     - Quyền thiếu: liệt kê `Đang đọc: Bước chân, Cân nặng` / `Reading: Steps, Weight` và `Đang ghi: Cân nặng, Buổi tập` / `Writing: Weight, Workouts`; thiếu quyền nào thì ghi `Chưa cho phép: ...` kèm nút (nối vào `openSettings` của p03-5).
  3. **Giờ đồng bộ**: lưu `lastSyncAt` (số, ms) **ngoài** `Settings` và ngoài sao lưu, trong khóa AsyncStorage riêng không đóng băng (ví dụ `gymfood.health.v1` với `{ lastSyncAt }`): tránh đụng định dạng đóng băng và sao lưu (dữ liệu này vô nghĩa trên máy khác). Cập nhật khi `syncHealth` trả kết quả không lỗi.
  4. **Trạng thái rỗng**: `weekOfSteps()` trả thêm thông tin có dữ liệu hay không (ví dụ `day.steps` là `null` khi `aggregateRecord` không có bản ghi, khác với 0 thật; cần xác nhận hành vi `COUNT_TOTAL` của thư viện khi không có bản ghi). Khi cả 7 ngày không có dữ liệu: ẩn số `0` lớn và 7 dòng, thay bằng vi `Chưa có bước chân nào trong 7 ngày qua. Đồng hồ hoặc điện thoại cần ghi vào Health Connect trước (mở ứng dụng của đồng hồ và bật chia sẻ với Health Connect).` / en `No steps in the last 7 days yet. Your watch or phone needs to write to Health Connect first (open your watch app and turn on sharing with Health Connect).` Ngày không có dữ liệu giữa tuần có dữ liệu: hiện `-` thay vì thanh rỗng.
  5. **Kết quả ghi ra**: sau khi `saveWeight`/`saveWorkout` thành công, không cần thông báo mỗi lần (ồn); nhưng thẻ Sức khỏe hiện `Đã ghi sang Health Connect: cân nặng 18/12, buổi tạ 18/12` từ một trạng thái nhỏ cùng `gymfood.health.v1` (`lastWrite`). Lỗi ghi (quyền bị thu hồi) hiện `Notice` thay vì nuốt: vi `Không ghi được sang Health Connect. Kiểm tra quyền ghi.` / en `Couldn't write to Health Connect. Check write access.`
- **Phương án khác**: (a) chỉ chuyển nút sang Cài đặt, không trạng thái: rẻ nhưng không giải quyết u08-4. (b) Lưu `lastSyncAt` trong `Settings`: loại vì phải đụng `parseSettings`/`parseBackup` và dữ liệu không nên đi theo sao lưu. (c) Tự đồng bộ nền: loại, cần `READ_HEALTH_DATA_IN_BACKGROUND` và task nền (quyền, chính sách store).
- **File sẽ sửa**: `src/features/settings/HealthCard.tsx` (mới), `SettingsScreen.tsx`, `src/features/body/StepsCard.tsx`, `useHealthSync.ts`, `syncHealth.ts`, `src/services/ports.ts` (kiểu `DaySteps.steps: number | null`, thêm `grants()`), `src/infra/health/health.android.ts`, `health.ios.ts`, `health.d.ts`, `src/testing/fakes.ts`, `src/infra/storage/*` (khóa mới), i18n.
- **Rủi ro**: trung bình ở native (đọc `getGrantedPermissions`, cần thử trên máy thật; `CONTEXT.md:124` ghi HealthKit với Apple ID miễn phí còn chưa chắc). Khóa lưu mới không đóng băng nên không cần chuyển đổi; ghi vào `docs/PERSISTENCE.md` như khóa phụ. Đổi kiểu `steps` sang `number | null` ảnh hưởng `StepsCard` và test.
- **Cách kiểm**: test đơn vị `syncHealth` thêm ca: toàn 0/null -> rỗng; có quyền một phần -> danh sách đúng; lỗi ghi được trả ra. Maestro: sửa `shell/health-denied.yaml` (chữ mới), thêm `shell/health-status.yaml`. Máy thật: thử đồng hồ ghi vào Health Connect rồi bấm Đồng bộ lại.

## p08-5: Đọc buổi tập, calo hoạt động và quãng đường từ Health Connect / Apple Health để nhập buổi chạy của đồng hồ

- **Vấn đề u08**: u08-5, mong muốn #1-#2 của anh Khoa ("đừng bắt tôi nhập lại thứ đồng hồ đã đo").
- **Ưu tiên**: **P2**. **Công sức**: L. **Phòng IT quyết**: **có (quyền, khai báo Google Play, Apple)**.
- **Vấn đề (bằng chứng)**: hộp quyền chỉ ĐỌC Steps, Weight; GHI Exercise (ảnh `202605-u08-28`); `AndroidManifest.xml:10-13`. App không thể thấy buổi chạy của đồng hồ.
- **Nguyên nhân gốc**: cố ý ít quyền (thiết kế ban đầu chỉ ghi buổi tạ sang Health). Không có `readRecords('ExerciseSession')` ở `health.android.ts`.
- **Thay đổi đề xuất** (phụ thuộc p08-1 làm xong trước)
  1. Quyền Android (thêm vào `AndroidManifest.xml` và `connect()`): `android.permission.health.READ_EXERCISE`, `READ_DISTANCE`, `READ_ACTIVE_CALORIES_BURNED` (read `ExerciseSession`, `Distance`, `ActiveCaloriesBurned`). Không xin `READ_HEART_RATE`, không xin đọc nền, không xin lịch sử dài hơn 30 ngày (Health Connect mặc định chỉ cho đọc từ lúc cấp quyền lần đầu +30 ngày trước đó, trừ khi xin `READ_HEALTH_DATA_HISTORY`).
  2. iOS: đọc `HKWorkoutType`, `activeEnergyBurned`, `distanceWalkingRunning`/`distanceCycling`. `NSHealthShareUsageDescription` đã có (`Info.plist:40`), nhưng câu mô tả phải nói rõ đọc buổi tập; entitlement `com.apple.developer.healthkit` đã có. Xác nhận kích hoạt HealthKit khi build (`CONTEXT.md:124`).
  3. Thêm `Health.workouts(sinceMs): Promise<ImportedWorkout[]>` với `{ id, at, minutes, type, km?, kcal?, source }`; `id` là `metadata.id` của Health Connect để dedupe.
  4. **Tránh nhập trùng với chính app**: `saveWorkout` (`health.android.ts`, `insertRecords ExerciseSession STRENGTH_TRAINING`) ghi buổi tạ của app, không có `clientRecordId`. Đọc lại sẽ thấy các bản ghi này: phải lọc theo `metadata.dataOrigin` (package của app) và loại. Nên sửa `saveWorkout` để ghi `metadata: { clientRecordId: session.id }`.
  5. **Luồng người dùng**: ở thẻ Sức khỏe (p08-4) và trên `WeekCard`, nút `Lấy buổi tập từ đồng hồ` / `Import workouts from watch`; hiện danh sách buổi chưa nhập (7 ngày), mỗi dòng có hộp chọn, mặc định chọn tất cả; bấm `Thêm` nhập thành `cardio` entry với `type` (suy từ `exerciseType`), `km`, và `kcal` đồng hồ (**trường tùy chọn mới** `kcal?`, `src?: 'watch' | 'manual'`, `hid?: string` để dedupe lần sau). Không nhập tự động ngầm ở v1.
  6. Calo: khi có `kcal` đồng hồ, `cardioKcal` ưu tiên số đồng hồ, nhưng vẫn hiện "ước tính" và `p08-3` áp dụng 50% + trần như mọi nguồn khác.
  7. Chữ giải thích trước khi xin quyền: vi `GymFood sẽ đọc buổi tập, quãng đường và calo hoạt động từ Health Connect để bạn không phải nhập lại buổi chạy. App không đọc nhịp tim và không gửi dữ liệu này lên máy chủ.` / en `GymFood reads your workouts, distance and active calories from Health Connect so you don't re-enter runs. It doesn't read heart rate and never sends this data to a server.` (Kiểm lại: dữ liệu này thật sự không đi qua proxy AI; xác nhận với `services`/`serverRules.ts`.)
- **Phương án khác**: (a) không đọc buổi tập, chỉ nhập tay: không thêm quyền, rẻ, nhưng giữ nguyên nỗi đau của người dùng đồng hồ. (b) Chỉ đọc `ActiveCaloriesBurned` theo ngày để cộng thẳng: loại, tổng calo hoạt động cả ngày gồm đi lại, không tách buổi tập, khó giải thích. (c) Hỏi quyền khi người dùng bấm "Lấy buổi tập" (xin quyền theo từng bước): nên chọn, không xin ngay lúc kết nối lần đầu để giữ hộp quyền ngắn (xem p03-5 về người lớn tuổi); cần xử lý "quyền đã cấp một phần" (đã có logic này ở `grants.ts`).
- **File sẽ sửa**: `android/app/src/main/AndroidManifest.xml`, `ios/GymFood/Info.plist` (mô tả), `src/infra/health/health.android.ts`, `health.ios.ts`, `health.d.ts`, `grants.ts`, `src/services/ports.ts`, `src/testing/fakes.ts`, `src/domain/training/types.ts`, `backup.ts` (trường `kcal`, `src`, `hid`), `src/features/training/*` (danh sách nhập), i18n, `docs/PERSISTENCE.md`, `docs/FEATURES.md`, `docs/CONTEXT.md` (bảng quyền).
- **Rủi ro**: **cao nhất trong số này**: (1) **Google Play**: các quyền Health Connect đọc dữ liệu cần điền "Health apps declaration" và Permissions declaration form, giải trình từng loại dữ liệu; thêm loại dữ liệu có thể bị từ chối/kéo dài duyệt; (2) **Apple**: câu mô tả quyền phải chính xác, app phải cho thấy lợi ích rõ cho người dùng khi đọc (Guideline 5.1.3); (3) **chính sách dữ liệu**: không dùng dữ liệu sức khỏe cho quảng cáo, không gửi ra ngoài (hiện đúng, phải giữ đúng và ghi vào chính sách quyền riêng tư); (4) giả lập có Health Connect nhưng không có đồng hồ nên cần seed dữ liệu giả để kiểm (`adb shell` hoặc ứng dụng HC Toolbox); (5) dedupe sai thì ghi trùng buổi chạy. Dữ liệu lưu: chỉ thêm trường tùy chọn (cùng bẫy `parseBackup`).
- **Cách kiểm**: test đơn vị: ánh xạ `exerciseType` -> `type`; dedupe theo `hid`; lọc dataOrigin của chính app; `parseBackup` giữ `kcal`/`src`/`hid`. Maestro: không thể seed đồng hồ trong flow thường; thêm flow `shell/health-import.yaml` dùng bản giả `Health.workouts`. Kiểm tay trên máy thật có đồng hồ ghi vào Health Connect và Play pre-launch report.

## p08-6: Sửa chữ khó hiểu: "Ăn bằng mức tiêu hao", nấc mức vận động và cách tính mục tiêu

- **Vấn đề u08**: u08-12, u08-7 (phần giải thích cách tính).
- **Ưu tiên**: **P2**. **Công sức**: S. **Phòng IT quyết**: không.
- **Vấn đề (bằng chứng)**: câu "Ăn bằng mức tiêu hao." đứng một mình trong "Cách tập cho mục tiêu này" (`vi.ts:182`); app không đo mức tiêu hao nên người dùng (nhất là người có đồng hồ) tưởng thiếu tính năng. Nhãn nấc vận động chỉ nói số buổi (`vi.ts:397`) và không nói đã tính cả chạy bộ chưa; `formula` (`vi.ts:403`) không giải thích hệ số.
- **Nguyên nhân gốc**: chữ `HowCard`/`how.maintain[2]` và `settings.activity` viết gọn quá.
- **Thay đổi đề xuất** (chỉ chữ):
  - `how.maintain[2]` và dòng `cut[2]`: vi `Ăn gần bằng số calo cơ thể dùng mỗi ngày (mục tiêu ở Cài đặt đã tính sẵn).` / en `Eat about what your body burns in a day (your target in Settings already accounts for it).` `cut[2]`: vi `Mỡ giảm chủ yếu nhờ ăn ít hơn lượng cơ thể dùng mỗi ngày.` / en `Fat loss mostly comes from eating less than your body uses each day.`
  - `settings.activity` (4 nhãn), thêm dòng phụ dưới hàng chip: vi `Tính theo cả tuần, gồm mọi loại vận động (chạy, đạp xe, tạ...). Chạy 4-5 buổi cộng 1-2 buổi tạ là "Tập 6-7 buổi/tuần".` / en `Counts your whole week, all kinds of exercise (running, cycling, lifting...). Running 4-5 times plus 1-2 lifting sessions is "6-7 workouts".`
  - `formula` thêm: vi `... Hệ số vận động (từ 1,2 đến 1,725) đã tính cả việc tập của bạn; ghi thêm buổi tập không tự đổi mục tiêu ăn.` / en `... The activity factor (1.2 to 1.725) already includes your training; logging a workout doesn't change your eating target.` (Chỉ đúng khi p08-3 tắt. Nếu p08-3 làm, sửa câu thành "...trừ khi bạn bật 'Cộng một nửa calo vận động'.")
- **Phương án khác**: bỏ hẳn các câu này: loại vì thông tin có ích sau khi giải thích đủ.
- **File sẽ sửa**: `src/i18n/vi.ts` (dòng 180, 182, 397, 403), `en.ts` tương ứng, `src/features/settings/GoalCard.tsx` (thêm một dòng `text.caption`).
- **Rủi ro**: không; chữ dài hơn ở cỡ chữ 1,3-1,5 cần xem không tràn. Flow Maestro tìm "Tập 6–7 buổi/tuần" vẫn khớp nếu giữ nguyên nhãn chip.
- **Cách kiểm**: kiểu `Strings` bắt thiếu khóa en/vi. Chạy `settings-profile.yaml` và `training/setup.yaml`.

## p08-7: Lịch cho người vừa chạy vừa tập tạ: tùy chọn "Tôi đang chạy bộ" (2-3 buổi tạ nhẹ, buổi chân không sát ngày chạy dài)

- **Vấn đề u08**: u08-6, mong muốn #3.
- **Ưu tiên**: **P3**. **Công sức**: M-L. **Phòng IT quyết**: có (thêm trường vào `Training`; cần ý kiến huấn luyện cho nội dung buổi).
- **Vấn đề (bằng chứng)**: chọn 4 buổi ra Thân trên/dưới A/B (ảnh `202343-u08-13`); với người chạy 4-5 ngày, bốn buổi tạ nặng cộng sáu ngày vận động là quá tải và không giống lịch của anh.
- **Nguyên nhân gốc**: `plan.ts` sinh lịch từ `days` (3-6) và `goal`, không có khái niệm "đã có vận động khác".
- **Thay đổi đề xuất**
  1. `Training` thêm `runner?: boolean` (tùy chọn, mặc định không). Công tắc ở `PlanEditor`: vi `Tôi đang chạy bộ / đạp xe nhiều` / en `I run or cycle a lot`, dòng phụ vi `Lịch chỉ còn 2-3 buổi tạ ngắn (chân, thân dưới, core), để dành sức cho buổi chạy.` / en `Your plan becomes 2-3 short lifting sessions (legs, lower body, core) to save energy for running.`
  2. Khi bật: `days` bị chặn tối đa 3 (chip 4-6 ẩn hoặc xám), nhóm bài ưu tiên thân dưới và core (squat, RDL, bước lên bục, plank, nhón gót; bài đã có trong `exercises.ts`), 3-4 bài mỗi buổi, 2-3 set. Thêm dòng gợi ý (không ép) ở thẻ lịch: vi `Nên tập chân cách buổi chạy dài ít nhất 1-2 ngày.` / en `Try to train legs at least 1-2 days away from your long run.`
  3. **Giai đoạn nhỏ nhất (S, nên làm trước nếu chưa có ngân sách)**: chỉ thêm dòng gợi ý chữ ở `HowCard` cho mục tiêu `maintain`/`lean`: vi `Chạy nhiều? Chọn 3 buổi và tập chân nhẹ, cách xa buổi chạy dài.` / en `Running a lot? Pick 3 days and keep leg work light, away from your long run.` Không đổi dữ liệu.
  4. Không lên lịch theo thứ trong tuần (đã có p04-10); không tạo kế hoạch chạy (km theo tuần, tapering).
- **Phương án khác**: thêm mục tiêu thứ 5 `endurance` vào `Goal`: loại (đụng `Settings`, thang kcal, nhiều test; xem lý do trong p03-8). Cho tự gắn "ngày chạy" vào từng ngày trong tuần: loại, thuộc app chuyên dụng.
- **File sẽ sửa**: `src/domain/training/types.ts`, `plan.ts`, `exercises.ts` (nếu thêm bài), `backup.ts`, `PlanEditor.tsx`, `HowCard.tsx`, i18n, `docs/PERSISTENCE.md`.
- **Rủi ro**: định dạng lưu (trường tùy chọn, test backup). Nội dung huấn luyện cần người có chuyên môn duyệt. Gần với p03-8 B (bài nhẹ ở nhà): chia sẻ `exercises.ts`, tránh trùng id.
- **Cách kiểm**: test đơn vị `buildPlan` với `runner` (chỉ 3 buổi, có bài chân/core, id không trùng), backup round-trip. Maestro: `training/setup.yaml` kiểm thứ tự thẻ nếu đổi; flow mới `training/runner-plan.yaml`.

## p08-8: Carb theo ngày chạy dài (góc nhìn bổ sung cho p04-2)

- **Vấn đề u08**: u08-7, u08-11, mong muốn #3. **Gộp với p04-2** (mục tiêu carb/fat tùy chọn). **Không tạo mới**; chỉ bổ sung:
- **Ưu tiên**: **P3** (sau p04-2). **Công sức**: S. **Phòng IT quyết**: không (dựa vào quyết định của p04-2).
- **Bổ sung**: (1) với nấc "Tập 6-7 buổi/tuần" và người chạy, mặc định `macroSplit` của p04-2 nên dùng `carb ≥ 5-7 g/kg` thay cho phần còn lại sau protein và chất béo: Khoa 68 kg -> 340-475 g carb sẽ vượt xa phần chia của p04-2 (2.720 kcal, 109 g protein, fat 0,8 g/kg = 54 g -> carb = (2.720 − 436 − 486)/4 = **450 g**, trong khoảng). Hóa ra công thức p04-2 đã ra con số hợp lý cho anh; chỉ cần kiểm không có `max(0, ...)` cắt sai. (2) **Không** làm "carb theo ngày chạy dài" tự động: sẽ cần biết lịch chạy; để người dùng tự chỉnh số khi cần. (3) Khi p08-3 bật và có `credit`, mục tiêu carb hiển thị cộng `credit × 0,6 / 4` gram? Loại ở v1, quá tinh vi.
- **Cách kiểm**: thêm ca "Khoa" vào test `macroSplit` của p04-2: 2.720 kcal, 109 g protein, 68 kg -> carb gần 450 g.

## p08-9: "0 phút" trong phút đầu của buổi tập (và quyền thông báo)

- **Vấn đề u08**: u08-9. Phần quyền thông báo **gộp với p01-6**, không lặp lại.
- **Ưu tiên**: **P3**. **Công sức**: S. **Phòng IT quyết**: không.
- **Vấn đề (bằng chứng)**: đầu màn tập hiện "0 phút" khi đang tập (ảnh `202426-u08-17b`). `WorkoutScreen.tsx:95` `Math.floor((now - active.startedAt) / 60000)` đúng về số học; đồng hồ `useNow(500)` chạy. Buổi thử chỉ vài chục giây nên là hiện tượng thật nhưng nhỏ: trong phút đầu, "0 phút" trông như đồng hồ bị đứng.
- **Thay đổi đề xuất**: dưới 1 phút hiện vi `Vừa bắt đầu` / en `Just started`; từ 1 phút hiện như cũ (`elapsed(minutes)`). Hàm nhỏ thuần `elapsedLabel(ms)` trong `training/format.ts`.
- **Phương án khác**: hiện giây `0:42`: chính xác hơn nhưng thêm nhiễu cho mọi người cả buổi. Giữ phút.
- **File sẽ sửa**: `src/features/training/WorkoutScreen.tsx:95`, `format.ts`, `vi.ts:207`, `en.ts:199`.
- **Rủi ro**: không. Flow Maestro nào `assertVisible: "0 phút"`? Cần `grep "phút" e2e/flows`.
- **Cách kiểm**: test đơn vị `elapsedLabel(0)`, `(59_999)`, `(60_000)`. Chạy `training/set-entry.yaml`.

---

## Hiện tượng do môi trường test (không phải lỗi app)

- **Bước chân 0** và 7 ngày trống: giả lập có Health Connect hệ thống nhưng không có đồng hồ hay điện thoại nào ghi dữ liệu. Là bình thường. **Cách app trình bày** khi rỗng (không giải thích, vẽ 7 dòng 0) vẫn là vấn đề thật (p08-4).
- **Hộp quyền Health Connect và hộp thông báo bằng tiếng Anh** ("Get started with Health Connect", "Allow GymFood to send you notifications?"): do ngôn ngữ giả lập; máy Việt hiển thị tiếng Việt. App không chỉnh được màn hệ thống.
- **Ô số bị lệch "4068"** (u08-8): công cụ gõ tự động và bàn phím giả lập. Không đề xuất.
- **Ước lượng ảnh "Cơm trắng 200 g + Sườn nướng 120 g" 580 kcal**: do AI giả (máy chủ giả trả kết quả cố định); không đánh giá độ đúng của AI.
- **"Tốc độ cân nặng cần 3 lần cân trong 10 ngày"**: đúng thiết kế, không phải lỗi.
- **"0 phút" khi tập**: chủ yếu do buổi thử rất ngắn; vẫn đề xuất p08-9 vì rẻ.
- **Không thể kiểm trên giả lập**: đọc buổi chạy từ đồng hồ (p08-5), HealthKit trên iPhone, hành vi `COUNT_TOTAL` khi không có bản ghi (p08-4). Cần máy thật hoặc dữ liệu seed.

## Câu hỏi cho phòng IT

1. **Cộng calo vận động vào mức ăn (p08-3)**: sản phẩm có muốn làm không? Nếu làm, chấp nhận mặc định tắt, 50%, trần 500 kcal và cảnh báo tính hai lần? Hay chuyển hẳn sang mô hình "nền ít vận động + cộng vận động thật" (phương án (b)), phá `kcalTarget` hiện có?
2. **Thêm trường vào định dạng lưu** (`Training.cardio[].type/km/kcal/src/hid`, `Training.runner`, `Settings.burnCredit`): đồng ý nguyên tắc "chỉ thêm trường tùy chọn" và gom một lần sửa `parseSettings`/`parseBackup` cho p03-6, p04-2, p08-3 để khỏi bỏ sót? Đặc biệt `backup.ts:92` đang lọc cứng `{ at, minutes }`.
3. **Quyền đọc buổi tập (p08-5)**: có xin `READ_EXERCISE`, `READ_DISTANCE`, `READ_ACTIVE_CALORIES_BURNED` (Android) và `HKWorkout`, `activeEnergyBurned`, `distance` (iOS)? Có người lo khai báo Google Play Health apps declaration và mô tả HealthKit không? Có chấp nhận rủi ro bị từ chối/duyệt chậm không? Chấp nhận đưa vào bản sau thay vì cùng bản với p08-1..4?
4. **Nơi lưu `lastSyncAt` và `lastWrite`** (p08-4): khóa phụ không đóng băng `gymfood.health.v1`, ngoài sao lưu: đồng ý?
5. **Chuỗi MET và công thức**: ai (tính năng/y tế) duyệt bảng MET và hệ số `0,95 kcal/kg/km` trước khi đưa số ra người dùng? Có cần chữ cảnh báo y tế riêng ngoài chữ "ước tính"?
6. **Kiểm `test/architecture.test.mjs`**: `features/diary` được import `domain/training/burn.ts` và nhận `training` qua `Shell` không? (p08-2 cần.)
7. **Thứ tự thực hiện đề nghị**: p08-1 -> p08-2 -> p08-4 (cùng p03-5) -> p08-6, p08-9 (rẻ, làm xen) -> p08-3 -> p08-5 -> p08-7/p08-8.

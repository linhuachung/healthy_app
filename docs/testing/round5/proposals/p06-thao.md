# p06 - Đề xuất cải tiến từ u06 (Chị Thảo, 29 tuổi, mẹ bỉm sữa con 1 tuổi, giảm cân sau sinh, tập ở nhà không dụng cụ, hay bị ngắt quãng, dùng một tay)

Người viết: p06 (kỹ sư sản phẩm). Nguồn: `docs/testing/round5/users/u06-thao.md`, mã trong `src/`, `docs/PERSISTENCE.md`, `docs/KNOWN_ISSUES.md`, và đề xuất p01 đến p05 (đã đọc, chỗ trùng ghi "gộp"). Không sửa mã, không dùng giả lập. Chưa mở ảnh `u06-*.png`: mọi nhận định dựa vào mô tả trong báo cáo và đối chiếu mã; chỗ nào chỉ là suy luận thì ghi rõ.

## 0. Tóm tắt

Chị Thảo chấm 7/10 và nói đúng điều quan trọng: **ghi set và chịu ngắt quãng đã tốt** (đồng hồ nghỉ tính theo giờ thật `until`, `active` được lưu, xác minh ở `session.ts:119-124`, `TrainScreen.tsx:28`). Ba thứ khiến chị bỏ app, theo thứ tự rủi ro:

1. **Ảnh bữa ăn vừa chụp mất sạch nếu app bị tắt trong lúc nhận diện** (u06-8). Việc nhận diện chỉ nằm trong bộ nhớ (`useCaptureJob.ts:39-42`). Đây là việc xảy ra thật với mẹ bỉm sữa (con khóc, bấm Home, hệ điều hành thu hồi app).
2. **Lịch "Ở nhà" thực ra là "có tạ đơn"** (u06-1, 2, 9, 10). Thư viện bài không có đủ bài thể trọng cho các nhóm squat, hinge, kéo ngang; Plank không có đồng hồ; gợi ý "mức tạ... 2-3 rep" sai cho bài thể trọng và bài tính giờ.
3. **Mục tiêu calo không biết người dùng đang cho con bú** (u06-15): 1.420 kcal cho mẹ cho con bú là thấp, và app không hỏi, không cảnh báo. Đây là vấn đề an toàn, không chỉ tiện lợi.

Còn lại: thông báo hết giờ nghỉ (thiếu ở set đầu, nội dung chỉ 3 chữ), không có lời nhắc "Tiếp tục buổi tập" khi mở lại, nút nhỏ khó bấm một tay, bàn phím tự bật lại.

### Phân loại từng vấn đề

| ID | Phân loại | Xác minh (file:dòng) | Đề xuất |
|---|---|---|---|
| u06-1 | Thiếu tính năng (thật) | `PlanEditor.tsx:10,35`, `vi.ts:176` chỉ có `gym/home`; `plan.ts:49` chọn bài chỉ theo `place`; `exercises.ts:7-67`: bài `HOME`/`BOTH` mà dùng tạ: goblet_squat, db_rdl, single_leg_rdl, floor_press, db_row, lateral_raise, db_pullover. Home không có squat/hinge/kéo ngang thể trọng. | p06-2 |
| u06-2 | UX (thật, hệ quả của u06-1) | `ExerciseCard.tsx:101` "Đổi bài" chỉ hiện khi `count === 0 && canSwap`, xoay vòng một bài (`exercises.ts:75-83`). | p06-2 (+ gộp p01-9, p05-9, p04-4) |
| u06-3 | Lỗi, **chưa rõ nguyên nhân**, có thể một phần do môi trường test | `workoutDevice.ts:19-39`: `requestPermission()` (dòng 25) được `await` ngay trong lần đặt nghỉ đầu tiên; sau khi cấp quyền không kiểm lại giờ, lỗi bị nuốt (`:36-38`); chỉ đặt lại khi `restUntil` đổi (`useWorkoutDevice.ts:10-12`). Xem p06-4. | p06-4 (gộp p01-6) |
| u06-4 | Chữ (thật) | `TrainScreen.tsx:41` chỉ truyền `t.train.restDone` làm `title`; không có `body` (`workoutDevice.ts:29`). | p06-4 |
| u06-5 | Chữ/UX (hộp là của hệ điều hành; việc chưa giải thích trước là thật; tiếng Anh ở giả lập là môi trường test) | `workoutDevice.ts:25` | gộp p01-6 (nằm trong p06-4) |
| u06-6 | UX (thật, nhỏ) | Android khôi phục tiêu điểm ô `TextInput` khi app quay lại; không có chỗ nào gỡ tiêu điểm khi ra nền (`WorkoutScreen.tsx:103` chỉ có `keyboardDismissMode="on-drag"`). Suy luận từ hành vi chuẩn của Android, chưa tái hiện. | p06-8 |
| u06-7 | UX (thật) | `useNavigation.ts:7` luôn mở tab `today`; `Notices.tsx:10-16` chỉ có nhắc key và ảnh chờ; không có nhắc buổi tập dở. Dữ liệu có sẵn: `training.active` (`types.ts:75`). | p06-5 |
| u06-8 | **Mất dữ liệu (thật)** | `useCaptureJob.ts:39-42` (`setJob` trong state), `:53` chỉ `onMeal` sau khi AI trả về; `job.ts:3-10` không lưu; `photoPicker.ts:23-33` ảnh chỉ ở bộ nhớ. | p06-1 |
| u06-9 | Thiếu tính năng + chữ (thật) | `ExerciseCard.tsx:67` luôn hiện `t.train.advice[advice]`; `progress.ts:19` trả `first` cho mọi loại bài; `vi.ts:211`. Bài `kind: 'time'`: `exercises.ts:26,62` (plank, wall_sit). Không có đồng hồ giữ tư thế. | p06-6 |
| u06-10 | Chữ (thật) | `ExerciseCard.tsx:72` cột `t.train.extraKg` cho `body`; cùng gợi ý như u06-9. | p06-6 |
| u06-11 | Thiếu tính năng (thật, lớn) | Chỉ có chữ: `vi.ts:243+` mỗi bài một câu. Không có hình/video. | p06-9 |
| u06-12 | UX (thật) | `WorkoutScreen.tsx:121` | **gộp p01-5 / p04-5**, không làm riêng. Góc nhìn Thảo: mẹ bỉm hay buộc phải dừng giữa chừng, nên hộp xác nhận phải có nút "Lưu buổi rút ngắn" rõ ràng, đừng chỉ "Quay lại". |
| u06-13 | UX/chữ, phần lớn do môi trường test | Ô địa chỉ máy chủ chỉ có ở bản không có `SERVER_URL` (`ConnectionCard.tsx:16`). | **gộp p01-3, p03-1, p03-2**. Không có đề xuất riêng. |
| u06-14 | Lỗi (thật, chưa tái hiện) | `useKeyboardScroll.ts:12-24` cuộn có hoạt hình mỗi lần `keyboardDidShow`. Ba ô tuổi (`number-pad`), cao/cân (`decimal-pad`) đổi loại bàn phím nên bàn phím ẩn/hiện lại, tức kích hoạt lại việc cuộn (`GoalCard.tsx:55-57`). | **gộp p02-2** (phân tích đầy đủ ở đó). Bổ sung ở p06-8. |
| u06-15 | Thiếu tính năng + an toàn (thật) | `targets.ts:9-27`, `GoalCard.tsx:33-40`, `settings.ts:12-18`. Tính lại: nữ 29 tuổi 160 cm 60 kg, hệ số 1,375: BMR 1.294, TDEE 1.779, `cut` trừ `min(500, 20%)` = 356, ra 1.423, làm tròn 1.420 (khớp báo cáo). Sàn nữ 1.200 (`targets.ts:12`) không chạm. | p06-3 |
| u06-16 | Chữ | `AccuracyCard`/`dishOutcome` chỉ so tên món | **gộp p01-7, p03-7, p02-10** |
| u06-17 | **Không phải vấn đề** | Ảnh thử là ảnh chụp màn hình có sẵn số kcal; nền mờ là ảnh người dùng chụp. | Không làm gì. |

---

## p06-1: Không mất ảnh bữa ăn khi app bị tắt lúc đang nhận diện

- **Liên quan**: u06-8. **Gộp**: không trùng p01-p05 (p01-2 nói về lỗi kết nối, không phải mất ảnh). **Ưu tiên P0** (mất dữ liệu người dùng vừa tạo). **Công sức M**. **Cần phòng IT quyết**: có, hai điểm: (a) ghi file ảnh vào thư mục tài liệu của app; (b) có chấp nhận chỉ giữ một ảnh chờ không.
- **Vấn đề**: chụp ảnh, màn "Đang nhận diện món" hiện, app bị tắt (`stop`), mở lại: không có bữa, không có dấu vết (`u06-41-after-kill.png`). So với ảnh chọn từ thư viện: **mã không phân biệt**. `pick('camera')` và `pick('library')` cùng đi qua `photos.take` rồi `analyze` (`useCaptureJob.ts:80-86`); sự khác biệt Thảo thấy ("thư viện thì tự lưu") là vì ở thư viện chị chỉ đưa app ra nền (`bg 20`, tiến trình còn sống), còn camera chị `stop` (tiến trình chết). Thư viện mà bị tắt cũng mất y hệt. Còn một khả năng nữa mã **không cứu được**: Android thu hồi app trong lúc ứng dụng camera đang mở (hay gặp trên máy ít RAM), khi đó `launchCamera` không bao giờ trả kết quả về (`photoPicker.ts:23`); cần QE thử trên máy thật ít RAM, xem câu hỏi IT số 2.
- **Nguyên nhân gốc**: ảnh (`Photo { base64, thumb }`) và `Job` chỉ sống trong `useState` của hook (`useCaptureJob.ts:39-42`, `job.ts`). Bữa chỉ được ghi (`onMeal`, `useCaptureJob.ts:53`) sau khi AI trả về. Kho bữa (`gymfood.meals.v1`) không biết gì về lượt đang chạy.
- **Thay đổi đề xuất** (không đổi định dạng `Meal`, không đổi file sao lưu):
  1. Thêm cổng `pendingCapture` vào `services/ports.ts` với ba hàm: `save(photo, takenAt)`, `load()`, `clear()`. Cài đặt ở `src/infra/storage/` (khóa mới `gymfood.capture.v1`, **chỉ thêm khóa, không đụng khóa cũ**) lưu `{ takenAt, thumb, file }`; ảnh nhận diện đầy đủ (`base64`, cỡ 1568 px, khoảng 200-400 KB) ghi ra file `<DocumentDirectoryPath>/pending-capture.jpg` bằng `@dr.pogodin/react-native-fs` (đã có trong `photoPicker.ts:2`), không nhét vào AsyncStorage (sợ vượt giới hạn của kho; `chunkedKv.test.mjs` cho thấy đã từng phải chia nhỏ).
  2. `useCaptureJob.analyze` (`:44-70`): ngay sau khi `photos.take` trả ảnh và trước khi gọi AI, gọi `pendingCapture.save`. Khi có bữa (`onMeal`), khi `discard()`, hoặc khi `addManually()` thì `clear()`.
  3. Khi mở app (sau `app.ready` ở `Shell.tsx`), nếu `load()` trả về bản ghi: dựng `Job` trạng thái `error` với `error: 'interrupted'` rồi `setJob`. Màn Chụp **đã có sẵn** giao diện cho `error` (thử lại, nhập tay, bỏ): `Notices.tsx:16` đã hiện nút "Ảnh cần bạn xem" ở Nhật ký. Thêm mã lỗi `interrupted` vào `domain/shared/errors.ts` và hai chuỗi:
     - vi: `Lần trước app bị đóng khi đang nhận diện món. Ảnh vẫn còn, bấm "Thử lại" để nhận diện tiếp.`
     - en: `The app closed while recognising this meal. Your photo is still here. Tap "Retry" to continue.`
  4. Thử lại tự động **không** làm (tránh tốn tiền/lượt gọi AI sau khi mở app ở chỗ không có mạng); người dùng chủ động bấm Thử lại.
  5. Ảnh chờ cũ hơn 24 giờ thì `load()` tự xóa (đỡ giữ ảnh lâu trên máy).
- **Phương án khác**: (a) Tạo ngay một bữa rỗng có `thumb` (như `addManually`, `useCaptureJob.ts:105-111`) để nhật ký luôn thấy dấu vết: loại, vì bữa rỗng tính vào sổ nhật ký/sao lưu và lẫn với bữa thật, và cần cờ `pending` mới trên `Meal` (đóng băng). (b) Chỉ lưu `thumb` (560 px, đã có sẵn) rồi thử lại bằng thumb: rẻ nhất nhưng nhận diện kém hơn ảnh 1568 px; chỉ dùng làm đường lui nếu file ảnh đầy đủ mất. (c) Chạy nhận diện bằng Android foreground service: native nặng, không cần cho trường hợp này.
- **File sẽ sửa**: `src/services/ports.ts`, `src/services/ServicesContext.tsx` + `src/app/createServices.ts` (đăng ký), mới `src/infra/storage/pendingCapture.ts`, `src/infra/storage/keys.ts`, `src/features/capture/useCaptureJob.ts`, `src/app/Shell.tsx` (khôi phục lúc mở), `src/domain/shared/errors.ts`, `src/i18n/vi.ts` + `en.ts`, `docs/PERSISTENCE.md` (ghi khóa mới).
- **Rủi ro**: định dạng lưu: thêm một khóa mới, không đổi khóa cũ; **không** vào file sao lưu (ảnh tạm không thuộc dữ liệu người dùng; ghi rõ trong PERSISTENCE). Sao lưu/khôi phục không đổi. Native: không (đã có thư viện file). Quyền: không. Dễ hỏng: dọn file khi hủy/đổi ảnh khác; hai lượt chồng nhau (`jobId.current !== id` ở `:50,58`) không được xóa nhầm bản ghi của lượt mới; bộ nhớ đầy thì `save` thất bại: bỏ qua im lặng, không chặn nhận diện.
- **Cách kiểm**: test đơn vị với kho giả (`test/storage.test.mjs`, `test/adapters.test.mjs`): save, load, clear, quá 24 giờ bị bỏ, `load` khi file mất thì trả `null`. Test logic thuần nếu tách `restoreJob(record)`. Maestro: thêm `e2e/flows/meal/interrupted-capture.yaml`: chụp (`pick-photo`), `stopApp`, `launchApp` (không xóa trạng thái), kiểm thấy "Ảnh cần bạn xem" rồi bấm Thử lại ra bữa. Flow `meal/background-toast.yaml` không đổi.

## p06-2: Lịch "Ở nhà" có chế độ không dụng cụ

- **Liên quan**: u06-1, u06-2, u06-10 (một phần). **Gộp**: một phần với p03-8 (lịch nhẹ cho người mới/lớn tuổi, cũng cần bài thể trọng) và p04-4/p05-9 (đổi bài). Nên **làm chung bộ bài thể trọng** với p03-8. **Ưu tiên P1**. **Công sức L** (phần mã M, phần nội dung bài và chữ cần người am hiểu tập luyện duyệt). **Cần phòng IT quyết**: có (xem "Rủi ro"; và ai duyệt nội dung bài, đặc biệt an toàn sau sinh).
- **Vấn đề**: chọn "Ở nhà" vẫn cần "một cặp tạ đơn chỉnh được cân" (`vi.ts:176`); Thảo không có tạ. Muốn bài không dụng cụ thì phải "Đổi bài" từng bài. Mà nhiều bài không có bài thể trọng để đổi sang: với `place: 'home'`, nhóm `squat` chỉ có `goblet_squat`, `hpull` chỉ có `db_row`, `hinge` có `db_rdl` và `single_leg_rdl` (đều kiểu `weight`, bắt nhập kg), `side` chỉ `lateral_raise` (`exercises.ts:13,17,19,43,53`). Nên "Đổi bài" trả về chính nó và nút còn bị ẩn (`WorkoutScreen.tsx:111` `canSwap`).
- **Nguyên nhân gốc**: `Place` chỉ có `gym | home` (`types.ts:4`) và mỗi bài chỉ gắn `places` (`exercises.ts:7`), không gắn "cần dụng cụ gì". `options(pattern, place)` (`:72`) và `buildPlan` (`plan.ts:48-52`) lọc theo `place` thôi.
- **Thay đổi đề xuất**:
  1. `Training` thêm trường **tùy chọn** `gear?: 'dumbbell' | 'none'` (`types.ts:67`). Thiếu = `'dumbbell'` (giữ nguyên hành vi mọi lịch đã lưu). Chỉ có ý nghĩa khi `place === 'home'`.
  2. `Exercise` thêm `needs?: 'dumbbell'`. Gắn cho các bài home hiện có cần tạ: goblet_squat, db_rdl, floor_press, db_row, lateral_raise, db_pullover, db_calf, reverse_fly, db_curl, hammer_curl, overhead_ext, db_lunge, bulgarian, db_shoulder_press, step_up (tùy: có thể để không dụng cụ khi `kind` đổi thành `body`). `options(pattern, place, gear)` bỏ bài `needs` khi `gear === 'none'`; `buildPlan(goal, days, place, swaps, gear)` truyền xuống; `nextOption` và `swapExercise` cũng truyền `gear` (tránh "Đổi bài" đưa lại bài cần tạ).
  3. Bổ sung bài thể trọng cho các nhóm đang trống khi không tạ (cần người am hiểu tập luyện duyệt danh sách, đây là danh sách gợi ý): squat: `bw_squat` (squat thể trọng); hinge: `single_leg_glute_bridge`; lunge: `reverse_lunge`; hpull: `prone_y_raise` (nằm sấp nhấc tay) hoặc `towel_row` nếu có dây/khăn chắc chắn; vpull: `prone_t_raise`; side: `side_plank` (kiểu `time`); rear: `superman` (`body`); calf: `calf_raise_floor` (`body`); biceps/triceps: để nhóm `bench_dip` (`body`) và bỏ biceps khỏi lịch không dụng cụ (template lấy `free` đầu tiên có sẵn, `plan.ts:49`: `if (!free) continue` nên nhóm trống tự bị bỏ). Tất cả `kind: 'body'` hoặc `'time'`, `step 0`. Kiểm mỗi `TEMPLATES` slot có ít nhất một bài hoặc chấp nhận bị bỏ; **thêm test** để buổi không dụng cụ vẫn có từ 4 bài trở lên.
  4. `PlanEditor.tsx` (`:29-35`): khi `place === 'home'` hiện thêm một hàng chip **"Dụng cụ"**: `[Có tạ đơn] [Không dụng cụ]`. Chữ:
     - vi: nhãn `Ở nhà bạn có gì`; chip `Có tạ đơn`, `Không dụng cụ`; ghi chú thay `homeNote`: khi `none`: `Chỉ dùng trọng lượng cơ thể và sàn nhà. Bài nào cần dụng cụ đã được đổi.`; khi `dumbbell`: giữ câu cũ.
     - en: `What you have at home`; chips `Dumbbells`, `No equipment`; note: `Bodyweight and floor only. Any move that needs equipment has been swapped out.`
  5. `summary` (`vi.ts:168`) thêm `, không dụng cụ` / `, no equipment` khi `gear === 'none'`.
  6. Đổi mặc định: lần đầu người dùng chọn "Ở nhà" thì chọn sẵn `dumbbell`? Nên chọn sẵn **không dụng cụ** cho người mới (vì ai có tạ sẽ chủ ý tìm), nhưng không đổi lịch đã có. Ghi vào câu hỏi IT.
  7. Khối lượng ngắn cho buổi 20-30 phút: buổi "Toàn thân A" có 6 bài, 17 set + nghỉ 2:00 (báo cáo: 3/17 set sau 6 phút). Với `gear: 'none'` nên dùng nghỉ ngắn hơn vì bài thể trọng nhẹ: chỉnh bảng `RX` (`plan.ts:33-38`) nhân `rest` thành 60-75 giây cho bài `body`/`time` (hiện chỉ đổi rep). Đây là ý kiến, IT/chuyên gia chốt.
- **Phương án khác**: (a) Thêm giá trị thứ ba `place: 'home_nogear'`: đơn giản hơn nhưng đổi miền giá trị của trường đã lưu (`place`), bản app cũ đọc file sao lưu mới sẽ không nhận ra; dùng trường mới `gear` an toàn hơn vì trường lạ bị bỏ. (b) Chỉ làm "Đổi bài" cho phép chọn từ danh sách: không giải quyết khi nhóm không có bài thể trọng. (c) Lịch cố định riêng "Mẹ bỉm" như p03-8: tách rời rẽ làm ba lịch; chọn dụng cụ tổng quát hơn.
- **File sẽ sửa**: `src/domain/training/types.ts`, `exercises.ts`, `plan.ts`, `session.ts` (`swapExercise`), `src/features/training/PlanEditor.tsx`, `TrainScreen.tsx`, `WorkoutScreen.tsx` (truyền `gear`), `src/domain/backup/backup.ts` + `src/domain/settings/parseSettings.ts` hoặc bộ đọc `Training` (cho phép trường mới), `src/i18n/vi.ts` + `en.ts` (tên và hướng dẫn mỗi bài mới, chuỗi chip), `docs/PERSISTENCE.md`, `docs/FEATURES.md`.
- **Rủi ro**: **định dạng lưu**: thêm trường tùy chọn `gear`, `docs/PERSISTENCE.md` cho phép ("chỉ thêm trường tùy chọn"); phải cập nhật bộ kiểm tra của sao lưu (`backup.golden.test.mjs`, fixture `test/fixtures/backup.golden.json`) để trường mới vào/ra, và khôi phục bản sao lưu cũ (thiếu `gear`) vẫn đọc được. **Lịch sử tập**: `Session.exercises[].id` trỏ vào bài; bài mới chỉ thêm, không đổi tên id cũ. `exercise(id)` có lối lui cho id lạ (`exercises.ts:70`). **An toàn nội dung**: bài mới sau sinh (plank, gập bụng) có thể không hợp người còn tách cơ thẳng bụng hoặc mổ lấy thai; cần người có chuyên môn duyệt và câu nhắc (xem p06-3 mục an toàn). Swaps đã lưu (`training.swaps`) trỏ vào bài cần tạ sẽ bị `buildPlan` bỏ qua (nhờ `list.find` chỉ trong danh sách đã lọc, `plan.ts:51`): kiểm lại bằng test.
- **Cách kiểm**: `test/training.test.mjs`: (1) `buildPlan(goal, days, 'home', {}, 'none')` cho mọi `Days` và mọi `Goal`: không bài nào có `needs`, mỗi buổi từ 4 bài trở lên, không trùng id; (2) `buildPlan(..., 'home')` không `gear` giống hệt kết quả hiện tại (hồi quy); (3) `swapExercise` với `gear: 'none'` không trả bài cần tạ; (4) `swaps` cũ trỏ bài cần tạ bị bỏ. Test i18n: mọi id trong `EXERCISES` đều có tên và hướng dẫn ở cả vi và en (test này nên đã có trong `trainingFormat.test.mjs`; kiểm). Maestro: sửa `training/plan-editor.yaml` (thêm chạm "Ở nhà", "Không dụng cụ", kiểm không thấy "Goblet squat"), `training/setup.yaml` giữ nguyên nếu mặc định vẫn là gym.

## p06-3: Mục tiêu calo cho mẹ đang cho con bú (không giảm quá nhanh)

- **Liên quan**: u06-15. **Gộp**: liên quan p04-8 (giải thích số mục tiêu) và p02-2 (mặc định vận động), cùng sửa `GoalCard.tsx`; làm chung một lần sửa. **Ưu tiên P1**. **Công sức M**. **Cần phòng IT quyết**: **có**: con số an toàn (xem dưới) phải do người có chuyên môn dinh dưỡng xác nhận, không thể tự quyết ở mức dev. App đã có câu miễn trừ `vi.ts:403` nhưng không đủ cho nhóm này.
- **Vấn đề**: nữ 29 tuổi, 160 cm, 60 kg, "Giảm mỡ", hoạt động 1,375 ra **1.420 kcal** (đã tính lại từ `targets.ts:9-27`, khớp báo cáo). Không hỏi, không cảnh báo. Với mẹ đang cho con bú, 1.420 kcal là mức thấp: nhu cầu năng lượng khi cho con bú cao hơn không cho bú khoảng 300-400 kcal/ngày (số tham khảo thường gặp trong khuyến nghị dinh dưỡng; **phải được người có chuyên môn xác nhận trước khi đưa vào app**), và hạn chế năng lượng mạnh có thể làm giảm sữa và thiếu vi chất. Đây là vấn đề an toàn: app tự tin đưa con số và người dùng làm theo.
- **Nguyên nhân gốc**: `Profile` không có trạng thái sinh lý (`settings.ts:12-18`); `suggestTargets` chỉ có hai chốt an toàn: dưới 18 tuổi hoặc BMI dưới 18,5 thì không thâm hụt, và sàn 1.200/1.500 (`targets.ts:12,16-24`). Sàn 1.200 cho nữ nói chung đã thấp, và không phản ánh cho con bú.
- **Thay đổi đề xuất**:
  1. `Profile` thêm trường **tùy chọn** `lactating?: boolean` (không có = `false`, giữ nguyên số cũ cho mọi người đã lưu). `GoalCard.tsx` thêm một chip bật/tắt dưới hai chip giới tính, **chỉ hiện khi giới tính là Nữ**. Chữ: vi `Đang cho con bú`; en `Breastfeeding`. Ghi chú nhỏ dưới chip khi bật:
     - vi: `App sẽ cộng thêm calo cho việc cho con bú và chỉ giảm nhẹ. Hỏi bác sĩ hoặc chuyên gia dinh dưỡng nếu con dưới 6 tháng hoặc bạn mới sinh.`
     - en: `The app adds calories for breastfeeding and only suggests a small deficit. Ask your doctor or dietitian if your baby is under 6 months or you recently gave birth.`
  2. `suggestTargets(p, goal)` (`targets.ts:9`): nếu `p.lactating`, đặt `lactationExtra = 330` (số tham khảo, IT chốt), thâm hụt tối đa `min(|delta|, 300)`, và **sàn riêng** `floor = 1800` (số tham khảo, IT chốt). Công thức: `tdee = bmr * activity + 330`; `delta = max(delta, -300)`; `kcal = max(tdee + delta, 1800)`. Thêm ghi chú `TargetNote` mới `{ key: 'lactating' }`: vi `Đang cho con bú: app đã cộng thêm calo và chỉ giảm nhẹ, tối đa khoảng nửa ký mỗi tuần.`; en `Breastfeeding: calories were added and the deficit is kept small, about 0.5 kg a week at most.`. Protein giữ `2 g/kg` (đã vượt khuyến nghị cho con bú).
  3. Với Thảo, ví dụ minh họa: TDEE 1.779 + 330 = 2.109; thâm hụt 20% = 422 bị hạn xuống 300; kết quả 1.809, làm tròn 1.810 (so với 1.420 hiện nay). Dev kiểm bằng test, chốt con số cuối với người chuyên môn.
  4. **Cảnh báo cho mọi người** (kể cả không bật chip): khi nữ có kết quả dưới 1.500 kcal thì thêm ghi chú nhẹ vi `Mức này khá thấp. Nếu bạn đang cho con bú hoặc mang thai, hãy bật "Đang cho con bú" hoặc hỏi bác sĩ.` / en `This is quite low. If you're breastfeeding or pregnant, turn on "Breastfeeding" or ask your doctor.` Dùng `TargetNote` `{ key: 'lowForWomen' }`. (Không thay sàn 1.200 chung vì đổi số cho người hiện có, cần IT quyết.)
  5. Mang thai: **không làm** chế độ riêng. Người dùng mang thai không nên dùng ứng dụng giảm cân; chỉ cần ghi chú ở bước 4. Ghi vào câu hỏi IT.
- **Phương án khác**: (a) Chỉ cảnh báo, không đổi số: rẻ nhất, nhưng app vẫn đưa 1.420 làm mục tiêu và người đọc lướt qua. (b) Chặn hoàn toàn mục tiêu `cut` khi cho con bú: quá cứng, nhiều mẹ chỉ cho bú một phần. (c) Hỏi "bé mấy tháng" để chia 0-6/7-12 tháng: chính xác hơn nhưng thêm một ô; để sau nếu IT muốn.
- **File sẽ sửa**: `src/domain/settings/settings.ts` (Profile), `src/domain/settings/parseSettings.ts` và `src/domain/backup/backup.ts` (đọc/ghi trường mới, chấp nhận thiếu), `src/domain/settings/targets.ts` (`suggestTargets`, `TargetNote`, `profileFromForm`), `src/features/settings/GoalCard.tsx`, `src/features/settings/TargetsSummary.tsx` (nếu hiện ghi chú), `src/i18n/vi.ts` + `en.ts`, `docs/PERSISTENCE.md`.
- **Rủi ro**: **định dạng lưu**: thêm trường tùy chọn vào `Settings.profile`; fixture `backup.golden.json` và bộ đọc phải nhận trường mới và coi thiếu là `false`; trường lạ bị bỏ ở bản app cũ (hành vi cho phép). **Chỗ dễ hỏng**: `retargetFromWeight` (`targets.ts:33`) gọi lại `suggestTargets` với `profile` nên tự mang `lactating`; kiểm. `suggestTargets` được gọi ở `GoalCard.calculate` khi đổi chip mục tiêu (ghi đè số gõ tay, xem p02-2 mục 6). Không đổi quyền, không native. **Pháp lý/an toàn**: không phải lời khuyên y tế; vẫn giữ câu miễn trừ.
- **Cách kiểm**: test đơn vị mới `test/targets.test.mjs` (chưa có; `suggestTargets` không có test riêng): (1) hồ sơ Thảo không bật cho bú vẫn 1.420 (hồi quy); (2) bật cho bú: kcal bằng giá trị đã chốt, không bao giờ dưới sàn 1.800, ghi chú `lactating` có mặt; (3) `lactating` + `maintain`/`bulk`: chỉ cộng thêm, không trừ; (4) dưới 1.500 cho nữ có ghi chú `lowForWomen`; (5) nam không bao giờ có chip/ghi chú cho bú. Test sao lưu: khôi phục file cũ không `lactating`. Maestro: sửa `shell/settings-profile.yaml` (chọn Nữ, bật "Đang cho con bú", Tính mục tiêu, kiểm kcal và câu ghi chú).

## p06-4: Thông báo hết giờ nghỉ đáng tin từ set đầu, nói rõ bài và set kế tiếp

- **Liên quan**: u06-3, u06-4, u06-5. **Gộp**: phần giải thích trước khi xin quyền = **p01-6** (đã có thiết kế "Cho phép thông báo" trong `RestBar`; nên làm một lần, dùng bản của p01-6); phần mới ở đây là nguyên nhân u06-3 và nội dung thông báo. **Ưu tiên P1**. **Công sức M**. **Cần phòng IT quyết**: không (không đổi quyền khai báo).
- **Vấn đề**: set đầu (lúc hộp quyền vừa hiện) hết giờ nghỉ không có thông báo; set sau thì có (`u06-20-notif.png` so với `u06-22-notif2.png`). Nội dung chỉ "Hết giờ nghỉ" (3 chữ), không nói bài nào, set mấy.
- **Nguyên nhân gốc**: u06-3 **chưa tái hiện được bằng đọc mã** và có thể một phần do emulator (chờ Doze/báo thức chính xác). Các nghi vấn thật trong mã:
  1. `workoutDevice.ts:25`: lần đặt nghỉ đầu tiên `await notifee.requestPermission()`, tức bị chặn đến khi người dùng bấm Cho phép; **sau đó không kiểm lại thời gian**. Nếu người dùng bấm lâu thì `until` có thể đã sát hoặc quá, và lệnh đặt báo thức bị bỏ hoặc nổ ngay rồi bị hủy bởi `foregroundTimer` (`:33-35`, vì app đang `active` ngay sau hộp quyền).
  2. Mọi lỗi bị nuốt (`:36-38`), nên không ai biết lần đặt thất bại.
  3. Chỉ đặt lại khi `restUntil` đổi (`useWorkoutDevice.ts:10-12`); nếu lần đầu hỏng, không có lần thử lại khi quay về app hay khi đã cấp quyền.
  Cần QE tái hiện bằng `adb shell dumpsys alarm | grep gymfood` và `adb shell dumpsys notification` ngay sau tick set đầu để biết báo thức có tồn tại không.
- **Thay đổi đề xuất**:
  1. **Xin quyền sớm, tách khỏi tick**: ở lần bấm "Bắt đầu tập" đầu tiên (hoặc dòng nhắc trong `RestBar` theo p01-6) gọi `requestPermission` với câu giải thích trước; lúc đó chưa có đồng hồ nào đang chạy, nên không có đua với giờ.
  2. `scheduleRest`: sau khi `requestPermission` trả về, **tính lại** `until - Date.now()`; nếu còn dưới 1 giây thì bỏ (đúng hiện nay), nếu còn nhiều thì đặt. Đổi `catch {}` thành ghi nhật ký (`console.warn`) để QE thấy lỗi trong logcat.
  3. `useWorkoutDevice.ts`: thêm `AppState` listener: mỗi lần app trở lại `active` mà `active.rest` còn hiệu lực thì gọi lại `scheduleRest` (hàm đã hủy bản cũ rồi đặt lại bằng id `rest`, nên idempotent). Nhờ vậy cũng cứu được trường hợp người dùng cấp quyền trong Cài đặt hệ thống rồi quay lại.
  4. **Nội dung thông báo**: truyền thêm `body` (tên bài và set kế tiếp). Thêm hàm thuần `nextUp(active)` ở `domain/training/session.ts`: bài đầu tiên còn set chưa tick, và số set đó; trả `null` nếu hết. `WorkoutDevice.scheduleRest(until, title, body?)` (`ports.ts`); `workoutDevice.ts:29` thêm `body`. Chữ:
     - tiêu đề: vi `Hết giờ nghỉ` (giữ); en `Rest is over`.
     - nội dung: vi `Tiếp theo: ${tên bài}, set ${n}/${tổng}`; en `Up next: ${name}, set ${n} of ${total}`.
     - khi không còn set (set cuối của buổi, `rest` không đặt, `session.ts:122`) thì không có thông báo như hiện nay.
     Lưu ý: nội dung được tính lúc đặt (lúc tick), nên nếu người dùng sau đó đổi bài khác thì sai; chấp nhận được vì `Đổi bài` chỉ hiện khi `count === 0` (`ExerciseCard.tsx:101`).
  5. Việc bấm vào thông báo mở app: `pressAction: { id: 'default' }` có sẵn (`workoutDevice.ts:29`); nếu tiến trình đã chết thì mở vào tab Nhật ký, nên dựa p06-5 (banner "Tiếp tục buổi tập") để dẫn về buổi tập.
- **Phương án khác**: (a) Thông báo "đang diễn ra" kiểu foreground service đếm ngược trên khay: hay cho người ngoài app nhưng cần dịch vụ native, quyền mới (`FOREGROUND_SERVICE`) và phòng IT quyết; để sau. (b) Chỉ sửa chữ và không đụng quyền: bỏ sót u06-3.
- **File sẽ sửa**: `src/infra/feedback/workoutDevice.ts`, `src/services/ports.ts` (`WorkoutDevice`), `src/features/training/useWorkoutDevice.ts`, `src/features/training/TrainScreen.tsx` (`:41` truyền tiêu đề và nội dung), `src/domain/training/session.ts` (`nextUp`), `src/features/training/format.ts` (ghép chữ), `src/i18n/vi.ts` + `en.ts`, cộng thay đổi của p01-6 (`RestBar.tsx`).
- **Rủi ro**: quyền/native: trung bình, **phải thử trên máy thật Android 13+ và iOS** (cùng lưu ý p01-6). Dễ hỏng: thứ tự hủy/đặt và `turn !== latest` (`workoutDevice.ts:20,26`); `foregroundTimer` đang hủy thông báo khi app `active` lúc hết giờ (đúng ý, giữ); không tạo thông báo trùng khi listener `AppState` chạy cùng lúc với `restUntil` đổi (cả hai đi qua `scheduleRest`, id cố định `rest`, nên chỉ có một). Không đổi định dạng lưu; tên channel `Rest timer` giữ nguyên (đã ghi ở `PERSISTENCE.md` mục 6; đổi tên channel sau khi người dùng đã tạo thì Android không cập nhật được).
- **Cách kiểm**: test đơn vị `nextUp` (`test/training.test.mjs`: bài đầu còn set; tất cả xong `null`; thứ tự theo `active.exercises`); test adapter bằng notifee giả (`test/adapters.test.mjs`): chuyển `body`; khi `requestPermission` chậm vượt giờ thì không đặt. Maestro: sửa `training/rest-notification.yaml`: sau `Hết giờ nghỉ` kiểm thêm `Tiếp theo: Squat tạ đòn, set 2/3` (cùng bài đã dùng trong flow); và thêm `pressKey: home` ngay ở set đầu tiên (hộp quyền hiện lần đầu: `tapOn: "Allow"`) để bao phủ u06-3 trên máy sạch.

## p06-5: Nhắc "Tiếp tục buổi tập" khi mở lại app

- **Liên quan**: u06-7. **Gộp**: không trùng; p01-5/p04-5 chỉ nói về nút "Xong buổi". **Ưu tiên P1**. **Công sức S**. **Cần phòng IT quyết**: không.
- **Vấn đề**: đang tập, app bị đóng, mở lại: vào tab Nhật ký, không có dấu hiệu buổi tập dở (`u06-25-after-stop2.png`). Buổi tập vẫn còn nếu bấm sang Lịch tập (`u06-26-plan-after.png`), nhưng người dùng đang bận con không nhớ để tìm.
- **Nguyên nhân gốc**: `useNavigation.ts:7` luôn bắt đầu ở `today`; `Notices.tsx:10-16` không biết `training.active`. `TrainScreen.tsx:28` mở thẳng vào buổi tập khi vào tab Lịch tập, đúng, nhưng chỉ khi người dùng vào đó.
- **Thay đổi đề xuất**:
  1. `Notices` thêm tham số `workout?: { done: number; total: number } | null` (lấy từ `training.active` trong `Shell.tsx:83`, đếm bằng `isDone/s.done` như `WorkoutScreen.tsx:56-57`). Khi có thì hiện **trên cùng** của Nhật ký một nút nổi bật (kiểu `primary`, cao 52 dp):
     - vi: `Tập tiếp buổi đang dở, ${done}/${total} set` (bấm: `nav.go('train')`)
     - en: `Resume workout, ${done} of ${total} sets`
  2. Nút chỉ hiện khi `active` còn **dưới 12 giờ** kể từ `startedAt` (buổi cũ hơn thì hiện chữ nhỏ hơn `Buổi tập dở từ hôm qua. Mở để lưu hoặc bỏ.` / `Unfinished workout from yesterday. Open to save or discard.`). Số 12 giờ chỉ để chọn chữ; không tự xóa gì.
  3. Không tự chuyển tab khi mở app (giật màn hình, và người mở app để ghi bữa ăn sẽ bị phiền).
- **Phương án khác**: tự mở thẳng tab Lịch tập khi có buổi dở (Thảo gợi ý "mở thẳng vào buổi tập"): loại vì nhiều lần mở app chỉ để ghi bữa ăn, và p04/p03 phản ánh người ta dùng Nhật ký trước.
- **File sẽ sửa**: `src/app/Notices.tsx`, `src/app/Shell.tsx` (`:83`), `src/domain/training/session.ts` (hàm thuần đếm tiến độ, dùng chung với `WorkoutScreen.tsx:56-57`), `src/i18n/vi.ts` + `en.ts` (`app.resumeWorkout`).
- **Rủi ro**: thấp, chỉ giao diện; không đổi lưu trữ, sao lưu, native, quyền. Dễ hỏng: `Notices` đang chỉ hiện khi `!hasKey || job` (`Shell.tsx:83`), phải đổi điều kiện để bao gồm buổi dở; `app.restores` (khôi phục sao lưu) có thể đổi `training.active` (sao lưu **không** chứa `active`, `PERSISTENCE.md` mục 3), kiểm thấy nút biến mất sau khôi phục.
- **Cách kiểm**: test đơn vị hàm đếm tiến độ. Maestro: sửa/ thêm trong `training/resume-discard.yaml`: bắt đầu tập, tick 1 set, `stopApp`, `launchApp`, `assertVisible: "Tập tiếp buổi đang dở"`, chạm, thấy màn buổi tập; bỏ buổi, quay về Nhật ký, nút biến mất.

## p06-6: Bài tính giờ (Plank) có đồng hồ giữ tư thế; gợi ý đúng theo loại bài

- **Liên quan**: u06-9, u06-10. **Gộp**: không trùng. Chỗ chữ gợi ý liên quan p04-3 (gợi ý tăng tạ nêu số): làm chung `ExerciseCard.tsx:67` để khỏi sửa hai lần. **Ưu tiên P1**. **Công sức M**. **Cần phòng IT quyết**: không.
- **Vấn đề**: Plank có ô "giây" mặc định 30 nhưng không có đồng hồ; mẹ bỉm một tay không thể vừa giữ tư thế vừa nhìn đồng hồ khác (`u06-28-plank.png`). Dòng gợi ý dưới Plank và Hít đất là "Lần đầu: chọn mức tạ mà hết set vẫn còn làm thêm được 2-3 rep" (`vi.ts:211`): sai cho bài giữ tư thế và bài thể trọng. Cột "kg thêm" (`vi.ts:218`) không hợp người không có tạ.
- **Nguyên nhân gốc**: `ExerciseCard.tsx:67` hiện `t.train.advice[advice]` không xét `info.kind`; `progress.ts:19` trả `first` không phân biệt loại. Không có thành phần đếm giờ giữ tư thế; `WorkoutScreen` chỉ có đồng hồ nghỉ.
- **Thay đổi đề xuất**:
  1. **Chữ gợi ý theo loại bài** (`vi.ts:210-215`, `en.ts` tương ứng): `advice` thành `advice[kind][advice]`:
     - `time`, first: vi `Lần đầu: giữ đến khi dáng bắt đầu sai, ghi số giây đó.` / en `First time: hold until your form starts to slip, then log that time.`; more: vi `Giữ mức cũ, cố thêm vài giây.` / en `Same as last time, try for a few more seconds.`; hold: vi `Giữ mức này đến khi set nào cũng đủ giây.` / en `Stay here until every set reaches the target time.`; up: không dùng (`step 0` nên `advise` không trả `up`, `progress.ts:25`).
     - `body`, first: vi `Lần đầu: làm đúng dáng, dừng khi sắp hỏng form. Có tạ nhẹ thì thêm vào cột "kg thêm".` / en `First time: keep clean form and stop before it breaks. Add weight in "Extra kg" only if you have some.`; more/hold tương tự bỏ chữ "tạ".
     - `weight`: giữ như cũ.
  2. Cột `extraKg`: vi `kg thêm (nếu có)` / en `Extra kg (optional)`.
  3. **Đồng hồ giữ tư thế** cho bài `kind === 'time'`: trong thẻ đang mở, dưới danh sách set, một nút lớn full-width (cao 56 dp, đúng vùng ngón cái): `Bắt đầu giữ ${n} giây` / `Start ${n}-second hold` (n lấy từ ô giây của set chưa tick đầu tiên). Bấm: đếm ngược 3 giây chuẩn bị (`3, 2, 1`, rung nhẹ mỗi giây), sau đó đếm ngược `n` giây số lớn (cỡ như `RestBar`); hết giờ thì rung `haptics.success()`, **tự tick set đó** (gọi đúng đường `toggleSet`, nên đồng hồ nghỉ chạy như thường), nút đổi về `Bắt đầu giữ`. Nút `Dừng` khi đang đếm: dừng và điền số giây đã giữ vào ô, **không tự tick** (người dùng xem lại rồi tick).
  4. Trạng thái đếm giữ (`{ exercise, set, startedAt, target }`) để ở `useState` của `WorkoutScreen`, không lưu (đếm ngắn; bị gián đoạn thì coi như chưa làm). Dùng `useNow` có sẵn (`WorkoutScreen.tsx:43`) để tính số giây; không dùng `setInterval` riêng (quy ước của app; cùng cách như giờ nghỉ).
  5. Khi đang giữ tư thế, `RestBar` (nếu đang hiển thị) vẫn chạy; hai đồng hồ không đè nhau vì đồng hồ giữ nằm trong thẻ, không ở thanh dưới.
- **Phương án khác**: (a) Chỉ sửa chữ, không thêm đồng hồ: rẻ nhưng không giải quyết "tự đếm". (b) Thêm tiếng bíp: cần âm thanh, có thể bất tiện với bé đang ngủ; chỉ rung, và nên làm công tắc sau. (c) Âm thanh đọc số: không.
- **File sẽ sửa**: `src/features/training/ExerciseCard.tsx`, `WorkoutScreen.tsx`, mới `src/features/training/HoldTimer.tsx`, `src/domain/training/session.ts` (hàm thuần `holdLeft(startedAt, target, now)`), `src/i18n/vi.ts` + `en.ts` (cấu trúc `advice` đổi: cập nhật mọi chỗ dùng `t.train.advice`), `src/features/training/format.ts`.
- **Rủi ro**: thấp, chỉ giao diện và chữ; không đổi lưu. Dễ hỏng: đổi cấu trúc `t.train.advice` (có test chữ ở `trainingFormat.test.mjs`); `useKeepAwake` đã giữ màn sáng trong buổi (`useWorkoutDevice.ts:14-19`) nên đếm giữ không bị tắt màn; hết giờ giữ khi app ra nền thì chỉ rung được lúc quay lại (chấp nhận, phần giữ plank thường dưới 1 phút).
- **Cách kiểm**: test đơn vị `holdLeft` và hàm chọn chữ gợi ý theo `kind` (bao gồm cả hai ngôn ngữ). Maestro: thêm `e2e/flows/training/hold-timer.yaml`: vào buổi, mở Plank (hoặc dùng seed), bấm "Bắt đầu giữ 30 giây", chờ hết giờ (`extendedWaitUntil`, 40 giây), kiểm set tick và "Nghỉ"; thêm kiểm không còn chữ "mức tạ" ở Plank.

## p06-7: Nút bấm to hơn cho thao tác một tay

- **Liên quan**: u06-2 (một phần), mục "Đánh giá dùng một tay" của báo cáo. **Gộp**: p01-9 (giải thích "Đổi bài"), p04-6 (thanh nghỉ gọn khi bàn phím mở); khác ở đây: kích thước vùng chạm. **Ưu tiên P2**. **Công sức S-M**. **Cần phòng IT quyết**: không.
- **Vấn đề**: các nút phụ là chữ nhỏ có gạch chân: `+15 giây`, `Bỏ qua` (thanh nghỉ), `Thêm set`, `Bớt set`, `Đổi bài` (cạnh nhau, dễ bấm nhầm), và các nút ở nửa trên màn hình: `Đổi lịch` (y ≈ 223), `<` Quay lại của buổi tập (y ≈ 205), `Đổi mục tiêu`, `Hủy` ở Sửa món (y ≈ 206). Nửa dưới thì tốt: tick, ô số, `Xong buổi`, tab đáy (báo cáo mục 4).
- **Nguyên nhân gốc**: `Button` kiểu `link` chỉ cao tối thiểu 44 dp, chữ 14 sp gạch chân (`Button.tsx:28,53-54`), vùng ngang theo chữ; `IconButton` 44x44 (`IconButton.tsx:12`); `Đổi lịch` là `Pressable` `paddingVertical: 6` + `hitSlop: 8` (`TrainScreen.tsx:94-104,143`), cao khoảng 30 dp + 16. Ngón cái một tay thường khó với quá nửa trên màn.
- **Thay đổi đề xuất** (chỉ kích thước/bố cục, không đổi hành vi):
  1. `RestBar.tsx:17-18`: `+15 giây` và `Bỏ qua` thành hai nút `ghost` cao 48 dp (viền, không gạch chân), rộng ít nhất 88 dp, cách nhau 8 dp; số đồng hồ giữ nguyên ở trái. Khi chữ lớn (cỡ chữ hệ thống 1,3+) cho `flexWrap` để xuống hàng chứ không co nút.
  2. `ExerciseCard.tsx:97-102`: ba nút `Thêm set`, `Bớt set`, `Đổi bài` thành hàng ba chip `ghost` cao 48 dp cách đều 8 dp (đừng sát nhau); `Đổi bài` đặt **bên phải** như hiện nay để người cầm một tay phải (và trái) đều với tới.
  3. `TrainScreen.tsx:94-104`: nút `Đổi lịch` min cao 48 dp, `hitSlop` 12 (hiện tại viền chạm khoảng 46 dp, tăng thêm chiều ngang). Lưu ý nút `<` (`WorkoutScreen.tsx:90`) cũng 44 dp: giữ, vì Android có nút Back hệ thống (đã nối `useAndroidBack`, `TrainScreen.tsx:65-66`); ghi chú trong tài liệu là cách quay lại chính là vuốt/nút Back.
  4. `Button` kiểu `link`: tăng `minHeight` lên 48 và `paddingHorizontal` lên 12, bỏ gạch chân ở vị trí là hành động chính (không đổi chữ ở mọi chỗ khác nếu không cần).
  5. **Không** thay đổi bố cục tab hay đưa nút lên/xuống toàn app ở bước này.
- **Phương án khác**: đổi `Đổi lịch` xuống cuối trang (gần ngón cái): đổi cấu trúc màn nhiều hơn mức cần, và nó là thao tác ít dùng. Thanh nút nổi (FAB): thêm thành phần mới.
- **File sẽ sửa**: `src/ui/components/Button.tsx`, `src/features/training/RestBar.tsx`, `ExerciseCard.tsx`, `TrainScreen.tsx`.
- **Rủi ro**: thấp; chỉ bố cục. Dễ hỏng: `Button` kiểu `link` dùng khắp app (đổi `minHeight` ảnh hưởng nhiều màn: kiểm bằng ảnh chụp cỡ chữ 1,0 và 1,5, theo `docs/TESTING.md`); `RestBar` `minHeight: 64` (`RestBar.tsx:24`) nên giữ chỗ cho nút 48 dp.
- **Cách kiểm**: không có logic thuần. Maestro: các flow training đang chạm theo chữ (`"Thêm set"`, `"+15 giây"`) phải còn chạy (không đổi chữ); chụp ảnh trước/sau theo cỡ chữ 1,0 và 1,5. QE đo bằng `adb shell uiautomator dump` rằng mọi nút phụ có `bounds` cao từ 48 dp (tương đương 126 px ở 420 dpi).

## p06-8: Bàn phím tự bật khi quay lại app; form nhập số đo bớt nhảy

- **Liên quan**: u06-6, u06-14. **Gộp**: u06-14 đã phân tích đủ ở **p02-2** (làm theo p02-2, không làm hai lần); bổ sung ở đây u06-6 và một chi tiết cho u06-14. **Ưu tiên P2**. **Công sức S** (phần u06-6). **Cần phòng IT quyết**: không.
- **Vấn đề**: (u06-6) nhập kg, ẩn bàn phím, tick, `bg 20`, quay lại thì bàn phím bật lên ở ô kg vừa gõ. (u06-14) gõ nhanh ô tuổi/cao/cân thì rơi nhầm ô ("2960").
- **Nguyên nhân gốc**: u06-6: ô `TextInput` vẫn giữ tiêu điểm khi app ra nền, nên khi quay lại Android mở lại bàn phím; không có chỗ nào gỡ tiêu điểm. (Suy luận từ hành vi của Android; chưa tái hiện.) u06-14: ngoài ba cơ chế trong p02-2, còn một yếu tố: tuổi dùng `number-pad` còn cao/cân dùng `decimal-pad` (`GoalCard.tsx:55-57`), nên chuyển ô làm bàn phím ẩn rồi hiện lại và `keyboardDidShow` cuộn lần nữa (`useKeyboardScroll.ts:12-24`).
- **Thay đổi đề xuất**:
  1. u06-6: ở `WorkoutScreen.tsx`, thêm `useEffect` theo dõi `AppState`: khi sang `inactive/background` thì `Keyboard.dismiss()` (hoặc `TextInput.State.currentlyFocusedInput()?.blur()`). Không đổi giá trị đã gõ (đã lưu theo `typeIntoSet`).
  2. u06-14: dùng cùng một loại bàn phím cho ba ô số đo (`decimal-pad` cho cả ba, hoặc `number-pad` cho tuổi và để cao/cân `number-pad` vì chiều cao/cân nặng có thể làm tròn kg; chọn `decimal-pad` vì cân nặng cần `60,5`), để chuyển ô không ẩn/hiện lại bàn phím; kèm sửa của p02-2 (không cuộn nếu ô đã thấy).
- **Phương án khác**: `autoFocus={false}` hoặc `blurOnSubmit`: không áp dụng vì vấn đề là tiêu điểm cũ, không phải tự lấy tiêu điểm.
- **File sẽ sửa**: `src/features/training/WorkoutScreen.tsx`, `src/features/settings/GoalCard.tsx`, và các file của p02-2.
- **Rủi ro**: rất thấp, không đổi dữ liệu. Dễ hỏng: `Keyboard.dismiss()` lúc `inactive` (iOS kéo thông báo xuống) cũng gỡ bàn phím đang gõ dở; chỉ gỡ khi `background` trên Android, `inactive` bỏ qua trên iOS.
- **Cách kiểm**: không có logic thuần. Maestro: thêm bước trong `training/set-entry.yaml`: gõ kg, `pressKey: home`, `launchApp`, `assertNotVisible` bàn phím (kiểm bằng `hideKeyboard` không báo lỗi hoặc dùng `assertVisible` ô kg còn nguyên giá trị). Với u06-14 dùng flow `settings-goal-sequence.yaml` của p02-2.

## p06-9: Giúp người dùng hình dung động tác (tên Việt, hình/video)

- **Liên quan**: u06-11. **Gộp**: không trùng. **Ưu tiên P2** (bước nhỏ) / P3 (hình minh họa). **Công sức** S cho bước 1-2, L cho bước 3. **Cần phòng IT quyết**: **có**: bước 2 mở trình duyệt ngoài/gửi tên bài lên mạng ngoài; bước 3 thêm dung lượng app và bản quyền hình.
- **Vấn đề**: mô tả một câu và tên tiếng Anh (Goblet squat, Romanian deadlift, Pullover, Bulgarian split squat): người mới không hình dung được động tác, nguy cơ tập sai tư thế, nhất là sau sinh (`u06-16-start.png`).
- **Nguyên nhân gốc**: `vi.ts:243+` chỉ có `[tên, hướng dẫn]` mỗi bài; không có trường hình/video (`exercises.ts`).
- **Thay đổi đề xuất** (làm theo bậc, dừng ở bậc IT chấp nhận):
  1. **Tên Việt kèm tên gốc**: với bài còn để tên tiếng Anh (`goblet_squat`, `db_rdl`, `db_pullover`, `bulgarian`...) đặt tên chính tiếng Việt dễ hiểu và để tên gốc nhỏ phía trên như app đã làm cho bài khác (`ExerciseCard.tsx:63`): ví dụ vi `Squat ôm tạ trước ngực` (tên gốc Goblet squat), `Gập hông tạ đơn (Romanian deadlift)`, `Nâng tạ đơn qua đầu nằm sàn (Pullover)`, `Squat tách chân sau gác ghế (Bulgarian)`. Chỉ đổi chữ ở `vi.ts`; id không đổi; en giữ. Chuyên gia tập luyện duyệt tên.
  2. **Nút "Xem cách tập"** trong thẻ bài mở: một nút `ghost` cao 48 dp, bấm mở `Linking.openURL` đến tìm kiếm video với tên gốc tiếng Anh + `exercise form`, chữ vi `Xem video hướng dẫn`, en `Watch how to do it`. Cần mạng; không lưu gì. Phòng IT quyết vì mở trình duyệt/ứng dụng khác khi đang tập và dựa vào kết quả tìm kiếm bên ngoài.
  3. **Hình hoặc ảnh động ngắn bundle trong app** cho từng bài: tốt nhất nhưng cần tài nguyên có bản quyền (tự quay hoặc mua), thêm vài MB; làm theo kế hoạch riêng, không trong vòng này.
- **Phương án khác**: nhúng video YouTube trong app (WebView/thư viện): thêm phụ thuộc native, và quảng cáo; không chọn.
- **File sẽ sửa**: bước 1: `src/i18n/vi.ts`; bước 2: `src/features/training/ExerciseCard.tsx`, `src/i18n/vi.ts` + `en.ts`, tùy chọn `src/infra/` nếu muốn bọc `Linking` qua cổng (quy ước ADR 0002).
- **Rủi ro**: bước 1 không có (id không đổi; lịch sử tập hiển thị tên mới, chấp nhận). Bước 2: ra ngoài app, chỉ gửi tên bài, không dữ liệu cá nhân; cần xác nhận với IT. Test i18n phải còn đủ khóa.
- **Cách kiểm**: bước 1: test chữ (`trainingFormat.test.mjs`, mọi id đều có tên). Bước 2: Maestro kiểm nút có mặt (không kiểm trình duyệt mở).

---

## Gộp, không làm riêng (để IT biết u06 đã được phủ)

| u06 | Gộp với | Góc nhìn bổ sung của chị Thảo |
|---|---|---|
| u06-5 (giải thích trước khi xin quyền thông báo) | p01-6 | Mẹ bỉm bấm "Từ chối" cho nhanh khi con khóc; câu giải thích trước phải ngắn và có lợi ích rõ ("nhắc khi hết giờ nghỉ, kể cả khi bạn dỗ con"). |
| u06-12 (Xong buổi khi 4/17 set) | p01-5, p04-5 | Hộp xác nhận cần nút "Lưu buổi rút ngắn": buổi bị ngắt giữa chừng là chuyện thường ngày với Thảo. Ngưỡng 50% của p01-5 không nên chặn người chỉ tập 20 phút. |
| u06-13 (ô mã truy cập quá xa) | p01-3, p03-1, p03-2 | Banner "Nhập key" phải dẫn thẳng đến ô mã. Ô địa chỉ máy chủ là môi trường test. |
| u06-14 (ô số đo nhảy) | p02-2 | Xem p06-8 mục 2. |
| u06-16 (thẻ "App đoán đúng 100%" sau khi sửa gram) | p01-7, p03-7, p02-10 | Dùng bộ chữ đã thống nhất ở p01-7. |
| u06-2 (Đổi bài khó thấy) | p01-9, p05-9, p04-4 | Sau p06-2 phần lớn nhu cầu "Đổi bài" của người không có tạ biến mất. |

## Hiện tượng do môi trường test (không phải lỗi sản phẩm)

- Màn Nhật ký báo thiếu Claude API key và phải gõ địa chỉ máy chủ rồi mới nhập mã (u06-13, một phần u06-14): bản debug không có `SERVER_URL`; bản thật có (`src/config.ts`, `ConnectionCard.tsx:16`), chỉ còn ô "Mã truy cập".
- AI giả: ảnh nào cũng ra "Cơm trắng + Sườn nướng" (u06-17 và chuyện "App đoán đúng 100%" lúc chị sửa gram). Nền mờ có số "2.200 kcal còn lại" là ảnh chụp màn hình dùng làm ảnh thử.
- Hộp xin quyền thông báo bằng tiếng Anh (u06-5): là của hệ điều hành, theo ngôn ngữ máy giả lập; máy người dùng Việt sẽ hiện tiếng Việt. Việc app **không giải thích trước** vẫn là thật.
- u06-3 (thiếu thông báo ở set đầu): có thể một phần do cách emulator xử lý báo thức chính xác/Doze khi tester `adb input` rất nhanh; chưa thể kết luận. Cần QE đo bằng `dumpsys alarm`/`dumpsys notification` (xem p06-4).
- Thời gian "đồng hồ 0:15 sau `bg 20`" và "đồng hồ 0:36 sau `stop` 30 giây" là **đúng thiết kế** (giờ thật, `until`), không phải lỗi.
- Tiến trình "chết" là do lệnh `stop` của adb, tương đương Android thu hồi app. Trên máy thật xác suất thấp hơn nhưng không bằng 0 (RAM ít, người dùng vuốt đóng app).
- Ảnh "camera" trên giả lập là ảnh mô phỏng; không cho biết hành vi camera thật khi Android thu hồi app (xem câu hỏi 2).

## Câu hỏi cho phòng IT

1. **p06-3 (an toàn)**: ai xác nhận con số cộng thêm cho con bú (đề xuất 330 kcal), mức giảm tối đa (300 kcal), và sàn riêng (1.800 kcal)? Có cần một người có chuyên môn dinh dưỡng duyệt trước khi phát hành không? Có chấp nhận thêm ghi chú cho nữ dưới 1.500 kcal (mục 4) hay giữ sàn 1.200 như hiện nay?
2. **p06-1**: Android thu hồi app trong lúc camera hệ thống đang mở: `launchCamera` mất kết quả (tính chất của thư viện `react-native-image-picker`). QE có thể thử trên máy thật ít RAM (bật "Không giữ hoạt động" trong Tùy chọn nhà phát triển, chụp ảnh, xem app có nhận lại ảnh không)? Nếu mất thì cần cách khác (dùng ảnh mới nhất trong thư viện?), việc này nên tách riêng.
3. **p06-1**: chấp nhận ghi một file ảnh tạm (khoảng 200-400 KB) vào thư mục tài liệu của app, xóa sau khi xong hoặc quá 24 giờ? Có coi đó là dữ liệu cá nhân cần ghi trong chính sách riêng tư không?
4. **p06-2**: ai duyệt danh sách bài thể trọng và tên/hướng dẫn tiếng Việt (đặc biệt cho người sau sinh: plank, gập bụng, nhảy; người mổ lấy thai, tách cơ thẳng bụng)? Có cần thêm câu nhắc "đã được bác sĩ cho phép tập" ở màn Lịch tập cho nhóm này (`vi.ts:202` hiện có câu an toàn chung)?
5. **p06-2**: khi người dùng chọn "Ở nhà" lần đầu, mặc định `Có tạ đơn` (giữ hành vi cũ) hay `Không dụng cụ` (hợp người mới)? Thay đổi mặc định chỉ áp dụng cho lịch mới, không đụng lịch đã lưu.
6. **p06-4**: chấp nhận thử xin quyền thông báo ở "Bắt đầu tập" lần đầu (thay vì lúc tick set đầu)? Có muốn làm thông báo "đang đếm giờ" kiểu foreground service để thấy được đồng hồ ngay ở khay thông báo (cần quyền và native mới)?
7. **p06-9**: IT quyết bậc nào cho hình/video hướng dẫn (chỉ đổi tên, mở liên kết ngoài, hay bundle ảnh động)? Ai có tài nguyên hình ảnh có bản quyền?
8. **Chung**: có đồng ý chia thứ tự làm: p06-1 (P0) trước; p06-5 và p06-4 (nhỏ, cùng khu vực `TrainScreen`/`Shell`) cùng một lượt; p06-2 và p06-3 làm sau khi IT trả lời câu 1 và 4?

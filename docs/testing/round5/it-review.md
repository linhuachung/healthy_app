# Phòng IT duyệt vòng 5 (tech lead + dev senior + QE)

Đầu vào: `users/u01..u10`, `proposals/p01..p08, p10` (p09 chưa có khi tôi viết, xem mục p09 ở phần 2). Mã nguồn tôi tự mở để kiểm các điểm quyết định (liệt kê ngay dưới). Không sửa mã, không chạy giả lập, không commit.

## 0. Đọc cái này trước

### 0.1. Quyết định mới của chủ dự án đè lên mọi thứ

Nguyên văn: "điểm chết người là bắt user nhập api key claude, bạn phải làm sẵn". Hệ quả, đã được phiên chính xác nhận:

- Người dùng KHÔNG nhập Claude API key, mã truy cập hay địa chỉ máy chủ. AI chạy sẵn ngay khi cài. Key nằm ở máy chủ trung gian của chủ dự án, không nhúng vào app. App tự đăng ký ẩn danh lần đầu để lấy mã thiết bị, người dùng không thấy.
- Đây là mục **Q00, P0 số 1**, do **phiên chính** thiết kế và làm riêng. Phạm vi của phiên chính, KHÔNG xếp vào gói của dev khác: `server/**`, `src/infra/ai/**`, `src/config.ts`, `src/features/settings/ConnectionCard.tsx`, `src/features/settings/useConnection.ts`, `src/app/Notices.tsx`, `src/app/useConnectionStatus.ts`, phần `hasKey/onNoKey` trong `src/app/Shell.tsx` và `src/features/capture/useCaptureJob.ts`, các khóa chữ về kết nối (`app.noKey`, `app.enterKey`, `settings.key*`, `settings.server*`, `settings.code*`, `errors.no_key/bad_key/bad_code/bad_server/server_key_invalid/upstream_unreachable`), `e2e/flows/*/setup.yaml`, `e2e/mock-server.mjs`, `e2e/run-flows.sh`.
- Mọi đề xuất viết lại chữ "Nhập key", đưa thẻ Kết nối lên đầu, nhắc nhập mã, nút "Lưu" có phản hồi cho key/mã/địa chỉ, ép định dạng `sk-ant-`, route kiểm mã: **thay bằng Q00**, ghi rõ trong bảng.
- Máy chủ sẽ tự dựng prompt thay vì nhận prompt tùy ý từ app. Hệ quả cho các đề xuất đụng prompt/schema AI (p01-4 phần prompt, p05-2, p07-5): **không có gói nào sửa `prompts.ts`**; chúng chuyển sang phiên chính (mục D16). Lưới chặn nhãn (Q01) nằm ở app, không phụ thuộc prompt, nhưng cần một trường nhỏ `liquid` mà phiên chính phải đưa vào schema nhãn (xem Q01).
- Hai lời nhắc cho phiên chính (không thuộc phạm vi các dev khác, nhưng IT phải nói): (1) key nằm trên máy chủ của chủ dự án nghĩa là ai bóc APK/gọi API đều có thể đốt tiền Claude của chủ dự án: cần hạn mức theo mã thiết bị, trần chi tiêu tổng, và giới hạn kích thước ảnh ở máy chủ; (2) từ nay ảnh bữa ăn đi qua máy chủ của chủ dự án trước khi tới Anthropic, nên nhu cầu có chữ về quyền riêng tư (u09-2) không còn là "để sau tùy ý" mà là điều kiện trước khi phát cho người ngoài (mục D14 và phần 4).

### 0.2. Những gì tôi tự mở mã xác nhận (nên tin)

- `src/config.ts`: `SERVER_URL = ''`. `Notices.tsx` nói "Claude API key" kể cả khi bản dựng dùng mã truy cập (đúng lỗi chữ p01/p02/p03 nêu, nhưng nay thuộc Q00).
- Chuỗi nhãn: `parseLabel` chỉ ép `rating` về good|ok|limit, không đối chiếu số; `analyzeProduct` ghi đè `per100` bằng số Open Food Facts nhưng giữ `rating/summary/reasons/flags` của Claude; `LabelResultView.tsx` in câu kết luận của app ("Dùng thường xuyên được.") trước `summary` của AI; `product.ts` ghép `[product_name, brands]` nên ra "Nutella, Ferrero,Nutella"; `Product.allergens` được đọc rồi bị bỏ, người dùng không bao giờ thấy. Không có chỗ nào chặn "Tốt" cho nhãn nhiều đường: **p01-4, p02-3, p10-1, p07-8 đều đúng**.
- `settings.ts`: `DEFAULT_SETTINGS` = lean, 2200 kcal, 130 g, lang vi. `parseSettings` trải `defaults` rồi liệt kê từng trường (trường lạ bị bỏ). `backup.ts` `parseBackup` dựng lại `settings` và `training` từ danh sách trường cố định (cardio chỉ `{at, minutes}`, theme/lang cứng 'dark'/'vi'): thêm trường mà chỉ sửa một nơi là mất dữ liệu khi khôi phục. Vì vậy **nhóm "Làm ngay" cố ý không thêm trường dữ liệu nào**, không đụng parseSettings/parseBackup/golden.
- `targets.ts`: `perKg` 2/1,8/1,6; sàn 1.500 nam, 1.200 nữ; cut trừ `min(500, 20%)`, lean -200, bulk +300; `retargetFromWeight` gọi `suggestTargets`. `GoalCard.tsx`: giới tính mặc định `male`, vận động mặc định 1,55, nút "Tính mục tiêu" xám khi chưa đủ mà không nói thiếu gì (đúng u09-1).
- `Shell.tsx`: xóa bữa có toast hoàn tác (`restoreMeal`): **u02-6 "xóa là mất" không đúng**. `WeekCard.tsx` + `log.ts` có `undoCardio`: **u09-8 không đúng**.
- Training: `WorkoutScreen.tsx` nút "Xong buổi" xám khi chưa tick set nào, còn lại bấm là lưu ngay (không xác nhận); nút bỏ buổi thì có xác nhận hai bước. `TrainScreen.tsx` `inWorkout` khởi tạo bằng `Boolean(training.active)` nên mở lại app giữa buổi thì tab Lịch tập vào thẳng buổi tập (banner Q09 chỉ cần dẫn người dùng tới đó).
- `workoutDevice.ts`: `scheduleRest` gọi `notifee.requestPermission()` **mỗi lần** bắt đầu nghỉ; sau khi hộp thoại đóng không kiểm lại `until`; mọi lỗi bị `catch {}` nuốt. Khớp u04-14, u05-12, u06-3/4, u09-4.
- `useCaptureJob.ts`: job chỉ nằm trong `useState`; không lưu đĩa.
- Flow: `barcode-typed.yaml` tra Open Food Facts thật (mã 5449000000996) và AI giả chấm "Tốt": đúng ca kiểm cho Q01. Chỉ `set-entry.yaml` và `title-keeps-a.yaml` bấm "Xong buổi". Không flow nào khớp chữ "App đoán đúng"/"Mục tiêu 96%". `Lean body` xuất hiện trong `training/setup.yaml`, `training/plan-editor.yaml`, `shell/settings-profile.yaml`.

### 0.3. Những gì tôi chưa tự kiểm (đừng coi là đã xác minh)

Hành vi bàn phím Android (`useKeyboardScroll`, p02-2), quyền camera mã vạch (p02-9), bóng Diary cũ sau màn bữa (p05-8), việc `notifee` từ chối timestamp đã qua (nhớ không chắc), chuyện Android thu hồi app khi camera mở (p06-1), `suggest.ts` FOODS, `exercises.ts/plan.ts`, `AndroidManifest.xml`, `health.android.ts`, chiều cao thật của bảng thêm vào nhật ký (p01-8, p05-4). Mục nào dính các điểm này đều ghi "cần máy thật".

### 0.4. Nguyên tắc chấm

"Làm ngay" chỉ gồm: lỗi thật, thông tin sai có hại, mất dữ liệu, hoặc việc nhiều người gặp mà sửa rẻ và kiểm được trên máy này. Mọi thứ cần chuyên gia (số y khoa, dữ liệu món chay, dị ứng), quyền mới, native, hoặc cần máy thật để kiểm thì để sau. Không có ai là bác sĩ hay chuyên gia dinh dưỡng trong nhóm: **không thêm con số y khoa nào**; chỉ cho người dùng nhập số bác sĩ đã dặn, và chỉ dùng mốc nhãn từ nguồn công khai, ghi nguồn trong mã.

---

## 1. Quyết định

Tổng (đã tính cả vòng phản biện, mục 6): **Làm ngay 18, Để sau 15, Không làm 11** (44 mục đã gộp trùng). ID D05 bỏ trống vì đã tách thành Q17 và X11.

### 1.1. Làm ngay

| ID | Mục | Lý do (1-2 câu) | p / u | Gói |
|---|---|---|---|---|
| Q00 | **AI chạy sẵn, người dùng không nhập key/mã/địa chỉ; lỗi kết nối nói rõ và có nút Thử lại** | Quyết định của chủ dự án, P0 số 1. Thay thế cả cụm "kết nối" (chữ "Nhập key", thẻ Kết nối lên đầu, "Đã lưu", ép `sk-ant-`, route kiểm mã). | p01-1, p01-3, p02-5, p03-1, p03-2, p03-4, p10-8 (phần kết nối); u01-1/2/4/5, u02-3, u03-1/2/3, u04, u06-13, u07-10, u10-10 | Phiên chính |
| Q01 | **Lưới chặn xếp hạng nhãn: số liệu thật chặn "Tốt" của AI** | Hiện không có cơ chế nào; nước ngọt, Nutella có thể ra "Tốt" và app còn in "Dùng thường xuyên được". Sai có hại, ai quét nhãn cũng gặp. Chỉ hạ, không bao giờ nâng; đồ ăn và đồ uống tách riêng; mốc từ nguồn công khai. Khi `liquid` vắng: lưới phụ hẹp, chỉ trần `ok` (mục 6). | p01-4, p02-3, p10-1, p07-8, p05-2 (phần nhận xét); u01-11, u02-8, u05-11, u07-6, u10-1/2 | P-LABEL |
| Q02 | **Tên sản phẩm mã vạch không lặp** ("Nutella (Ferrero)") | Lỗi dữ liệu thật ở `product.ts`, tên đi vào cả nhật ký. Sửa nhỏ, test được. | p05-3; u05-4 | P-LABEL |
| Q03 | **Nhãn: hiện chất gây dị ứng theo Open Food Facts, không bao giờ kết luận "an toàn" khi thiếu dữ liệu; lời nhắc bệnh nền** | Dữ liệu dị ứng đã tải về nhưng bị bỏ; người ăn chay/dị ứng/bệnh nền đang bị bỏ mặc. Chỉ hiện dữ liệu có nguồn, không thêm tính năng chế độ ăn. Sau phản biện: khối dị ứng nằm ngay dưới tên sản phẩm, trước thang xếp hạng; hiện thêm thành phần gốc của OFF (thu gọn 4 dòng). | p07-1 (phần an toàn), p07-2, p07-3, p07-8, p10-6, p01-4 | P-LABEL |
| Q04 | **Bảng "bạn ăn bao nhiêu" không đè mất Thành phần/Lưu ý** | Bảng là anh em của ScrollView, `paddingBottom` 24 nhỏ hơn bảng (đọc mã khớp 4 báo cáo). Mất đúng phần người có dị ứng cần đọc. | p01-8, p02-9 (phần bố cục), p05-4, p07-6; u01-12, u02-9, u05-3, u07-4 | P-LABEL |
| Q05 | **Nhật ký báo "chưa đặt mục tiêu" khi còn dùng số mẫu 2.200/130** | Người mới thấy "còn 2.200 kcal" như thể đã tính cho mình. Dùng điều kiện "chưa có hồ sơ và số còn mặc định", **không thêm cờ/trường lưu**. Sau phản biện: bấm "Đặt mục tiêu" mở thẳng form (GoalCard lên trên Giao diện khi chưa thiết lập) và ô cân nặng điền sẵn từ số đo mới nhất. | p01-2, p02-2/4 (bản nhẹ), p03-3, p10-8; u01-3, u02-1, u03-14, u06-14, u08-8, u09-9 | F (đã xong) + phiên chính (`SettingsScreen.tsx`, `Shell.tsx`) |
| Q06 | **Form mục tiêu: bắt chọn giới tính và mức vận động, nói rõ đang thiếu gì, mô tả từng mục tiêu, nhắc có thai/cho con bú hỏi bác sĩ** | Giới tính mặc định Nam làm lệch 166 kcal/ngày cho người quên bấm Nữ; nút xám im lặng (u09-1); người dùng không biết "Lean body" trừ bao nhiêu. Chỉ chữ và điều kiện nút, không đổi công thức. Sau phản biện thêm: một dòng giải thích ngay sau "Tính mục tiêu" (mục tiêu đã dùng, mức duy trì, trừ/cộng, g/kg x kg), câu có thai/cho con bú ngay dưới ô kcal khi chọn Nữ, câu nói mức vận động tính cả tuần. | p01-2, p02-4, p03-3, p03-7 (không đổi nhãn), p04-8, p06-3 (phần chữ), p08-6, p10-7; u02-2, u04-4, u06-14, u08-8, u09-1, u01 (1.900 kcal) | F (chữ, đã xong) + P-SETTINGS |
| Q07 | **Thẻ độ chính xác nói đúng điều nó đo: "tên món", ẩn tới khi đủ 5 món, bỏ "Mục tiêu 96%"** | Số này chỉ so tên món, không đo calo; "96%" là hằng số tự đặt. Gây hiểu nhầm là app đo đúng calo. | p01-7, p02-10, p03-7, p05-6, p10-10; u01-7, u02-7, u03-8, u06-16, u08-10, u10-12 | F (chữ) + P-DIARY |
| Q08 | **"Xong buổi" hỏi lại khi mới xong dưới 50% số set** | Bấm nhầm là lưu buổi, đổi "buổi tiếp theo" và lịch sử. Dùng cùng kiểu xác nhận hai bước đã có ở nút bỏ buổi. | p01-5, p04-5 (phần xác nhận), p06-12; u01-10, u04-8, u06-7 | P-TRAIN |
| Q09 | **Nhật ký có dải "Bạn đang tập dở một buổi" dẫn về Lịch tập** | Tắt/chuyển app giữa buổi thì người dùng không biết buổi còn đó. Chỉ đọc `training.active`, không đổi dữ liệu. | p06-5; u06-12 | F |
| Q10 | **Thông báo hết giờ nghỉ: xin quyền một lần lúc bắt đầu buổi, không xin lại mỗi lần nghỉ, không nuốt thông báo đầu** | Mã hiện xin quyền ở lần nghỉ đầu rồi không kiểm lại thời điểm, nên thông báo đầu có thể mất; hộp thoại hiện lại mỗi lần (5 người gặp). Cần xác nhận trên máy thật. | p01-6, p04-10, p06-4; u01-9, u04-14, u05-12, u06-3/4/5, u08-9, u09-4 | P-TRAIN (+ F cho cổng `prepare`) |
| Q11 | **Sửa chữ sai thật: "1 photos", nhắc iCloud trên Android, "tick/block", nhắc sao lưu** | Lỗi chữ thật, rẻ, không đụng dữ liệu. Chỉ các dòng trong bảng "Danh sách chữ tiếng Anh nên sửa" của p05, trừ dòng kết nối (Q00) và dòng accuracy (Q07). Thêm: nhãn thẻ Ngôn ngữ thành "Ngôn ngữ / Language" (p05-7, chỉ đổi nhãn, không đổi vị trí). | p05-6, p05-7 (phần nhãn), p01-3 (phần "Đã lưu" bỏ); u05-1, u05-6/8/15 | F (đã xong) + P-SETTINGS (BackupCard, AppearanceCard) |
| Q12 | **Chữ báo "chưa cho phép đọc bước chân" nói đúng việc cần làm** | Màn hiện lỗi từ chối chứ không phải 0 bước; chữ cũ chung chung. Chỉ đổi chữ, không native. Chữ chốt sau khi QE xác nhận tên mục trên một máy Android thật. | p03-5 (phần chữ); u03-6 | i18n phiên chính + P-SETTINGS (flow) |
| Q13 | **Ghi cardio với số phút bất kỳ** (chip "Số phút khác", 1-600) | Người chạy/đạp xe/bơi không ghi được 55 phút; `addCardio` đã nhận số bất kỳ, không đổi định dạng lưu. | p08-1 (phần nhập phút); u08-1 | P-TRAIN |
| Q14 | **Bước chân: câu trạng thái rỗng khi 7 ngày đều 0** | Sau khi cấp quyền màn chỉ vẽ số 0 lớn và 7 thanh trống, không nói vì sao. Chỉ đổi giao diện. | p08-4 (phần rỗng); u08-4 | P-DIARY |
| Q15 | **Bài tập: tăng tạ theo từng set; lời khuyên đúng loại bài** | `advise` lấy `top` rồi cộng bước cho MỌI set (62,5/62,5/60 thành 65/65/65); Plank/Hít đất đang nhận câu "chọn mức tạ". Là lỗi logic và lỗi chữ, không phải tính năng. | p04-3 (phần lỗi), p06-6 (phần chữ); u04-13, u06-9/10 | P-TRAIN |
| Q16 | **Thêm nhãn vào nhật ký: hiện cả carb và đường của phần định ăn** | Chỉ hiển thị (`portionOf` đã có), không trường lưu; là con số người cần kiểm soát đường nhìn trước khi bấm Thêm. | p10-2; u10-6 | P-LABEL |
| Q17 | **Nút bấm tay "Tính calo từ macro" trong khối tự nhập** | p04 đã rút bản tự suy ra, nên không đảo chủ ý `manual-kcal-kept`; nút chỉ điền ô Calo khi người dùng bấm (4p + 4c + 9f). | p04-1 (bản nút); u04 | P-DIARY |

### 1.2. Để sau

| ID | Mục | Lý do | p / u |
|---|---|---|---|
| D01 | Giữ lại ảnh vừa chụp khi app bị hệ thống tắt | Mất ảnh chưa lưu, không phải mất dữ liệu đã lưu; cần khóa lưu mới, file ảnh, chính sách riêng tư; chưa chứng minh được là xảy ra thường. QE thử "Không giữ hoạt động" trước. Bác phương án "bữa rỗng". | p06-1, u06-8 |
| D02 | Ngôn ngữ mặc định theo máy; thẻ Ngôn ngữ lên đầu Cài đặt | Hợp lý nhưng phá mọi flow Maestro nếu không seed `lang`; người dùng hiện tại nói tiếng Việt. Làm khi phát cho người ngoài Việt Nam. | p05-1, p05-7, u05-1 |
| D03 | Chế độ ăn (chay/thuần chay), dị ứng trong Cài đặt, gửi cho Claude, danh sách món chay, cờ `animal/unsure` | Cần dữ liệu món và bộ nhóm dị ứng do người có chuyên môn duyệt (không có), đụng schema AI (phiên chính) và định dạng lưu. Q03 là bản an toàn tối thiểu. | p07-2, p07-4, p07-5, p07-9 |
| D04 | Mục tiêu carb/fat do người dùng tự gõ, carb mỗi bữa, cảnh báo carb, lọc gợi ý theo carb, cộng đường cả ngày | Hữu ích cho Mai/Tuấn, nhưng thêm trường lưu (cả hai parser + golden), cần thiết kế thống nhất p04-2 và p10-3 (xem phần 2). Không tự điền số. | p04-2, p10-3, p10-4, p10-5; u04, u10 |
| D06 | Ghi nhanh, bữa gần đây, ghi lại bữa hôm qua | Là tính năng, không phải lỗi; đáng làm sau khi nền ổn. | p02-1, p02-8, p04-9; u02-4, u04-6/15 |
| D07 | Hướng dẫn cấp quyền Health Connect/HealthKit, đồng bộ nền, đọc buổi tập | Native, quyền mới, khai báo Play; không kiểm được trên máy này (không Mac, iOS chưa build). Phần chỉ là chữ/giao diện đã tách ra Q12 và Q14. | p03-5, p08-4, p08-5; u03-6, u08-3/4 |
| D08 | Hiển thị calo tiêu hao ước tính (MET, 0,95 kcal/kg/km) | Con số y khoa/thể dục không có người duyệt. | p08-2 |
| D09 | Cardio có loại/quãng đường | Đổi định dạng lưu (cardio hiện bị lọc cứng `{at, minutes}` ở `backup.ts`); làm cùng một lần sửa parser sau. Nhập số phút tự do đã tách ra Q13 (không đổi định dạng). | p08-1 |
| D10 | Tính năng tập: chỉnh kế hoạch, tập nhà không dụng cụ, plank bấm giờ, đi bộ, đồng hồ giữ tư thế, bước tạ 1 kg cho tạ đơn, nút to, tắt bàn phím khi ẩn app, báo rõ khi đổi bài | Mỗi mục M trở lên, nhiều mục cần danh sách bài do người có chuyên môn duyệt. Lỗi tăng tạ theo từng set và chữ lời khuyên theo loại bài đã tách ra Q15. | p03-8, p04-3, p04-4, p05-9, p06-2, p06-6, p06-7, p06-8 |
| D11 | Chế độ đơn giản | Thêm trường lưu, thêm một chế độ để bảo trì; chưa có bằng chứng nhiều người cần. | p03-6, u03 |
| D12 | kg/lb, gợi ý khẩu phần từ OFF, xuất CSV, khẩu phần "chén", gợi ý "số cũ" ở DishEditor, chữ "Vừa bắt đầu" thay "0 phút" | Giá trị thấp so với công sức hiện tại; "0 phút" là làm tròn xuống đúng chứ không phải lỗi. | p05-10, p05-5, p04-7, p10-9, p07-7, p01-9, p08-9 |
| D13 | Việc cần máy thật: bàn phím che form/cuộn, quyền camera của mã vạch, nền đặc màn bữa, thanh nghỉ với cỡ chữ lớn, TabBar/splash | Chưa tái hiện được trên máy này; sửa mà không kiểm là đoán. Chủ dự án hoặc QE cầm máy thật. | p02-2, p02-9 (§3), p05-8, p04-6, p03-9 |
| D14 | Chữ quyền riêng tư (ảnh đi đâu, máy chủ giữ gì) và nút "Xóa toàn bộ dữ liệu" | Cần chủ dự án chốt nội dung (xem phần 4). **Chặn việc phát app cho người ngoài**, không phải chặn vòng này. | u09-2 |
| D15 | Các điểm u09 chưa kiểm: số hiển thị sau lưu ("1.000,5"), báo lỗi từng ô số đo, giới hạn kg/rep, Back ở DishEditor bỏ dữ liệu, phản hồi nút Thử lại | Chờ p09 đưa file:dòng. | u09-3/5/6/7/10 |
| D16 | Prompt tiếng Anh không còn ví dụ tiếng Việt, schema nhãn có `liquid`/`animal` | Máy chủ dùng chung `prompts.ts` (qua `tasks.ts`) nên sửa vẫn có nghĩa (p05 đúng, tôi nói "vô nghĩa" là sai). Phiên chính tự làm p05-2 và `liquid`; không dev nào sửa `prompts.ts`. `animal/unsure` để sau. | p05-2, p07-5, p01-4 (phần prompt) |

### 1.3. Không làm

| ID | Mục | Lý do | p / u |
|---|---|---|---|
| X01 | Số calo/protein mới cho người cho con bú, sàn 1.800 riêng, giảm tối đa 300, protein theo tuổi, đổi `perKg` | Không có chuyên gia duyệt. Người dùng vẫn gõ được số bác sĩ dặn (đã có `manualTargetsPatch`). Q06 chỉ thêm câu "hỏi bác sĩ". | p06-3, p04-8 (số), p10-5; u06-14 |
| X02 | Cộng calo vận động vào mục tiêu ăn (credit) | Khuyến khích ăn bù, số MET chưa ai duyệt, phá ý nghĩa `kcalTarget`. | p08-3 |
| X03 | Chặn cứng khóa không bắt đầu bằng `sk-ant-`, route kiểm mã ở máy chủ | Hết ý nghĩa vì người dùng không nhập khóa (Q00). | p01-3 |
| X04 | Màn Modal thiết lập mục tiêu đầy đủ và cờ `Settings.onboarded` | Quá to cho vòng này, đổi định dạng lưu; Q05 + Q06 giải quyết 90% mà không thêm trường. | p02-4 |
| X05 | Đổi mặc định `inPhoto`/`missedByApp` để số "đoán đúng" đẹp hơn | Đổi nghĩa của số đã lưu; Q07 sửa chữ thay vì chỉnh số. | p02-7 |
| X06 | Đếm tuần/`nextDay` chỉ cho buổi đạt từ 50% set | Đổi cách đếm của người dùng cũ. Chỉ làm phần xác nhận (Q08). | p04-5 |
| X07 | Liên kết video hướng dẫn tập bên ngoài | Phụ thuộc nội dung ngoài không kiểm soát được. | p06-9 |
| X08 | Đổi "chụp là lưu" thành "xem rồi lưu" | Phá nhiều flow và thói quen; chưa có bằng chứng. | p07-9 (§3) |
| X09 | Bỏ chấm AI hoàn toàn; ngưỡng đổi theo mục tiêu; mốc 5/10/15 g tự đặt; mốc 8/10 g của p02-3 | Giữ AI, chỉ hạ bằng mốc công khai (Q01). Ngưỡng theo mục tiêu biến lưới chặn thành gu chấm. | p01-4 (phương án "bỏ chấm AI"), p02-3, p10-1 |
| X10 | Hai báo cáo không phải lỗi: "xóa là mất" và "không hoàn tác cardio"; xoay ngang màn hình | Đã có hoàn tác bữa/cardio (xem 0.2); app khóa dọc có chủ ý. Không việc gì để làm. | u02-6, u09-8, u09 (xoay) |
| X11 | Tự suy ra calo từ macro mỗi lần sửa số (không cần bấm) | p04 đã rút; sẽ đoán thay AI và đảo chủ ý `manual-kcal-kept`. Chỉ có nút bấm tay (Q17). | p04-1 (bản tự động) |

---

## 2. Phản biện gửi từng kỹ sư

Các câu hỏi bên dưới là **bắt buộc trả lời** trong vòng phản biện, ngắn, có file:dòng khi nói về mã.

### p01 (Minh)

**Đồng ý:** vấn đề p01-4 là đúng và quan trọng nhất của nhóm nhãn; p01-2 (thiết lập lần đầu), p01-5 (xác nhận Xong buổi), p01-7 (thẻ chính xác), p01-8 (bảng đè nội dung), p01-6 (thông báo) đều có thật.

**Bác:**
1. p01-4: mốc bạn dùng là bảng đèn giao thông cho **đồ ăn** (đường > 22,5 g/100 g). Coca-Cola 10,9 g/100 ml không bao giờ chạm mốc này nên lưới của bạn không bắt đúng ca đã gây ra báo cáo. Đồ uống phải có nhánh riêng theo 100 ml. Tôi cũng không nhận phương án "bỏ chấm AI, chỉ dùng ngưỡng app": AI còn biết mục tiêu của người dùng; lưới chỉ được **hạ**.
2. p01-3 §4 (route kiểm mã) và ép định dạng `sk-ant-`: hết lý do, vì người dùng không nhập gì (Q00). Mục "Đã lưu" cho key/mã cũng vậy. Chỉ giữ ý "xóa lỗi cũ khi người dùng đã sửa xong" (`pickError`/`job.error`): chuyển phiên chính.
3. p01-5: ngưỡng 50% tôi chấp nhận (làm tròn: `done * 2 < total` thì hỏi). Nhưng nhãn nút phải là "lưu buổi ngắn" (p06 đúng), không phải "hủy".
4. p01-9 "0 phút": `HistoryCard.tsx` đã `Math.max(1, ...)`; trong buổi tập, `WorkoutScreen` làm tròn xuống nên 59 giây đầu là "0 phút", p05 đã kiểm đây là đúng chứ không phải lỗi. Nếu bạn muốn chữ "Vừa bắt đầu", nói rõ ở màn nào; tôi xếp vào D12, không phải việc gấp.

**Câu hỏi phải trả lời:** (a) ghi đủ từng mốc FSA bạn tin là đúng kèm nguồn và ngày bạn tra; tôi dùng bảng ở Q01 và sẽ so; (b) p01-7: nếu thẻ chỉ so tên món thì "Mục tiêu 96%" lấy từ đâu? Nếu không có nguồn thì bỏ như Q07; (c) phép kiểm tay `BarcodeScanner` trong `Modal` (câu 7 của bạn): bạn cần máy thật, ghi vào D13, đừng chặn Q04.

### p02 (Lan)

**Đồng ý:** p02-3 là cùng chẩn đoán với p01-4 (lưới chặn nhãn); p02-10 và p01-7 trùng ý; verification trong p02 (toast hoàn tác bữa có sẵn, activity 1,55 là mặc định) chính xác và tôi đã xác nhận bằng mã.

**Bác:**
1. p02-3: mốc 8/10 g bạn đặt không có nguồn và còn đổi theo mục tiêu. Lưới chặn là sàn an toàn, không phải gu chấm; **không phụ thuộc mục tiêu**. Dùng mốc công khai như Q01.
2. p02-4 (Modal L) quá to, và p02-4 cho phép thêm `Settings.onboarded`. Không. Banner "chưa đặt mục tiêu" (Q05) + sửa form (Q06) đủ, không thêm trường.
3. p02-7 (đổi mặc định `inPhoto`) đổi nghĩa của con số đã lưu. Không làm (X05).
4. p02-1/p02-8 là tính năng, để sau (D06). p02-2 (bàn phím) cần máy thật: đừng đổi `useKeyboardScroll` dùng chung khi chưa tái hiện (câu 8 của bạn đúng: nó dùng ở nhiều màn).
5. p02-5 (chữ kết nối) hết hiệu lực (Q00).

**Câu hỏi phải trả lời:** (a) p02-9 §3 "cổng quyền camera mã vạch": bạn nói chưa kiểm; có log hay ảnh nào chứng minh nút "Tra" bị che hoặc màn đen? Nếu không thì không có gói nào chạm `BarcodeScanner.tsx` vòng này; (b) bạn có đồng ý bỏ `onboarded` không?

### p03 (Hùng)

**Đồng ý:** p03-3 đúng gốc: mặc định 2.200/130 hiện ra như thể tính cho người dùng; câu hỏi 4 của bạn là câu đúng. Tôi chọn "coi là chưa thiết lập" và không thêm cờ (Q05). p03-9 bạn tự nói chỉ làm nếu đo được, đồng ý (D13).

**Bác:**
1. p03-1/p03-2 (hướng dẫn nhập mã, thông báo chặn) hết hiệu lực (Q00).
2. p03-6 (chế độ đơn giản) và p03-8 (kế hoạch đi bộ): tự bạn nói "nếu không có người duyệt thì chỉ phần A". Không có người duyệt, để sau (D10, D11).
3. p03-7: đổi nhãn "Lean body" chạm 3 flow và ảnh cửa hàng; đây là quyết định về giọng sản phẩm, chuyển chủ dự án (phần 4). Tôi thay bằng mô tả một dòng dưới chip mục tiêu (Q06), không đổi nhãn.
4. p03-5 (Health Connect): bạn chưa kiểm `AndroidManifest.xml`. Đừng viết hướng dẫn 3 bước cho màn hình bạn chưa biết có tồn tại (D07).

**Câu hỏi phải trả lời:** (a) hướng dẫn mở quyền Health trên Android 14+ khác Android 13 thế nào, bạn thử trên bản nào? (b) u03-6 "không thấy bước chân": đã loại trừ lý do máy giả lập không có dữ liệu chưa?

### p04 (Tuấn)

**Đồng ý:** p04-10 đúng chỗ (thông báo); p04-8 chỉ phần chữ giải thích mục tiêu (nay là Q06); p04-5 phần hỏi lại (Q08).

**Bác:**
1. p04-1 (kcal suy từ macro): repo đã có flow `meal/manual-kcal-kept.yaml` nghĩa là kcal gõ tay được giữ là chủ ý. Bạn phải nói rõ đang đảo chủ ý đó, và vì sao phương án "chênh lệch" không làm kcal AI giả đúng khi đổi tay. [Sau phản biện: p04 rút bản tự suy ra, chỉ còn nút bấm tay, Q17; bản tự động X11.]
2. p04-2 (carb/fat) tự điền theo `macroSplit` và `retargetFromWeight` xóa/ghi lại: đụng p10-3. Tôi chọn của p10 (D04): số gợi ý chỉ làm `placeholder`, không điền sẵn, đổi cân không xóa số người dùng đã gõ.
3. p04-5: `nextDay` chỉ tính buổi từ 50% là đổi số "x/6 buổi" cũ của người dùng (X06). Chỉ hỏi lại ở Q08.
4. p04-3 (bước tạ, lời khuyên): chưa đủ bằng chứng; để sau (D10) [sau phản biện: lỗi `advise` cộng bước cho mọi set là có thật, đã đọc `progress.ts`, thành Q15]. p04-4, p04-6, p04-7, p04-9: để sau.
5. Câu hỏi 2 (protein 2,0 hay 2,2): không đổi (X01), không ai duyệt được.

**Câu hỏi phải trả lời:** (a) u04-9 "mất số gõ ở Cài đặt khi đổi tab": bạn nói mã bảo là còn; kiểm tay chưa? Nếu không tái hiện được thì rút; (b) p04-10: bạn muốn thông báo có tên bài tiếp theo; `scheduleRest` chỉ nhận `title`; có đáng đổi `WorkoutDevice` chỉ vì dòng chữ phụ không?

### p05 (Sarah)

**Đồng ý:** p05-3 (tên mã vạch) và p05-4 (bảng đè) đúng, P1; danh sách chữ English ở cuối file chính xác và tôi dùng nguyên (Q11). Phần phân loại "do mock" của bạn là đúng.

**Bác:**
1. p05-1 (ngôn ngữ theo máy): đúng hướng nhưng phá mọi flow nếu máy ảo để tiếng Anh. Để sau (D02), làm khi phát ra ngoài; khi làm: seed `lang: 'vi'` trong từng `setup.yaml` (trả lời câu 2), không đổi locale máy ảo.
2. p05-2 (prompt English): máy chủ sẽ dựng prompt, nên sửa `prompts.ts` ở app thành vô nghĩa (D16). Yêu cầu của bạn vẫn đúng và được chuyển cho phiên chính.
3. p05-5 (khẩu phần từ OFF), p05-9, p05-10: để sau (D12, D10). p05-8 (nền đặc): bạn tự nói chưa biết nguyên nhân; chưa tái hiện thì không đoán (D13).

**Câu hỏi phải trả lời:** (a) sau Q04, bảng gram có còn cao hơn 1/3 màn hình không? Đo chiều cao thực bằng `adb` (câu 5 của bạn) và gửi số; (b) danh sách chữ cuối file còn dòng nào đụng khóa kết nối (`app.noKey`)? Tôi cắt dòng đó; xác nhận không còn dòng khác.

### p06 (Thảo)

**Đồng ý:** p06-5 (dải buổi tập dở) và p06-4 (thông báo) có giá trị; p06-12 (xác nhận ngắn) đúng.

**Bác:**
1. p06-3: **không làm** con số 330/300/1.800 (X01). Không có người duyệt. Người cho con bú tự gõ số bác sĩ dặn; Q06 thêm câu "đang mang thai/cho con bú thì hỏi bác sĩ". Không thêm "ghi chú tự động cho nữ dưới 1.500 kcal" vì đó vẫn là một con số y khoa tự đặt.
2. p06-1 (P0): đây là mất **ảnh chưa lưu**, không phải dữ liệu đã lưu. Tôi hạ xuống D01 cho tới khi chứng minh bằng "Không giữ hoạt động" rằng Android thật sự làm mất ảnh. Phương án "bữa rỗng" bác: tạo dữ liệu rác.
3. p06-2 (tập nhà không dụng cụ cho người sau sinh): danh sách bài thể trọng và cảnh báo mổ lấy thai/tách cơ thẳng bụng cần người có chuyên môn. Để sau (D10).
4. p06-9 (link video ngoài): không làm (X07).

**Câu hỏi phải trả lời:** (a) p06-4 "thông báo đầu tiên không tới": bạn có tái hiện được trên máy thật, hay suy từ mã? Trong mã tôi thấy hộp thoại quyền chạy ngay lúc nghỉ đầu và không kiểm lại `until`; xác nhận bằng log; (b) bạn có đồng ý xin quyền ở "Bắt đầu buổi" thay vì ở lần nghỉ đầu (câu 6 của bạn)? Tôi đã chọn vậy trong Q10.

### p07 (An)

**Đồng ý:** nguy cơ có thật: người ăn chay/dị ứng nhìn kết quả "Tốt" sẽ tin; p07-6 (bảng che) và p07-8 (thiếu số thì không kết luận) đúng.

**Bác:**
1. p07-1/p07-2 gọi là P0 và đề xuất bộ cờ chế độ ăn/dị ứng đầy đủ. Không thể làm đàng hoàng khi không có người duyệt nhóm dị ứng và dữ liệu món (câu hỏi 5 và 6 của bạn tự nói). Bản an toàn tối thiểu (Q03): hiện `allergens_tags` của Open Food Facts nguyên trạng với nguồn, và nói rõ khi OFF không ghi gì ("hãy đọc nhãn gốc"). Tuyệt đối không có chữ "an toàn cho người ăn chay/không dị ứng".
2. p07-5 (cờ `animal/unsure` trong schema AI): thuộc máy chủ dựng prompt (D16).
3. p07-4 (thêm món chay vào gợi ý): để sau, cần người duyệt số dinh dưỡng.
4. p07-9 §3 (đổi "chụp là lưu"): không làm (X08).

**Trả lời câu hỏi của bạn:** xem phần 3, nhóm "Chế độ ăn, dị ứng".

**Câu hỏi phải trả lời:** (a) `ingredients_analysis_tags` của OFF thường thiếu hoặc `unknown` với sản phẩm Việt: bạn đã thử bao nhiêu mã thật? Nếu dưới 5 thì chưa đủ để làm nguồn chính; (b) nếu OFF không có `allergens_tags` thì UI nên nói gì, đưa văn bản đề xuất.

### p08 (Khoa)

**Đồng ý:** p08-6 (chữ "ăn bằng mức tiêu hao") đã được hấp thụ vào mô tả mục tiêu của Q06; nguyên tắc "gom một lần sửa parser" của bạn đúng.

**Bác:** p08-3 (cộng calo vận động) không làm (X02); p08-2 (số calo tiêu hao) để sau vì bảng MET cần người duyệt (D08); p08-1, p08-4, p08-5 để sau (D09, D07). Thứ tự bạn đề nghị hợp lý khi các mục đó được chọn.

**Câu hỏi phải trả lời:** (a) p08-9 "0 phút": giống p01-9 (D12); nếu đó là chỗ khác `WorkoutScreen`/`HistoryCard`, chỉ ra file:dòng; (b) khi làm D09, `backup.ts:92` phải đổi từ `{at, minutes}` sang trường mới: bạn có sẵn test hai chiều backup cũ/mới không?

### p09

**Chưa có `proposals/p09-*.md` lúc tôi viết** (kiểm lần cuối ngay trước khi lưu file). Khi p09 có, p09 phải gộp vào bảng này và trả lời các điểm dưới. Nhận định tạm cho u09 (Dũng, fuzz đầu vào):
- u09-1 (nút xám không nói lý do): đúng và đã được Q06 xử lý cho form mục tiêu; p09 chỉ ra các nút xám khác (trình soạn món, số đo) cần cùng cách.
- u09-2 (quyền riêng tư, xóa dữ liệu): đúng, để sau nhưng chặn phát ra ngoài (D14).
- u09-4 (hộp thoại quyền hiện lại): gộp Q10. u09-9: gộp Q05. u09-8: **không phải lỗi** (đã có "Bỏ lần vừa ghi").
- u09-3/5/6/7/10: chưa kiểm được; p09 phải đưa file:dòng (D15).

### p10 (Mai)

**Đồng ý:** p10-1 là chẩn đoán chuẩn nhất của lưới chặn nhãn (nêu đúng việc mốc đồ ăn không bắt nước ngọt); p10-6 (nhắc bệnh nền) và p10-7 (giải thích mục tiêu) đã được dùng; nguyên tắc "không có cờ 'tôi bị tiểu đường', người dùng tự nhập số bác sĩ dặn" là đúng.

**Bác:**
1. p10-1: mốc 5/10/15 g không có nguồn bạn trích. Mốc 5 g và 8 g/100 ml là của mức thuế đồ uống có đường ở Anh (công khai); tôi dùng 2 mốc đó và ghi nguồn (Q01). 10 g và 15 g bỏ.
2. p10-3: tôi chọn bản của bạn thay cho p04-2 (số gợi ý chỉ là placeholder; đổi cân không xóa), nhưng để sau (D04); vì thêm trường lưu, thiết kế đúng một lần cho cả hai parser.
3. p10-5 (lọc gợi ý theo carb): số carb 25 món trong `suggest.ts` là ước lượng viết tay; không dùng làm cơ sở lọc cho người cần kiểm soát carb khi chưa ai duyệt. Không làm lúc này.
4. p10-2 (đường theo phần khi thêm nhãn): nhỏ nhưng thuộc cụm đường/carb, gộp D04 (không thêm trường `sugar` vào `Dish` lúc này).

**Câu hỏi phải trả lời:** (a) bạn có sẵn con số đường/100 ml của 5 đồ uống phổ biến ở Việt Nam để chạy test Q01 không? (b) cảnh báo carb dùng màu vàng (`c.warn`) như bạn đề nghị, khi làm D04.

---

## 3. Trả lời câu hỏi cho phòng IT (gộp theo chủ đề)

### 3.1. Định dạng lưu, parser, ADR

- Nguyên tắc giữ nguyên: **chỉ thêm trường tùy chọn**. Không cần ADR mới cho trường tùy chọn (ADR-0004 đã cho phép); thêm một dòng vào `docs/PERSISTENCE.md`. (p03-3, p04-1, p08-2, p02-4, p01-6)
- **Vòng này không thêm trường nào** (Q01 tới Q11 đều không cần). Khi D03/D04/D09/D11 được chọn, làm **một gói duy nhất** sửa đồng thời `parseSettings.ts` và `backup.ts` (cả khối `settings` lẫn khối `training`, nhớ `backup.ts:92` đang lọc cardio `{at, minutes}`), cập nhật `test/fixtures/backup.golden.json`, và thêm test hai chiều: bản sao lưu cũ vẫn đọc được, bản mới đọc lại đủ trường. Đồng ý với p08 câu 2 và p04 câu 1: đây là điều kiện bắt buộc.
- `Settings.onboarded` (p02 câu 4): **không**, dùng điều kiện "chưa có hồ sơ và số còn mặc định" (Q05). `lastSyncAt/lastWrite` của Health (p08 câu 4): đồng ý khóa phụ riêng, ngoài sao lưu, khi làm D07.
- Cặp `Settings.simple?`/`Training.style?` (p03 câu 3), `carbsTarget?/fatTarget?/Training.tweaks?` (p04 câu 1): để sau, tuân quy tắc trên.

### 3.2. Lưới chặn nhãn: ngưỡng, nguồn, ai duyệt (p01 câu 2, p02 câu 1, p10 câu 2, p07 câu 4)

- Không dùng ngưỡng theo mục tiêu. Chọn: nguồn công khai, cố định, ghi trong mã và `docs/FEATURES.md` (có ngày tra), chỉ **hạ** hạng, đồ ăn và đồ uống tách riêng. Chi tiết ở Q01. **Tôi dựa vào trí nhớ cho các con số FSA và mức thuế đồ uống Anh; người làm Q01 phải tra lại trang gov.uk/FSA trước khi merge và ghi ngày tra trong chú thích.** Nếu số khác tôi viết thì theo nguồn.
- Minh bạch: app luôn nói đã hạ và vì chỉ số nào, kèm một câu nguồn (p02 hỏi "có báo chi tiết không": có). Không dùng `nutriscore_grade` của OFF làm tín hiệu thứ hai ở vòng này (dữ liệu cộng đồng, thiếu ở sản phẩm Việt).
- Người duyệt: không có chuyên gia. Vì vậy lưới chỉ dùng mốc của cơ quan công khai, không tự sáng tạo mốc, và chữ trên giao diện nói "mốc tham khảo, không phải khuyến cáo y tế". Chủ dự án chấp nhận việc này (phần 4).
- Dị ứng và chế độ ăn (p07 câu 1, 2, 3, 5, 6, 7): app có hiện dữ liệu dị ứng của OFF với nguồn và lời "hãy đọc nhãn gốc" (Q03); không có cờ "an toàn cho người ăn chay", không gửi `diet/allergens` cho Claude vòng này (câu 2: là quyết định riêng tư của chủ dự án, xem phần 4); cờ có cấu trúc trong schema (câu 3) thuộc máy chủ dựng prompt (D16); `ingredients_analysis_tags` làm thông tin phụ khi làm D03, không phải nguồn chính (câu 4); danh sách nhóm dị ứng (câu 6) để D03; "chụp là lưu" giữ nguyên (câu 7). Thứ tự p07-6 đi cùng p05-4 (câu 8): đã gộp Q04.
- Bệnh nền (p10 câu 1): được nêu "bệnh nền (như tiểu đường, bệnh thận, huyết áp)" làm ví dụ trong lời nhắc. Không có tính năng khóa theo bệnh. Chính sách store là quyết định của chủ dự án (phần 4).

### 3.3. Mặc định mục tiêu và nhãn (p01 câu 1, p03 câu 4, câu 5, p10 câu 5, p04 câu 2)

- Mặc định `lean`/2.200/130 giữ nguyên trong dữ liệu; người dùng mới thấy dải "chưa đặt mục tiêu" (Q05), không phải màn Modal. Giữ mặc định vì đổi nó đụng `DEFAULT_SETTINGS`, parser và golden.
- Nhãn "Lean body": giữ; quyết định giọng sản phẩm thuộc chủ dự án (phần 4). Q06 thêm mô tả một dòng thay vì đổi nhãn.
- Protein `perKg`: không đổi (X01), kể cả 2,2 g/kg (p04) hay trần 1,6 (p10).

### 3.4. Nhãn, bàn phím, camera (p02 câu 3, 7, 8; p01 câu 7; p05 câu 5, 6)

- Không có gói nào đổi `useKeyboardScroll` hoặc thêm thư viện bàn phím vòng này; ghi D13. Khi làm: thử Android 11, 13, 15 trên máy thật và chạy lại `shell/settings-keyboard.yaml`, `meal/add-dish-keyboard.yaml`.
- Q04 chỉ đo chiều cao bảng bằng `onLayout` để thêm đệm cho `ScrollView`, không đổi cấu trúc. Nếu sau khi sửa vẫn bị che trên máy thật thì mở lại, và `Shell.tsx` giữ mount các tab nguyên (câu 6 của p05: không cho đổi).
- Cổng quyền camera mã vạch và log tạm `useCameraPermission` (p02 câu 7): chưa có bằng chứng; ghi log trong bản debug được, nhưng chưa phải việc vòng này (D13).

### 3.5. Thông báo, quyền, store (p01 câu 4, p06 câu 6, p04 câu 8b)

- Xin quyền thông báo ở "Bắt đầu buổi" lần đầu: **đồng ý** (Q10). Dịch vụ foreground "đang đếm giờ" (native, quyền mới): không.
- Apple yêu cầu giải thích trước quyền: chưa thể kiểm (không Mac, iOS chưa build). Câu mô tả `train.notifyHint` hiện ở nút Bắt đầu, đủ cho cả hai nền tảng. Nâng P1 khi chuẩn bị iOS.
- QE cần máy thật: Android 13+ "Allow" hai lần, Don't allow rồi vào buổi tập (p04 câu 8b). Việc này ở phần 4.

### 3.6. Sức khỏe (Health Connect/HealthKit) (p03 câu 1, 2; p08 câu 3, 4, 6)

- Không làm vòng này (D07). Khi làm: xác nhận `AndroidManifest.xml` có activity giải thích quyền trước (p03 câu 1, tôi chưa kiểm); iOS dùng `Linking.openSettings()` (p03 câu 2: chấp nhận); quyền đọc buổi tập, Play declaration, HealthKit với Apple ID miễn phí: quyết định chủ dự án (phần 4).
- `features/diary` nhận `training` qua `Shell` và `domain/training/*` là domain thuần nên import được (p08 câu 6: ổn, kiểm bằng `architecture.test.mjs` khi làm).

### 3.7. Tập luyện (p04 câu 4, 5; p06 câu 4, 5; p03 câu 6; p01 câu 5)

- Ngưỡng 50%: chấp nhận, `done * 2 < total`.
- `nextDay` chỉ tính từ 50%: không (X06). Bước tạ 1 kg cho tạ đơn vai/tay (p04 câu 5): hợp lý nhưng để D10, kèm test `exercises`.
- Danh sách bài thể trọng, cảnh báo sau sinh/mổ lấy thai (p06 câu 4, p03 câu 6): không có người duyệt, để sau; mặc định "Ở nhà" giữ có tạ đơn (p06 câu 5).

### 3.8. Phạm vi sản phẩm, xuất file (p04 câu 6, 7; p05 câu 7, 8; p03 câu 7)

- Nhóm "pro" (carb/fat, CSV, sửa lịch): không đi ngược định hướng nếu ẩn sau nút phụ (p04 đúng), nhưng chưa vòng này.
- kg/lb (p05 câu 7): hoãn. `serving_quantity` (p05 câu 8): thêm một trường vào URL OFF là nhẹ, chấp nhận khi làm D12. Thêm `categories_tags` và `quantity` ngay vòng này cho Q01.
- Splash (p03 câu 7): chưa có số đo khởi động; bỏ.

### 3.9. Câu hỏi của p10 và p02 còn lại

- `carbsTarget` chung p04/p10 (p10 câu 3): placeholder, không điền sẵn, đổi cân không xóa: **đồng ý** (D04). Màu cảnh báo carb: vàng, đồng ý (p10 câu 4).
- Trường `sugar` trong `Dish` (p10 câu 6): không. Nội dung `FOODS` (p10 câu 7): chưa ai duyệt, không dùng để lọc.
- Mock server (p10 câu 8): chính phiên chính sở hữu `e2e/mock-server.mjs`; thêm mã đồ uống đường cao sau khi schema nhãn có `liquid`. Trước mắt Q01 kiểm bằng `barcode-typed.yaml` (OFF thật + Coca).
- Chỉ số "App đoán đúng" (p02 câu 5): giữ hiển thị nhưng đổi chữ (Q07), không chuyển vào Cài đặt. Trường độ lệch khẩu phần (p01 câu 6): không, chạm định dạng lưu.
- Bữa không ảnh (p02 câu 6): đã được hỗ trợ ở `DiaryList.tsx`; loại bữa sáng/trưa/tối để sau.

---

## 4. Việc cần chủ dự án quyết

1. **Q00, các chi tiết chạy thật**: hạn mức mỗi thiết bị và trần chi tiêu Claude tổng (ai cũng gọi được máy chủ, bạn trả tiền); có giữ một chế độ "dùng key riêng/địa chỉ riêng" chỉ trong bản debug để bạn và Maestro vẫn thử được không (khuyến nghị: có, chỉ khi `__DEV__`, người dùng bản thường không bao giờ thấy).
2. **Quyền riêng tư trước khi phát cho người ngoài (D14)**: ảnh bữa ăn đi qua máy chủ của bạn rồi tới Anthropic; máy chủ có lưu ảnh/nhật ký không? Bạn viết (hoặc duyệt) 3-4 dòng chữ và quyết có làm nút "Xóa toàn bộ dữ liệu" không. Tới khi chốt, không phát bản nào ra ngoài nhóm quen.
3. **Nội dung sức khỏe không có người duyệt**: xác nhận (a) vòng này không thêm số y khoa nào (mục X01), (b) app dùng mốc nhãn của cơ quan Anh (FSA, mức thuế đồ uống) chỉ như "mốc tham khảo", chấp nhận việc app có thể nghiêm hơn AI, (c) việc app hiện dữ liệu dị ứng của Open Food Facts (có thể sai/thiếu) kèm lời "đọc nhãn gốc". Nếu bạn quen một chuyên gia dinh dưỡng, D03, D04, D08, p06-2 mới mở được.
4. **Nhãn "Lean body"** (p03-7, p01-2): đổi (ví dụ "Săn chắc" hoặc "Giảm nhẹ, giữ cơ") hay giữ? Đổi chạm 3 flow Maestro và ảnh/nội dung cũ. IT khuyến nghị giữ nhãn, dựa vào mô tả một dòng (Q06).
5. **Người cầm máy thật**: Android thật (nên 2 đời: Android 13 và 14/15), kiểm Q10 (quyền thông báo hai lần "Allow", "Don't allow", khóa máy rồi chờ hết giờ nghỉ), Q04 (bảng gram không che Thành phần), bàn phím che form (D13), quyền camera (D13), và "Không giữ hoạt động" cho D01. IT không làm được trên máy này.
6. **Phát cho người nước ngoài?** Nếu có, D02 (ngôn ngữ theo máy) lên Làm ngay.
7. **Health Connect/HealthKit**: có làm không, và ai khai báo Play Health apps declaration + mô tả HealthKit (D07).
8. **Commit và đẩy mã**: `docs/NEXT_SESSION.md` ghi đang chờ bạn duyệt. Hai thư mục chưa theo dõi `android/app/src/main/res/drawable-mdpi/` và `android/app/src/main/res/raw/` không thuộc vòng này (p03 đã dặn hỏi bạn trước): không dev nào được chạm.
9. **Quy định cho store** (iOS/Google Play về ứng dụng sức khỏe, nhắc tên "tiểu đường"): p10 câu 1 hỏi; IT không trả lời được thay bạn.

---

## 5. Gói việc cho "Làm ngay"

### 5.0. Quy ước chung

- Môi trường: các dev chạy **song song trong cùng một thư mục làm việc**. Hai gói không được sửa cùng một file. File chia sẻ (`vi.ts`, `en.ts`, `ports.ts`, `Shell.tsx`) thuộc gói F, hoặc phiên chính ở phần được ghi rõ.
- Chỉ dùng thao tác Edit (thay một đoạn) trên file thuộc về mình; không ghi đè cả file bằng Write nếu file đó có người khác cùng đụng (`vi.ts`, `en.ts`, `Shell.tsx`, `ports.ts`).
- Mỗi gói xong phải chạy: `npm run typecheck` và `npm test` (cả hai chạy được trên máy Windows này). `npm run check:bundle` chạy một lần ở gói Z. Flow Maestro chỉ **viết**, không chạy trên máy này; phiên chính chạy trên giả lập.
- Rule kiến trúc: tuân `test/architecture.test.mjs` (features không import features; chỉ `app/createServices.ts` import `infra`; `domain` và `i18n/*.ts` không import thư viện; đuôi `.ts` trong domain/i18n/infra/testing).
- **Không thêm trường dữ liệu nào** trong các gói này. Nếu dev thấy cần thêm, dừng và hỏi IT.
- Thứ tự: **F đã được phiên chính làm xong trong `src`** (tên khóa thật xem `src/i18n/vi.ts`, khác bản viết ở 5.2). Phiên chính **thêm các khóa chữ của mục 6.2 vào i18n trước**; sau đó P-LABEL, P-SETTINGS, P-DIARY, P-TRAIN chạy song song (typecheck hiện đỏ đúng 3 chỗ chờ P-DIARY, P-SETTINGS, P-TRAIN). **Z cuối cùng.** Phiên chính chạy song song, tuân bảng ranh giới ở 5.1.
- **Sau F, bốn gói P-* không sửa `vi.ts`, `en.ts`, `Shell.tsx`, `ports.ts`.** Cần khóa chữ mới thì báo IT thêm vào mục 6.2.

### 5.1. Ranh giới với phiên chính (Q00)

| File | Ai sửa | Ghi chú |
|---|---|---|
| `src/i18n/vi.ts`, `src/i18n/en.ts` | F và phiên chính | Phiên chính chỉ đụng nhóm khóa kết nối đã liệt kê ở 0.1. F chỉ thêm/đổi các khóa ghi ở gói F và **không** đụng nhóm kết nối. Cả hai dùng Edit, không Write. |
| `src/app/Shell.tsx`, `src/features/settings/SettingsScreen.tsx` | Phiên chính (F đã xong) | Thêm sau phản biện: `SettingsScreen` xếp `GoalCard` lên trên `AppearanceCard` khi `needsGoalSetup(settings)` (r02); `Shell` truyền cân nặng mới nhất (`latest(body,'weightKg')`) xuống `SettingsScreen` thành prop `weightHint?: number` cho `GoalCard` (r03). P-SETTINGS coi `weightHint` là prop tùy chọn. |
| `src/services/ports.ts` | F và phiên chính | F chỉ thêm `prepare?` vào `WorkoutDevice`. Phiên chính sửa phần `Credentials`/`Ai` nếu cần. |
| `src/app/Notices.tsx` | Phiên chính | Dải mới của F nằm ở file **mới** `src/app/DiaryNotices.tsx`, không sửa `Notices.tsx`. |
| `e2e/flows/*/setup.yaml`, `e2e/mock-server.mjs` | Phiên chính | Flow mới của các gói gọi `runFlow: setup.yaml`, không giả định nội dung bên trong. |
| `src/infra/ai/**`, `src/features/capture/**` | Phiên chính | Không gói nào đụng. |

### 5.2. Gói F: Nền (ĐÃ XONG bởi phiên chính; giữ làm tham chiếu)

Bản thật khác bản dưới: khóa dải là `app.goalNotice/goalAction/workoutNotice/workoutAction`; `WorkoutDevice.prepare()` là **bắt buộc**; `today_.accuracyGoal` và `backup.help` đã bỏ hẳn (P-DIARY và P-SETTINGS phải bỏ chỗ dùng); `settings.goalHelp.*` là hàm nhận số kcal (`maintain: () =>`); chữ sao lưu không còn nhắc "khóa bảo mật". Mọi chỗ bên dưới nói "F thêm khóa" nghĩa là đã có sẵn trong `vi.ts`/`en.ts`.

**Mục:** Q05, Q09 (phần dải), Q06/Q07/Q11 (phần chữ), cổng `prepare` cho Q10.

**Được sửa:**
- `src/i18n/vi.ts`, `src/i18n/en.ts` (chỉ **thêm khóa** hoặc **đổi chữ** của khóa sẵn có; **không xóa, không đổi tên khóa**; khóa chết như `today_.accuracyGoal` giữ lại tới gói Z)
- `src/app/DiaryNotices.tsx` (mới)
- `src/app/Shell.tsx` (xem 5.1)
- `src/services/ports.ts` (chỉ thêm `prepare?(): Promise<void>` vào `WorkoutDevice`)
- `src/domain/settings/needsSetup.ts` (mới)
- `test/needsSetup.test.mjs` (mới)
- `e2e/flows/shell/goal-banner.yaml` (mới)

**Hành vi chính xác:**

1. `needsGoalSetup(settings: Settings): boolean` trong `domain/settings/needsSetup.ts`: `true` khi `!settings.profile` **và** `settings.kcalTarget === DEFAULT_SETTINGS.kcalTarget` **và** `settings.proteinTarget === DEFAULT_SETTINGS.proteinTarget`. Không đọc `goal` (người đổi chip mục tiêu mà chưa điền số vẫn là "chưa thiết lập"). Giới hạn đã biết: người cố tình gõ đúng 2.200/130 mà không có hồ sơ vẫn thấy dải; chấp nhận, ghi vào KNOWN_ISSUES (gói Z).
2. `DiaryNotices` (component, ở `src/app/`): props `{ settings, hasActiveWorkout, onGoal, onWorkout }`. Dựng lần lượt: dải buổi tập dở (nếu `hasActiveWorkout`), dải chưa đặt mục tiêu (nếu `needsGoalSetup`). Mỗi dải là `Notice` + `Button` giống kiểu trong `Notices.tsx`.
3. `Shell.tsx`: truyền `top={<>{notices}<DiaryNotices .../></>}` hoặc bọc tương đương; `hasActiveWorkout = Boolean(training.active)`; `onGoal` và `onWorkout` gọi `nav.go('settings')` và `nav.go('train')`. Không đổi thứ tự hay hành vi khác.
4. `ports.ts`: `prepare?(): Promise<void>` là **tùy chọn** để `workoutDevice.ts` hiện tại vẫn qua typecheck khi P-TRAIN chưa làm.

**Chữ cần thêm/đổi (khóa: vi | en):**

| Khóa | vi | en |
|---|---|---|
| `app.goalSetupNotice(kcal, protein)` (mới) | `Bạn chưa đặt mục tiêu, nên ${kcal} kcal và ${protein} g protein chỉ là số mẫu.` | `You haven't set your goal yet, so ${kcal} kcal and ${protein} g protein are just sample numbers.` |
| `app.goalSetupAction` (mới) | `Đặt mục tiêu` | `Set my goal` |
| `app.resumeWorkoutNotice` (mới) | `Bạn đang tập dở một buổi.` | `You have a workout in progress.` |
| `app.resumeWorkoutAction` (mới) | `Tiếp tục buổi tập` | `Continue workout` |
| `label.disclaimer` (đổi) | `AI chấm theo mục tiêu của bạn rồi đối chiếu với số liệu bên dưới; không phải điểm Nutri-Score chính thức. Có bệnh nền (như tiểu đường, bệnh thận, huyết áp), dị ứng, đang mang thai hoặc cho con bú thì hỏi bác sĩ, đừng dựa vào xếp hạng này.` | `The AI rates this for your goal, then the app checks it against the numbers below. It is not an official Nutri-Score. If you have a medical condition (such as diabetes, kidney disease or high blood pressure), an allergy, or are pregnant or breastfeeding, ask your doctor and do not rely on this rating.` |
| `label.guard.capped(rating)` (mới) | `App hạ xuống "${rating}" vì số liệu trên nhãn:` | `The app lowered this to "${rating}" because of the label numbers:` |
| `label.guard.high(metric, value, unit, limit)` (mới) | `${metric} ${value} ${unit}, cao hơn mức ${limit} ${unit}` | `${metric} ${value} ${unit}, above the ${limit} ${unit} "high" level` |
| `label.guard.drinkSugarHigh(value, limit)` (mới) | `Đường ${value} g/100 ml; từ ${limit} g/100 ml là nhiều đối với đồ uống` | `Sugar ${value} g/100 ml; ${limit} g/100 ml or more is a lot for a drink` |
| `label.guard.drinkSugarMid(value, limit)` (mới) | `Đường ${value} g/100 ml; từ ${limit} g/100 ml đã là có đường đáng kể` | `Sugar ${value} g/100 ml; ${limit} g/100 ml or more is already noticeable sugar` |
| `label.guard.missing(good)` (mới) | `Nhãn thiếu số đường, fat bão hòa và natri nên app không xác nhận mức "${good}".` | `The label is missing sugar, saturated fat and sodium, so the app can't confirm "${good}".` |
| `label.guard.summary.limit` (mới) | `Nhiều chỉ số trên nhãn ở mức cao. Nên dùng ít.` | `Several numbers on the label are high. Keep it small.` |
| `label.guard.summary.ok` (mới) | `Có chỉ số trên nhãn ở mức cao. Dùng vừa phải.` | `A number on the label is high. Keep it moderate.` |
| `label.guard.summary.missing` (mới) | `Nhãn thiếu số liệu nên chưa kết luận được là tốt.` | `The label lacks data, so it can't be called good.` |
| `label.guard.source` (mới) | `Mốc tham khảo: bảng đèn giao thông của Cơ quan Tiêu chuẩn Thực phẩm Anh (FSA) và mức thuế đồ uống có đường của Anh. Không phải khuyến cáo y tế.` | `Reference levels: the UK Food Standards Agency traffic-light table and the UK sugary-drinks levy bands. Not medical advice.` |
| `label.allergens` (mới) | `Chất gây dị ứng theo Open Food Facts:` | `Allergens listed by Open Food Facts:` |
| `label.allergensEmpty` (mới) | `Open Food Facts không ghi chất gây dị ứng cho sản phẩm này. Hãy đọc nhãn gốc.` | `Open Food Facts lists no allergens for this product. Read the original label.` |
| `label.allergenNames` (mới, `Record<string,string>`) | milk `sữa`, eggs `trứng`, gluten `gluten`, peanuts `đậu phộng`, soybeans `đậu nành`, nuts `hạt cây`, fish `cá`, crustaceans `giáp xác`, sesame-seeds `mè`; tag lạ hiện nguyên | cùng khóa, giá trị tiếng Anh gốc (`milk`, `eggs`, ...) |
| `label.skipped(sent, skipped)` (đổi, chỉ en) | giữ nguyên | `Only ${plural(sent,'photo')} could be sent; ${skipped} not read.` (dùng `plural` đã có ở `en.ts`) |
| `settings.goalHelp.cut(max)` (mới) | `Ăn thiếu so với mức tiêu hao: tối đa ${max} kcal mỗi ngày (hoặc 20%, lấy số nhỏ hơn).` | `Eat below your burn: at most ${max} kcal a day (or 20%, whichever is smaller).` |
| `settings.goalHelp.lean(n)` | `Ăn thiếu khoảng ${n} kcal mỗi ngày, protein cao để giữ cơ.` | `Eat about ${n} kcal below your burn, with high protein to keep muscle.` |
| `settings.goalHelp.bulk(n)` | `Ăn dư khoảng ${n} kcal mỗi ngày để lên cơ.` | `Eat about ${n} kcal above your burn to build muscle.` |
| `settings.goalHelp.maintain` | `Ăn bằng mức tiêu hao.` | `Eat at your burn level.` |
| `settings.missing(names)` (mới) | `Còn thiếu: ${names}.` | `Still needed: ${names}.` |
| `settings.missingNames` (mới) | `sex: giới tính, age: tuổi, height: chiều cao, weight: cân nặng, activity: mức vận động` | `sex, age, height, weight, activity level` |
| `settings.formula` (đổi) | `Công thức Mifflin-St Jeor chỉ cho con số để bắt đầu. Theo dõi cân nặng vài tuần rồi chỉnh lại. Có bệnh nền, đang mang thai hoặc cho con bú thì hỏi bác sĩ hoặc chuyên gia dinh dưỡng, đừng chỉ theo số này.` | `The Mifflin-St Jeor formula only gives a starting number. Track your weight for a few weeks, then adjust. If you have a medical condition, or are pregnant or breastfeeding, ask a doctor or dietitian and don't rely on this number alone.` |
| `today_.accuracy(percent)` (đổi) | `Đoán đúng tên món: ${percent}%` | `Dish names right: ${percent}%` |
| `today_.accuracyDetail(correct, total)` (đổi) | `${correct}/${total} món gần đây app gọi đúng tên. Số này chỉ nói về tên món, chưa nói calo có đúng không. Bạn sửa món sai thì số mới chuẩn.` | `The app named ${correct} of your last ${total} dishes right. This is about names only, not calories. Fix every wrong name to keep it honest.` |
| `today_.accuracyEmpty` (đổi) | `Chụp xong thấy món sai thì sửa; app sẽ tính xem gọi đúng tên món được bao nhiêu phần trăm.` | `When a dish is named wrong, fix it. The app will then show how often it gets names right.` |
| `train.finishShort(done, total)` (mới) | `Mới xong ${done}/${total} set. Bấm lần nữa để lưu buổi ngắn.` | `Only ${done} of ${total} sets done. Tap again to save a short session.` |
| `train.notifyHint` (mới) | `Khi bắt đầu buổi, app sẽ xin quyền thông báo để báo hết giờ nghỉ lúc khóa máy.` | `When you start, the app asks for notification permission so it can tell you when rest is over while the phone is locked.` |
| `backup.helpIos` (mới) | `Lưu nhật ký, lịch sử tập và số đo ra một file. Nên lưu vào iCloud Drive hoặc Files. File không chứa khóa bảo mật nào.` | `Saves your diary, workout history and measurements to one file. Best saved to iCloud Drive or Files. The file contains no security keys.` |
| `backup.helpAndroid` (mới) | `Lưu nhật ký, lịch sử tập và số đo ra một file. Nên lưu vào Google Drive hoặc thư mục Tải xuống. File không chứa khóa bảo mật nào.` | `Saves your diary, workout history and measurements to one file. Best saved to Google Drive or the Downloads folder. The file contains no security keys.` |
| `dial.perTick`, `today_.perCell`, `label.unreadable` (đổi, chỉ en) | giữ | theo bảng "Danh sách chữ tiếng Anh nên sửa" của `p05-sarah.md` (`1 mark = N kcal`, `1 block = 5 g protein`, `Couldn't read the label. Move closer and hold steady.`) |

Các dòng của bảng p05 khác (kể cả `app.noKey`, các câu kết nối) **không làm**: thuộc phiên chính. Khóa `backup.help` cũ giữ nguyên (gói Z dọn).

Ghi chú nội dung chữ (vi): nói `Nên hạn chế`/`Vừa phải`/`Tốt` đã có ở `label.rating`; các chuỗi guard chỉ ghép với `t.label.rating[...]`.

**Test:** `test/needsSetup.test.mjs`: mặc định → true; có profile → false; kcal hoặc protein khác mặc định, không profile → false; chỉ đổi `goal` → vẫn true. `npm run typecheck` phải xanh (cho thấy en khớp vi).

**Flow:** `e2e/flows/shell/goal-banner.yaml`: `runFlow: setup.yaml` (để nguyên setup của phiên chính), mở Nhật ký, `assertVisible: "Đặt mục tiêu"`; vào Cài đặt, nhập hồ sơ như `shell/settings-profile.yaml`, bấm "Tính mục tiêu"; về Nhật ký, `assertNotVisible: "Đặt mục tiêu"`. Lưu ý với QE: dải mới xuất hiện ở mọi flow bắt đầu từ trạng thái sạch; chạy lại toàn bộ flow, sửa chỗ nào lệch do dải đẩy nội dung xuống.

**Phụ thuộc:** không. Làm đầu tiên.

### 5.3. Gói P-LABEL: Nhãn và mã vạch (Q01, Q02, Q03, Q04, Q16)

**Phụ thuộc:** F (khóa `label.guard.*`, `label.allergens*`, `label.disclaimer`, đã có) và các khóa mới ở 6.2 (`label.guard.looksLikeDrink`, `label.rawIngredients`, `label.showAll`, `label.showLess`, `label.plusPortion`). Phiên chính **tự làm** `liquid` tùy chọn trong `LABEL_SCHEMA` + câu dặn (P-LABEL chỉ đọc nó trong `parseLabel`); gói không chờ việc đó.

**Được sửa:**
- `src/domain/label/guard.ts` (mới), `src/domain/label/product.ts`, `src/domain/label/parse.ts`, `src/domain/label/types.ts`
- `src/infra/barcode/openFoodFacts.ts`
- `src/features/label/LabelResultView.tsx`, `LabelScreen.tsx`, `useLabelAnalysis.ts`, `AddToDiarySheet.tsx`, `README.md`
- `test/label.test.mjs`, `test/labelGuard.test.mjs` (mới)
- `e2e/flows/label/barcode-typed.yaml`, `e2e/flows/label/guard-soda.yaml` (mới, tùy chọn khi mock có)

**Hành vi chính xác:**

1. **`guardLabel`** (hàm thuần, `domain/label/guard.ts`, không dùng chuỗi giao diện): `guardLabel(per100, rating, liquid?: boolean) → { rating, capped, notes, missing }`.
   - `notes`: danh sách `{ metric: 'sugar'|'fat'|'satFat'|'sodiumMg', value, limit, basis: 'food'|'drinkFsa'|'drinkLevy' }`. `missing` = true khi chặn vì thiếu số.
   - Giá trị `-1` nghĩa là nhãn không ghi: bỏ qua chỉ số đó.
   - **Chỉ hạ**: hạng trả về không bao giờ cao hơn hạng vào. Thứ tự `limit < ok < good`.
   - Đồ ăn (`liquid !== true`), mốc "cao" tính trên 100 g: đường > 22,5 g; fat > 17,5 g; fat bão hòa > 5 g; natri > 600 mg (muối 1,5 g). Nguồn: bảng đèn giao thông trước bao bì (front-of-pack) của Anh, DHSC/FSA 2016, ngưỡng đỏ. Số chỉ thị hạng: 0 chỉ số cao → không hạ; 1 → trần `ok`; từ 2 → trần `limit`.
   - Đồ uống (`liquid === true`), tính trên 100 ml: fat > 8,75 g; fat bão hòa > 2,5 g; natri > 300 mg (muối 0,75 g): đây là mốc "cao" cho đồ uống của FSA (một nửa mốc đồ ăn). **Đường**: lấy mức thuế đồ uống có đường của Anh làm mốc: từ 8 g/100 ml → trần `limit` ngay (đường "nhiều"); từ 5 g đến dưới 8 g → trần `ok`. Lý do không dùng 11,25 g của FSA cho đường đồ uống: nước cola khoảng 10-11 g/100 ml sẽ lọt, trong khi mục đích của lưới là bắt đúng ca đó. Một chỉ số cao khác (fat, bão hòa, natri) cùng đường ≥ 8 vẫn là `limit`; một chỉ số cao khác một mình → trần `ok`.
   - Thiếu dữ liệu: nếu `rating === 'good'` và đường, fat bão hòa **và** natri cùng là `-1` → trần `ok`, `missing: true`.
   - Nếu mọi chỉ số đều `-1` thì chỉ áp quy tắc thiếu dữ liệu.
   - **Lưới phụ khi `liquid === undefined`** (r01, r02, r10): nếu đường >= 8 g **và** kcal <= 60 **và** protein < 1 g **và** fat < 0,5 g (đều là số `>= 0`, bỏ qua khi `-1`) thì trần `ok` (không bao giờ `limit`), thêm ghi chú `t.label.guard.looksLikeDrink`. Chỉ hạ. Khi `liquid` là `true`/`false` thì không dùng lưới này.
   - **Ghi trong mã**: chú thích nguồn từng mốc (tên bảng, ngày tra) ở đầu `guard.ts`, và dòng "mốc lấy theo trí nhớ của phòng IT, người triển khai tra lại gov.uk/FSA trước khi merge và ghi ngày".
2. **`LabelResult.liquid?: boolean`** (mới, tùy chọn): `parseLabel` đọc nếu là boolean, bỏ nếu không. `Product.liquid?: boolean` (đồ uống): đọc từ OFF `categories_tags` có `en:beverages` **hoặc** `quantity` khớp `/\d\s*(ml|cl|l)\b/i`. Thêm `categories_tags` và `quantity` vào `fields` ở `openFoodFacts.ts`. `analyzeProduct` (phiên chính) không cần đổi: `useLabelAnalysis.scanned` giữ `product.liquid` trong state, không đi qua `analyzeProduct`.
3. **`LabelResultView`**: nhận thêm props `liquid?`, `allergens?`, tính `const g = guardLabel(result.per100, result.rating, liquid)`.
   - Thanh Nên hạn chế/Vừa phải/Tốt dùng `g.rating`; dòng "Dùng thường xuyên được." dùng `t.label.verdict[g.rating]`.
   - Nếu `g.capped`: thay `result.summary` bằng `t.label.guard.summary[...]` (`limit`, `ok`, hoặc `missing`), **ẩn** `result.reasons` của AI (có thể mâu thuẫn), hiện dòng `t.label.guard.capped(t.label.rating[g.rating])` rồi từng `note` (chuỗi từ `label.guard.high` hay `drinkSugar*`, số qua `t.fmt`), rồi `t.label.guard.source` (kiểu `text.caption`). Nếu `g.missing`: hiện `t.label.guard.missing(t.label.rating.good)`.
   - Không `capped`: giữ nguyên `summary` và `reasons` của AI.
   - `flags` và `ingredients` giữ nguyên.
   - **Khối dị ứng đặt ngay dưới tên sản phẩm, trước thang xếp hạng** (r07): khi có `allergens` (đường mã vạch): biểu tượng `warn`, `t.label.allergens` + danh sách tên (qua `t.label.allergenNames[tag] ?? tag`), nền `c.warn` nhạt nếu có dị ứng; mảng rỗng thì hiện `t.label.allergensEmpty`. Chỉ hiện với kết quả mã vạch. Chỉ đổi vị trí JSX.
   - Ngay dưới khối dị ứng (chỉ đường mã vạch): `t.label.rawIngredients` + `Product.ingredients` thu gọn 4 dòng (`numberOfLines`), bấm `t.label.showAll`/`showLess` để mở/gập. Giữ trong state của `useLabelAnalysis` cùng `allergens` và `liquid`, **không** thêm vào `LabelResult`, không tô đậm theo từ điển.
   - Mọi chữ khác: `t.label.disclaimer` mới (F) thay câu cũ.
4. **`product.ts`**: `productTitle(name, brands)`: tách `brands` theo `,`, trim, bỏ rỗng; bỏ thương hiệu đã nằm trong tên (so khớp không phân biệt hoa thường, đã chuẩn hóa Unicode); bỏ trùng; còn thương hiệu → `Tên (Thương hiệu đầu)`; hết → `Tên`; không tên → thương hiệu; cả hai rỗng → `''`. Giữ giới hạn 80 + 40 ký tự.
5. **Q16** (`AddToDiarySheet.tsx`): thay dòng `+X g protein` bằng `t.label.plusPortion(protein, carbs?, sugar?)`: bỏ carb nếu `per100.carbs < 0`; bỏ đường nếu `per100.sugar < 0` hoặc lớn hơn carb của phần; dùng `portionOf`; không thêm hàng nên không làm bảng cao hơn. Không có phần "carb cả ngày" (D04).
6. **Q04**: `LabelScreen` đo chiều cao `AddToDiarySheet` bằng `onLayout` và đặt `paddingBottom` của `ScrollView` = chiều cao đo + 24 (khi bảng hiện, nếu không thì 24). Không đổi cấu trúc anh em `ScrollView`/`AddToDiarySheet`. Cần xác nhận trên máy thật (D13); nếu sau sửa vẫn bị che, QE mở lại.

**Test:**
- `test/labelGuard.test.mjs` (mới), các ca tối thiểu: cola 10,6 g/100 ml `liquid:true` rating `good` → `limit`; nước ngọt 6 g/100 ml → `ok`; sữa tươi 4,8 g/100 ml `liquid:true` → không đổi; Nutella (đường 56,3, fat 30,9, bão hòa 10,6, natri 41) đồ ăn `good` → `limit`; sữa chua đường 4, fat 3, bão hòa 2 → không đổi; một chỉ số cao đồ ăn (đường 25) → `ok`; `rating` đã `limit` không đổi; không bao giờ nâng; mọi `-1` và `good` → `ok` + `missing`. Lưới phụ (`liquid` undefined): cola 10,6 g, 42 kcal, protein 0, fat 0 `good` → `ok` + `looksLikeDrink`; sữa chua đường 11 g, 90 kcal, protein 10 → không đổi; mứt/mật ong (kcal > 60) → không đổi; cùng số liệu cola nhưng `liquid:false` → không hạ; không ca nào nâng hạng.
- `test/label.test.mjs`: giữ bài cũ chạy (`'Sữa chua, ABC'` vẫn đúng ở bản mới là `'Sữa chua (ABC)'`: sửa kỳ vọng và ghi lý do); `productTitle` các ca: ("Nutella","Ferrero,Nutella") → "Nutella (Ferrero)"; ("Kinder Bueno","Kinder") → "Kinder Bueno"; ("","Ferrero") → "Ferrero"; ("Oat milk","") → "Oat milk"; `parseProduct` đọc `categories_tags`/`quantity` ra `liquid`.
- `parseLabel` đọc `liquid` boolean và bỏ giá trị khác kiểu.
- Quét khóa i18n (r07): không chuỗi nào trong nhánh `label.*` của `vi` và `en` chứa "an toàn" hay "safe" (đặt trong `labelGuard.test.mjs`, chỉ nhánh `label`).

**Flow:** `e2e/flows/label/barcode-typed.yaml`: sau bước hiện nguồn OFF, `assertVisible: "App hạ xuống.*"` và `assertNotVisible: "Dùng thường xuyên được"` (Coca 5449000000996, mock AI chấm "Tốt"; cần mạng như flow hiện tại); `label/gram-input.yaml` (hoặc flow mã vạch): `assertVisible` cho khối dị ứng **và** "Thành phần" khi bảng gram đang mở, và dòng `+X g protein, +Y g carb` sau khi gõ gram. Khi phiên chính thêm mã mock đồ uống đường cao, thêm `guard-soda.yaml` cho đường chụp ảnh.

### 5.4. Gói P-SETTINGS: Form mục tiêu, sao lưu, nhãn ngôn ngữ (Q06, Q11, Q12)

**Phụ thuộc:** F (đã có `settings.goalHelp`, `settings.missing*`, `settings.formula`, `backup.helpIos/Android`) và khóa mới ở 6.2 (`settings.explain`, `settings.explainGain`, `settings.pregnancyNote`, `settings.activityHelp`, `errors.health_denied` mới).

**Được sửa:** `src/features/settings/GoalCard.tsx`, `BackupCard.tsx`, `AppearanceCard.tsx`, `src/domain/settings/targets.ts`, `test/goalForm.test.mjs` (mới), `e2e/flows/shell/settings-profile.yaml`, `e2e/flows/shell/health-denied.yaml`. **Không** sửa `SettingsScreen.tsx`, `Shell.tsx` (phiên chính). Bỏ mọi chỗ dùng `backup.help` (khóa đã xóa; dùng `helpIos/helpAndroid`).

**Hành vi chính xác:**
1. `GoalCard`: khi chưa có `settings.profile`, **giới tính và mức vận động chưa chọn** (không còn mặc định Nam và 1,55). Khi đã có hồ sơ thì giữ giá trị đã lưu như hiện nay.
2. `targets.ts`: `profileMissing(form)` (hàm thuần) trả danh sách khóa còn thiếu theo thứ tự `sex, age, height, weight, activity` (tuổi/chiều cao/cân nặng thiếu hoặc ngoài khoảng của `isProfileComplete`). `isProfileComplete` thêm điều kiện `activity` hợp lệ (lớn hơn hoặc bằng 1,2 và nhỏ hơn hoặc bằng 2,0). Chọn mức vận động chưa có là `0`/`undefined` ở `profileFromForm`.
3. Dòng chữ dưới nút "Tính mục tiêu": khi nút xám, hiện `t.settings.missing(danh sách tên đã dịch bằng t.settings.missingNames)`; khi đủ thì ẩn.
4. Mô tả mục tiêu: dưới hàng chip mục tiêu hiện một dòng `t.settings.goalHelp[settings.goal]`. Con số lấy từ hằng số **xuất từ `targets.ts`** (`GOAL_DELTA_KCAL = { lean: 200, bulk: 300 }`, `CUT_MAX_KCAL = 500`) và `suggestTargets` đọc đúng các hằng số đó, để chữ không lệch khỏi công thức.
5. `BackupCard`: chọn `t.backup.helpIos` hoặc `helpAndroid` theo `Platform.OS`.
6. **Dòng giải thích sau "Tính mục tiêu"** (r01, r04): `suggestTargets` trả thêm `maintain` (mức duy trì đã làm tròn) và `perKg`; **`kcal`/`protein`/`notes` giữ y nguyên**. Sau khi tính, hiện `Notice` `t.settings.explain(tên mục tiêu, maintain, kcal - maintain, kcal, perKg, cân nặng, protein)`; nếu mục tiêu là `lean` hoặc `cut` thì thêm `t.settings.explainGain(t.goal.bulk)`. Dòng mất khi người dùng gõ tay kcal/protein. Không hiện khi chỉ đổi chip mà hồ sơ chưa đủ.
7. **Chữ cạnh ô kcal** (r06): khi chọn Nữ, hiện `text.sub` `t.settings.pregnancyNote` ngay dưới hai ô kcal/protein, **không** điều kiện theo số kcal. Dưới hàng chip vận động hiện `t.settings.activityHelp` (r08).
8. `GoalCard` nhận prop tùy chọn `weightHint?: number`: khi chưa có hồ sơ, ô cân nặng ban đầu = `weightHint` nếu có (r03). Không lưu gì thêm.
9. `AppearanceCard.tsx`: nhãn thẻ ngôn ngữ thành chữ cố định `Ngôn ngữ / Language` (r05); không đổi vị trí thẻ, không đổi khóa i18n. Việc đưa thẻ lên đầu vẫn là D02.
10. `health-denied.yaml:17` khớp chữ mới của `errors.health_denied`. Chữ chỉ được chốt sau khi QE xác nhận tên mục "Quyền ứng dụng/Bước chân" trên một máy Android thật; chưa xác nhận thì gói **không** đổi khóa này và để flow như cũ.

**Test:** `test/goalForm.test.mjs`: `profileMissing` các ca (rỗng, thiếu một, đủ); `isProfileComplete` từ chối `activity` 0; `suggestTargets` giữ nguyên `kcal`/`protein` cũ cho vài đầu vào cố định (ví dụ nam 28/178/80, 1,55, `cut` → 2.260 kcal, 160 g) và trả `maintain`/`perKg` khớp; hằng số khớp công thức.

**Flow:** `e2e/flows/shell/settings-profile.yaml` bổ sung bước bấm giới tính ("Nam") và mức vận động nếu chưa bấm (flow cũ dựa vào mặc định), và `assertVisible` dòng giải thích sau khi tính. Chạy lại `training/setup.yaml` và `training/plan-editor.yaml`: chúng khớp "Lean body", giữ nguyên nhãn nên không đổi.

### 5.5. Gói P-DIARY: Thẻ độ chính xác (Q07)

**Phụ thuộc:** F (`today_.accuracy*`).

**Được sửa:** `src/features/diary/AccuracyCard.tsx`. (Không sửa `learning.ts`.)

**Hành vi chính xác:** hiện thẻ có số khi `score.total >= 5`; dưới 5 hiện `t.today_.accuracyEmpty`. Bỏ chữ "Mục tiêu 96%" (`t.today_.accuracyGoal`) và vạch xanh 96% trên thanh; giữ thanh tiến độ. Chữ tiêu đề và chi tiết theo F. Không đổi cách tính `accuracy()`.

**Test:** không có test thành phần; QE kiểm bằng mắt. Không có flow cũ khớp chữ.

### 5.6. Gói P-TRAIN: Xác nhận Xong buổi và thông báo nghỉ (Q08, Q10)

**Phụ thuộc:** F (`train.finishShort`, `train.notifyHint`, `ports.WorkoutDevice.prepare?`, dải `app.resumeWorkout*` cho flow).

**Được sửa:** `src/domain/training/session.ts`, `src/features/training/TrainScreen.tsx`, `WorkoutScreen.tsx`, `PlanDaysCard.tsx` (nơi có nút bắt đầu buổi; nếu nút nằm ở file khác trong `features/training/` thì sửa file đó, nhưng không đụng gì ngoài thư mục), `useWorkoutDevice.ts`, `src/infra/feedback/workoutDevice.ts`, `test/training.test.mjs`, flows `e2e/flows/training/{set-entry,title-keeps-a,resume-discard,rest-notification}.yaml` và `finish-short.yaml` (mới).

**Hành vi chính xác:**
1. `session.ts`: `shortSession(active): { done: number; total: number } | null`, trong đó `done` = số set đã tick, `total` = tổng số set của buổi; trả `null` khi `total === 0` hoặc `done * 2 >= total`.
2. `WorkoutScreen`: bấm "Xong buổi" khi `shortSession` khác `null` và chưa xác nhận → đổi nhãn nút thành `t.train.finishShort(done, total)` (bấm lần hai lưu buổi). Mọi thay đổi số set đã tick, thêm/bớt set, hoặc rời màn → xóa trạng thái xác nhận. Không xác nhận khi đã đạt hoặc vượt 50%. Nút vẫn xám khi `done === 0` (hành vi cũ).
3. `Bắt đầu buổi`: gọi `workout.prepare?.()` (không chờ kết quả để chặn UI). Dưới nút Bắt đầu hiện `t.train.notifyHint`.
4. `workoutDevice.ts`: thêm `prepare()`: dùng `notifee.getNotificationSettings()`; nếu chưa `AUTHORIZED` và **chưa hỏi lần nào trong lần chạy app này** (biến module) thì gọi `requestPermission()` một lần. `scheduleRest` **không còn tự xin quyền**: chỉ kiểm quyền hiện có; chưa được cấp thì thôi (đồng hồ trong app vẫn chạy). Sau khi kiểm quyền (nếu có `await`), nếu `until - Date.now() < 1000` thì bỏ, không tạo thông báo quá khứ. Lỗi vẫn nuốt nhưng không im hoàn toàn trong `__DEV__` (`console.warn`).
5. Không đổi `title` hay thêm nội dung "set tiếp theo" (p04-10 phần đó để sau).

**Test:** `test/training.test.mjs`: `shortSession` các ca (0 tick, 49%, đúng 50%, 100%, buổi rỗng); không đổi bài cũ.

**Flow:** sửa `set-entry.yaml` và `title-keeps-a.yaml`: sau `tapOn: "Xong buổi"` nếu chỉ tick vài set thì thêm `tapOn: "Mới xong .*"` (hoặc tick đủ 50% rồi bấm một lần); `resume-discard.yaml`: thêm kiểm tra dải `"Bạn đang tập dở một buổi."` trên Nhật ký rồi bấm "Tiếp tục buổi tập"; `finish-short.yaml` (mới): bắt đầu buổi, tick 1 set, bấm Xong buổi, thấy "Mới xong 1/.* set.*", bấm lần hai, buổi vào lịch sử; `rest-notification.yaml`: cập nhật nếu nó phụ thuộc vào hộp thoại quyền ở lần nghỉ đầu (quyền nay xin ở Bắt đầu buổi). **Kiểm trên máy thật là bắt buộc cho Q10** (phần 4, mục 5).

### 5.7. Gói Z: Kiểm toàn bộ và tài liệu (cuối cùng)

**Phụ thuộc:** F, P-LABEL, P-SETTINGS, P-DIARY, P-TRAIN và Q00 xong.

**Được sửa:** `docs/FEATURES.md`, `docs/KNOWN_ISSUES.md`, `docs/NEXT_SESSION.md`, `docs/PERSISTENCE.md` (chỉ nếu cần), khóa chữ chết trong `vi.ts`/`en.ts` (`today_.accuracyGoal`, `backup.help` nếu không còn dùng), `README` của các feature nếu bị lệch.

**Việc:**
1. `npm run verify` (typecheck, test, check:bundle). Không có thay đổi dữ liệu nên golden backup và golden prompt **không** được đổi; nếu chúng đổi thì có gói làm sai.
2. `grep` mọi chữ đã đổi trong `e2e/flows/**` (đặc biệt "Nhập key", "App đoán đúng", "Mục tiêu 96%", "iCloud") và sửa flow còn lệch (trừ file của phiên chính).
3. Ghi vào `docs/FEATURES.md`: lưới chặn nhãn, **từng mốc, nguồn, ngày tra**, quy tắc "chỉ hạ, không nâng", đồ ăn và đồ uống tách riêng. Ghi vào `docs/KNOWN_ISSUES.md`: đường chụp ảnh chưa biết đồ uống tới khi schema có `liquid`; dải "chưa đặt mục tiêu" vẫn hiện khi người dùng cố tình gõ 2.200/130 không hồ sơ; thông báo nghỉ cần xác nhận trên máy thật; danh sách D01 tới D16.
4. Cập nhật `docs/NEXT_SESSION.md` theo danh sách Để sau.
5. Chạy toàn bộ flow Maestro trên giả lập (phiên chính cầm giả lập) và báo các flow lệch do dải mới của F.

### 5.8. Ma trận file (không trùng)

| Gói | File được sửa |
|---|---|
| F | `src/i18n/vi.ts`, `src/i18n/en.ts`, `src/app/DiaryNotices.tsx`, `src/app/Shell.tsx`*, `src/services/ports.ts`*, `src/domain/settings/needsSetup.ts`, `test/needsSetup.test.mjs`, `e2e/flows/shell/goal-banner.yaml` |
| P-LABEL | `src/domain/label/{guard,product,parse,types}.ts`, `src/infra/barcode/openFoodFacts.ts`, `src/features/label/*`, `test/label.test.mjs`, `test/labelGuard.test.mjs`, `e2e/flows/label/barcode-typed.yaml` (+ `guard-soda.yaml`) |
| P-SETTINGS | `src/features/settings/{GoalCard,BackupCard}.tsx`, `src/domain/settings/targets.ts`, `test/goalForm.test.mjs`, `e2e/flows/shell/settings-profile.yaml` |
| P-DIARY | `src/features/diary/AccuracyCard.tsx` |
| P-TRAIN | `src/domain/training/session.ts`, `src/features/training/*` (TrainScreen, WorkoutScreen, PlanDaysCard, useWorkoutDevice), `src/infra/feedback/workoutDevice.ts`, `test/training.test.mjs`, `e2e/flows/training/*` (bốn flow đã nêu + `finish-short.yaml`) |
| Z | `docs/*`, khóa chữ chết |
| Phiên chính (Q00) | `server/**`, `src/infra/ai/**`, `src/config.ts`, `src/features/settings/{ConnectionCard,useConnection}.ts*`, `src/app/{Notices,useConnectionStatus}.ts*`, `src/features/capture/**`, `e2e/mock-server.mjs`, `e2e/flows/*/setup.yaml`, `e2e/run-flows.sh`, các khóa chữ kết nối và dòng `hasKey/onNoKey` trong `Shell.tsx` |

`*` file dùng chung giữa F và phiên chính, ranh giới ở 5.1.

Thứ tự gợi ý: F → (P-LABEL, P-SETTINGS, P-DIARY, P-TRAIN song song, phiên chính song song) → Z.


## 6. Kết luận sau phản biện

Phòng IT đã ghi các quyết định vào mục 1 và mục 5 rồi dừng giữa chừng vì hết hạn mức; phiên chính viết mục này và làm 17 trong 18 mục "Làm ngay" (còn Q12). Những chỗ làm **khác** bản IT ghi, và lý do:

| Mục | Khác ở đâu | Lý do |
|---|---|---|
| Q01 | `liquid` không suy từ `quantity` (ml) | Kem, dầu ăn, nước sốt cũng bán theo ml, sẽ bị chấm theo mốc đồ uống |
| Q03 | `allergens`, `rawIngredients`, `liquid` nằm trong `LabelResult` | Không cái nào được lưu (`mealFromLabel` không chép), đỡ phải truyền ba prop |
| Q04 | Không thêm `paddingBottom`; bảng gram thu gọn khi chưa gõ số | Bảng nằm **dưới** `ScrollView`, không đè lên. Thêm đệm chỉ tạo khoảng trống; cái chiếm chỗ là chiều cao của bảng |
| Q05 | Thứ tự thẻ chốt lúc mở màn | Nếu theo `needsGoalSetup` trực tiếp thì thẻ nhảy chỗ ngay khi bấm Tính |
| Q12 | Chưa đổi chữ | IT yêu cầu xác nhận tên mục trên máy Android thật trước |

p09 nộp sau nên IT chưa duyệt. Phiên chính làm ba việc nhỏ không cần ai quyết: xóa ảnh gốc trong thư mục tạm (p09-3); báo hết ô số đo sai, đọc số nghiêm ngặt, báo "Đã lưu mục tiêu" (phần lớn p09-4). p09-1 và p09-2 (quyền riêng tư, xóa dữ liệu) chờ chủ dự án; p09-5 tới p09-8 để sau.

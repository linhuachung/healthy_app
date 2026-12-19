# u05 - Sarah (31, người Úc, không đọc được tiếng Việt)

Thiết bị: emulator-5556. Ảnh chụp nằm ở `D:/dev/ux5/shots/emulator-5556/` (tên có đuôi `u05-NN`).

## 1. Cảm nhận chung

Sarah: "Mở app lên toàn chữ Việt, nhưng chỉ chạm hai lần là sang tiếng Anh, và sau đó app đọc rất thoải mái. Chữ tiếng Anh gọn, đồng hồ kcal đẹp, ghi bữa ăn và ghi set tập đều nhanh. Cái làm mình bực là không thấy đổi kg/lb, và vài chỗ vẫn còn chữ Việt hiện giữa trang tiếng Anh."

Điểm: **7.5/10**. Có dùng tiếp: có, vì ghi bữa ăn, lịch tập và rest timer chạy tốt, tiếng Anh hầu như tự nhiên. Điểm trừ chính là app mở bằng tiếng Việt dù máy để tiếng Anh, cộng với việc không có kg/lb.

## 2. Hành trình

### Đổi ngôn ngữ (2 bước, không kẹt)
1. Mở app: toàn tiếng Việt (màn hình "Hôm nay"). Máy đang để tiếng Anh nhưng app **không tự theo máy**. Có màn splash trống tối vài giây đầu.
2. Sarah không đọc được chữ, nhìn thanh dưới cùng: 5 tab, tab cuối bên phải có icon "thanh trượt/điều chỉnh" (Cài đặt). Đoán đây là Settings theo quy ước app điện thoại. Chữ "Cài đặt" không giống tiếng Anh, nhưng icon dẫn đúng. **Bước 1: chạm tab cuối.**
3. Trong Cài đặt, mục thứ hai từ trên xuống có chữ "Ngôn ngữ" và hai nút "Tiếng Việt" / "English". Nút "English" ghi bằng tiếng Anh nên thấy ngay. **Bước 2: chạm English.** Đổi tức thì, không cần khởi động lại, và lựa chọn vẫn còn sau khi tắt mở app (đã thử).
- Tổng: 2 bước, chỗ nhờ icon: bước 1; chỗ nhờ chữ Anh: bước 2. Không kẹt vì ngôn ngữ. Chỗ khó là phải đoán icon, vì không có chỉ dẫn gì ở màn hình đầu cho người nước ngoài (ví dụ nút ngôn ngữ ngay trên màn Hôm nay hoặc tự nhận theo máy).
- Lúc còn tiếng Việt, "Nhập key" trên màn hình đầu là nút to dẫn tới chỗ nhập mã. Sarah không hiểu nhưng thấy nút nổi nên đoán là hành động chính. Sau khi chuyển sang tiếng Anh thì chỗ nhập mã nằm trong Settings, mục "Proxy server" rồi "Access code".

### Các luồng khác
- Nhập địa chỉ máy chủ, "Save address", rồi "Access code", "Save code": chạy được. Sau khi lưu, ô mã trống lại và dòng "Code saved in the secure store on this phone." xuất hiện, hơi khó biết đã lưu chưa nếu không cuộn.
- Mục tiêu Maintain, nữ, 31 tuổi, 168 cm, 62 kg, "3-5 workouts", bấm "Calculate target": ra 2100 kcal và 99 g protein, Diary đổi đúng.
- Snap, "From library", chọn ảnh: ra bữa "Meal at 8:14 PM" 580 kcal. Bấm "Cơm trắng", chọn "x 1.5", "Save": 300 g, 390 kcal, tổng 710 kcal. Chạy tốt.
- "What should I eat?": ra gợi ý toàn tiếng Anh (Boiled chicken breast, Beef pho, 1 scoop of whey, Bun cha...), có nút "I ate this".
- Workout: lịch Full body A/B/C. Chọn Gym, 3 days. "Start workout", nhập 40 kg, check set 1 (set 2 và 3 tự điền 40), tick đủ 3 set, "Swap exercise", "Finish workout": hiện "Workout saved, 3 sets", mục History có "Full body A, 18 Dec 2026, 1 min, 3 sets, 720 kg total", bấm mở ra "40 kg x 6, 6, 6".
- Scan label, "Scan barcode", cấp quyền camera, gõ số Nutella 3017620422003, "Look up": ra bảng dinh dưỡng, nhập 30 g, "Add to diary": Diary cập nhật (872 kcal).
- Offline, chọn ảnh: báo "Can't connect. Check your network." kèm "Try again", "Take another", "Discard photo". Rõ ràng.
- Weight: gõ 62.5 hiển thị "62.5 kg" (dấu chấm thập phân đúng kiểu Úc).
- Sync with Health: mở màn hình Health Connect của hệ thống ("Get started"). Bấm Back quay lại ổn.

## 3. Bảng vấn đề

| ID | Màn hình | Chuyện gì xảy ra | Sarah mong đợi | Loại | Mức độ | Cách tái hiện | Ảnh |
|---|---|---|---|---|---|---|---|
| u05-1 | Lần mở đầu | App mở bằng tiếng Việt dù máy để tiếng Anh; không có gợi ý đổi ngôn ngữ ở màn hình đầu. | Tự theo ngôn ngữ máy, hoặc có nút ngôn ngữ dễ thấy. | UX khó dùng | Khó chịu | Cài mới, `launch`. | u05-01 (splash trống), u05-02 |
| u05-2 | Settings, không có kg/lb | Toàn app chỉ dùng kg, cm, g. Không có mục đổi đơn vị (kg/lb) ở Settings hay màn Workout. Sarah dùng metric nên ổn, nhưng nhiều người nói tiếng Anh dùng lb. | Mục "Units" trong Settings. | Thiếu tính năng | Nhỏ (với Sarah) | Settings: không có mục đơn vị; Workout: cột "kg" cố định. | u05-10, u05-26 |
| u05-3 | Scan label, kết quả barcode | Bottom sheet "How much did you have?" che phần "Ingredients"; màn hình không cuộn thêm được (đã swipe, nội dung không đổi) nên không đọc được danh sách thành phần. Chỉ thấy tiêu đề "Ingredients" bị cắt. | Cuộn tới hết nội dung, hoặc sheet không che. | Giao diện xấu / lỗi | Khó chịu | Scan barcode 3017620422003, quan sát phần dưới kết quả. | u05-38, u05-39 |
| u05-4 | Scan label, kết quả | Tiêu đề sản phẩm lặp tên: "Nutella, Ferrero, Nutella" (tên, hãng, tên). | "Nutella (Ferrero)". | Tiếng Anh chưa tự nhiên | Nhỏ | Như u05-3. | u05-38 |
| u05-5 | Scan label, kết quả | Ô "How much did you have?" trống, không có giá trị gợi ý, không đơn vị chữ cạnh ô; nút "Add to diary" xám cho tới khi gõ. | Có khẩu phần gợi ý (ví dụ 15 g) hoặc nút nhanh. | UX khó dùng | Nhỏ | Như u05-3. | u05-38 |
| u05-6 | Diary | Chữ "1 tick = 27 kcal" và "1 block = 5 g": tiếng Anh không tự nhiên. Người dùng không biết "tick" là vạch trên vòng. Bản Việt là "1 vạch". | "1 mark = 27 kcal" hoặc không cần ghi. | Tiếng Anh chưa tự nhiên | Nhỏ | Diary. | u05-12 |
| u05-7 | Diary, nút gợi ý | Nút ghi "What should I eat?" (yêu cầu mô tả là "what to eat next"). Câu hỏi ổn nhưng phiên bản Việt là "Ăn gì tiếp?" (ý "next"). Bảng gợi ý ghép 2 món lạ nhau trong một dòng (Boiled chicken breast + Beef pho = 690 kcal) mà không giải thích "combo". | Tách từng gợi ý rõ hơn. | Tiếng Anh chưa tự nhiên | Nhỏ | Diary, bấm nút. | u05-20 |
| u05-8 | Diary sau khi sửa món | Thẻ ghi "100% named right / Target 96%" và "2 of your last 2 dishes needed no rename" dù Sarah vừa sửa khẩu phần; câu "Only accurate if you fix every mistake." nghe lạ. | Giải thích rõ hơn con số này tính gì. | Tiếng Anh chưa tự nhiên | Nhỏ | Sửa khẩu phần một món rồi về Diary. | u05-19 |
| u05-9 | Meal details, chi tiết món | Chữ Việt còn sót: "Cooked, about 200 g: nguyên liệu" (nhãn "nguyên liệu"). | Toàn tiếng Anh (hoặc "Ingredients: ..."). Có thể do AI giả, nhưng cụm này nằm trong câu mô tả tiếng Anh nên đáng kiểm tra. | Sót tiếng Việt | Nhỏ | Chụp bữa từ thư viện ảnh. | u05-15, u05-17 |
| u05-10 | Edit dish | Chip "Change to": "Món khác A", "Món khác B", "Sườn nướng" (tiếng Việt; từ AI giả, chỉ ghi nhận). | Tên món tiếng Anh. | Sót tiếng Việt (hiện tượng test) | Nhỏ | Bấm một món để sửa. | u05-17 |
| u05-11 | Scan label | Nhận xét AI sót tiếng Việt: "Good to have often. Nhiều protein, ít đường.", "10 g protein mỗi 100 g", "Ít đường", nhãn dị ứng "Có sữa". Ngoài ra đánh giá "Often" (tốt) mâu thuẫn với số liệu thật: 56.3 g đường, 539 kcal. | AI trả lời theo ngôn ngữ app đang chọn. Ghi nhận là nội dung AI giả, nhưng app cần cho AI biết ngôn ngữ. | Sót tiếng Việt (hiện tượng test) | Nhỏ | Scan barcode Nutella. | u05-38 |
| u05-12 | Workout, thông báo | Hộp thoại xin quyền thông báo hiện ngay khi nhấn tick set đầu tiên (không giải thích lý do trước). Sau khi cho phép, công cụ `ui` vẫn liệt kê hộp thoại cũ trong vài lần liền, dù ảnh chụp không còn hộp thoại. | Giải thích trước: "để báo hết giờ nghỉ". | UX khó dùng | Nhỏ | Workout, tick set đầu. | u05-25, u05-26 |
| u05-13 | Workout, đang tập | Thanh trên hiển thị "0 min" rồi "1 min" chậm trong khi timer nghỉ đã chạy hơn 1 phút; "0/15 sets" kiểu viết ổn nhưng "1 sets" chưa kiểm tra (không thử 1 set). | Đồng hồ buổi tập đồng bộ với thực tế. | Lỗi (nhỏ) | Nhỏ | Bắt đầu buổi tập, tick set, quan sát "0 min". | u05-26, u05-29 |
| u05-14 | Workout, "Swap exercise" | Bấm "Swap exercise" đổi ngay Barbell bench press thành Dumbbell bench press, không hỏi, không cho chọn, không có "Undo". | Hộp chọn món thay thế hoặc có Undo. | UX khó dùng | Nhỏ | Workout, mở một bài, "Swap exercise". | u05-27, u05-28 |
| u05-15 | Settings, Backup | Câu "ideally in iCloud Drive or Google Drive" nhắc iCloud trên máy Android. | Chỉ nhắc đúng dịch vụ của máy. | Tiếng Anh chưa tự nhiên | Nhỏ | Settings, cuộn xuống Backup. | u05-07 |
| u05-16 | Lưu mã / lưu địa chỉ | Sau "Save address"/"Save code", không có thông báo xác nhận rõ (ô trống lại, nút đổi thành "Remove code"). Trang tự cuộn nên khó biết đã lưu chưa. | Toast "Saved". | UX khó dùng | Nhỏ | Settings, lưu mã. | u05-05 |
| u05-17 | Settings, form mục tiêu | Khi gõ Age/Height/Weight, màn hình dịch chuyển bố cục (bàn phím) nên chạm lệch ô: tuổi bị nhập thành "3162" (do chạm nhầm). Sau khi sửa tay thì được. (Có thể do giới hạn công cụ test, nhưng bố cục nhảy khi mở bàn phím thật.) | Ô nhập không bị đẩy. | Giao diện xấu | Nhỏ | Settings, điền form liên tiếp bằng chạm. | u05-08 |
| u05-18 | Meal details (transition) | Khi mở màn bữa ăn, phía sau mờ lộ ra bản Diary cũ bằng tiếng Việt với "2.200" và "kcal còn lại" (dù app đã ở English và đã đặt 2,100). Có thể chỉ là hiệu ứng chuyển cảnh nhưng người dùng thấy dữ liệu sai/ngôn ngữ cũ. | Nền phải cập nhật theo trạng thái hiện tại. | Lỗi / Sót tiếng Việt | Khó chịu | Snap, chọn ảnh từ thư viện, nhìn ngay lúc ra kết quả. | u05-15 |

## 4. Chuỗi tiếng Việt còn sót khi đã chọn English

Màn hình app (không phải nội dung AI):
- Màn hình Settings, nút ngôn ngữ: "Tiếng Việt" (chủ ý, đúng).
- Màn hình chi tiết bữa ăn (nền mờ trong lúc chuyển cảnh): "2.200", "kcal còn lại", "1 vạch = 28 kcal", "Carb", "Fat" - bản Diary cũ bằng tiếng Việt (u05-18).
- Thẻ món: "Cooked, about 200 g: nguyên liệu" và "Grilled, about 120 g: nguyên liệu"; Edit dish: "Ingredients: nguyên liệu".

Nội dung AI giả (chỉ ghi nhận):
- Tên món: "Cơm trắng", "Sườn nướng", chip "Món khác A", "Món khác B".
- Scan label: "Nhiều protein, ít đường.", "10 g protein mỗi 100 g", "Ít đường", "Có sữa".
- Ngày giờ: "Friday, 18 Dec" và "18 Dec 2026" bằng tiếng Anh đúng; số "2,100", "62.5 kg" dùng dấu thập phân kiểu Anh (đúng). Lúc còn tiếng Việt là "18/12", "2.200" (kiểu Việt, nhất quán).

Không thấy sót tiếng Việt ở: Settings, Workout (tên bài tập, lịch tập, lời khuyên "How to train for this goal"), Weight and measurements, thông báo lỗi offline, Scan barcode, gợi ý "What should I eat?".

## 5. Điều Sarah thích
- Đổi ngôn ngữ tức thì, nhớ lựa chọn, nút "English" luôn hiển thị bằng đúng tên của nó.
- Tiếng Anh rất tự nhiên ở Workout ("pick a weight that leaves 2-3 reps in the tank", "Brace, sit back, knees track over toes"), thông báo lỗi ("Can't connect. Check your network."), cảnh báo y tế.
- Dùng đúng dấu thập phân 62.5, "2,100" kiểu Úc sau khi đổi sang English.
- Số set tự điền set 2, 3 theo set 1 nên ghi nhanh; rest timer có "+15 sec" và "Skip"; History bấm mở thấy chi tiết từng set.
- Nút "Edit numbers myself", chip "x 0.5 / x 1.5" để sửa khẩu phần rất tiện.
- Gợi ý có phở và bún chả đúng nhu cầu Sarah.

Ba mong muốn lớn nhất:
1. App tự chọn ngôn ngữ theo máy (hoặc hỏi ở lần mở đầu).
2. Đơn vị kg/lb (và có thể kcal/kJ) chọn được trong Settings.
3. Màn hình kết quả Scan label cuộn được tới hết (xem Ingredients) và AI trả lời đúng ngôn ngữ đã chọn (kể cả tên món và nhận xét).

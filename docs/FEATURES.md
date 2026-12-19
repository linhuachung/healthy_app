# Tính năng

Mô tả hành vi hiện tại, dùng làm danh sách kiểm tra khi test tay. Cột "Code" là nơi sửa.

## Khung app

| Hành vi | Code |
| --- | --- |
| 5 tab: Nhật ký, Chụp món, Quét nhãn, Lịch tập, Cài đặt. Chuyển tab không mất việc đang làm dở | `app/Shell`, `TabBar` |
| Đang phân tích: tab Chụp món hiện vòng quay; Nhật ký có nút xem tiến độ | `TabBar`, `Notices` |
| Toast 6 giây: "nhận được N món" (Xem) hoặc "đã xóa bữa" (Hoàn tác) | `app/Toast` |
| Đầu Nhật ký: nhắc còn buổi tập dở (bấm là về buổi đó); nhắc chưa đặt mục tiêu khi chưa có hồ sơ và số còn là 2.200 kcal / 130 g mặc định | `app/DiaryNotices`, `domain/settings/needsSetup.ts` |
| Không đọc được dữ liệu: màn lỗi và nút Thử lại | `app/useAppData` |
| Không lưu được: dải cảnh báo đầu màn hình (cờ riêng từng loại dữ liệu, `domain/shared/saveFailures.ts`) | `app/useAppData` |

## Chụp món (`features/capture`)

- Chụp hoặc chọn từ thư viện. Đầu màn ghi calo/protein còn lại (hoặc đã vượt).
- Đang chờ: vạch quét (tắt khi máy bật giảm chuyển động), đếm giây, quá 45 giây đổi câu nhắc, có nút Hủy.
- Lỗi: Thử lại, chụp ảnh khác, bỏ. Không thấy món: chụp lại, nhập tay, bỏ.
- Xong khi đang ở màn này: mở thẳng kết quả. Đang ở màn khác: chỉ hiện toast.
- Gửi kèm gợi ý từ các lần bạn sửa tên và tối đa 3 ảnh món cũ.
- Thu nhỏ xong thì xóa bản chép ảnh gốc trong thư mục tạm của app (`infra/camera/photoPicker.ts`). Trên Android thư viện chọn ảnh chép hai bản mà chỉ báo một, nên app xóa mọi tệp `rn_image_picker_lib_temp_*`. Kiểm: chọn ảnh xong, `adb shell run-as com.linhuachung.gymfood ls cache` không còn tệp ảnh nào.

## Nhật ký và sửa món (`features/diary`)

- Đồng hồ calo trong ngày (78 vạch, cung theo từng bữa), thanh protein.
- "Ăn gì tiếp?": gợi ý tổ hợp món theo calo và protein còn lại, gồm món hay ăn; ẩn khi còn dưới 100 kcal; bấm thêm là thành bữa mới.
- Độ đúng: tỉ lệ món app gọi đúng **tên** trong 100 món gần nhất, hiện từ 5 món trở lên. Không nói gì về calo.
- Bữa hôm nay và 14 ngày lịch trước (ngày không có bữa thì không hiện). Qua nửa đêm hoặc mở lại app thì "Hôm nay" đổi sang ngày mới.
- Màn kết quả: tổng của bữa, phần trăm mục tiêu ngày, phần đã ăn trước đó; xóa bữa (hoàn tác được).
- Món không chắc: chip "đúng" hoặc đổi sang tên gợi ý.
- Sửa món: tên, gram (±10, ×0.5 đến ×2), cách nấu, tự gõ calo/macro (giữ khi tính lại, kể cả khi mở sửa lại món đang chờ), "sai món" hoặc "không ăn" (lấy lại được), thêm món bị sót.
- Ô số có lỗi thì báo chữ đỏ ngay dưới ô và nút Lưu bị khóa thật (không đóng màn, không lưu): gram phải là số lớn hơn 0 và tối đa 5.000; Calo/Protein/Carb/Fat không âm, tối đa 20.000 / 2.000 kcal-gram. Ô trống = để app tự tính. Calo `0` mà món có protein, carb hoặc fat lớn hơn 0 bị từ chối (mâu thuẫn); món không có macro thì cho. Các ô đều hiện số theo định dạng ngôn ngữ (vi: 0,6).
- Nút "Tính calo từ macro" (4/4/9 kcal mỗi gram) điền ô Calo khi bấm; app không tự suy ra calo từ macro.
- Đổi tên hoặc cách nấu thì app hỏi lại Claude; lỗi thì món ở trạng thái chờ và có nút Tính lại.

## Quét nhãn (`features/label`)

- Tối đa 3 ảnh một sản phẩm; hoặc quét mã vạch EAN-8/13, UPC-A/E, hoặc gõ 8–14 chữ số.
- Kết quả: xếp hạng theo mục tiêu (hạn chế / vừa phải / tốt), lý do, cảnh báo, số trên 100 g, thành phần.
- Lưới chặn (xem dưới): số liệu trên nhãn có thể hạ xếp hạng của AI. Đã hạ thì ẩn lời nhận xét của AI và hiện lý do bằng số.
- Quét mã vạch: chất gây dị ứng và thành phần gốc của Open Food Facts hiện ngay dưới tên. Họ không ghi thì app nói "không ghi", không bao giờ nói "an toàn".
- Tên sản phẩm không lặp thương hiệu: "Nutella (Ferrero)".
- Gõ gram đã ăn ("1.500" là 1500 g; tối đa 5000 g, quá thì báo lỗi): xem cộng thêm bao nhiêu calo, protein, carb và đường rồi thêm vào nhật ký (tự chuyển sang tab Nhật ký).
- Chỉ cho thêm khi đọc được và có số calo.

### Lưới chặn xếp hạng (`domain/label/guard.ts`)

Chỉ hạ, không bao giờ nâng. Mốc là mốc tham khảo, **chưa có chuyên gia dinh dưỡng duyệt**. Tra ngày 19/12/2026.

| Trên 100 g hoặc 100 ml | Đồ ăn | Đồ uống |
| --- | --- | --- |
| Đường | > 22,5 g | từ 8 g: thẳng "Nên hạn chế"; từ 5 g: tối đa "Vừa phải" |
| Fat | > 17,5 g | > 8,75 g |
| Fat bão hòa | > 5 g | > 2,5 g |
| Natri | > 600 mg | > 300 mg |

- Một số vượt mốc: tối đa "Vừa phải". Từ hai số: "Nên hạn chế".
- AI chấm "Tốt" mà nhãn không ghi đường, fat bão hòa lẫn natri: hạ xuống "Vừa phải".
- Là đồ uống khi Open Food Facts xếp vào `en:beverages`, hoặc AI trả `liquid: true`. Không rõ mà số liệu giống nước ngọt (đường từ 8 g, tối đa 60 kcal, protein dưới 1 g, fat dưới 0,5 g) thì hạ xuống "Vừa phải". Cố ý không suy từ đơn vị ml: kem, dầu ăn, nước sốt cũng bán theo ml.
- Nguồn: cột đỏ trong [hướng dẫn nhãn mặt trước bao bì của Bộ Y tế Anh và FSA](https://assets.publishing.service.gov.uk/media/5a80cd03ed915d74e33fc7c5/FoP_Nutrition_labelling_UK_guidance.pdf) (bản 11/2016, bảng 2 và 3). Đường trong đồ uống dùng hai bậc của [thuế đồ uống có đường của Anh](https://www.gov.uk/guidance/check-if-your-drink-is-liable-for-the-soft-drinks-industry-levy), vì mốc 11,25 g của bảng 3 để lọt nước cola. Từ 1/1/2028 bậc thấp của thuế đổi từ 5 g thành 4,5 g.

## Lịch tập (`features/training`)

- Mục tiêu, 3–6 buổi/tuần, gym hoặc nhà. Buổi tiếp theo là buổi đứng sau buổi vừa tập.
- Trong buổi: gợi ý mức tạ theo lần trước (tăng tạ thì từng set cộng từ mức của chính nó; bài không tạ có lời khuyên riêng), gõ kg/rep (kg lan xuống các set sau), tick set, thêm/bớt set, đổi bài (nhớ lựa chọn), đồng hồ nghỉ (+15 giây, bỏ qua).
- Không tick được set khi ô kg (bài có tạ) hoặc rep trống, không đọc được (`-5`, `abc`, `0`) hay quá giới hạn (kg 1.000, rep 1.000, giây 3.600): câu báo nêu đúng lý do và giới hạn. Sửa set đã tick thành số sai thì set bỏ tick. Bản nháp buổi đang tập (lưu và đọc lại) xóa ô rác và bỏ tick set đó.
- Số kg điền sẵn theo định dạng của ngôn ngữ (vi: 42,5).
- Màn hình luôn sáng trong buổi (tối đa 3 giờ kể từ lúc bắt đầu); khóa máy thì có thông báo hết giờ nghỉ. Quyền thông báo xin một lần lúc bấm "Bắt đầu tập", không xin giữa buổi.
- Xong buổi khi chưa tới nửa số set: bấm hai lần mới lưu. Chỉ giữ set đã tick; ghi vào Health nếu đã kết nối.
- Tiến độ tuần (từ thứ Hai), cardio +10/20/30 phút hoặc số phút tự gõ (1–600) và hoàn tác, lịch sử 20 buổi, xóa buổi (bấm hai lần).

## Cân nặng và số đo (`features/body`)

- Vào từ Nhật ký. Cân nặng, eo, ngực, tay, đùi; số ngoài khoảng hợp lý (cân 25–350 kg, eo 30–250, ngực 40–250, tay 10–80, đùi 20–120 cm) thì không lưu và báo hết các ô sai cùng lúc, kèm khoảng; cùng ngày thì gộp.
- Biểu đồ 90 ngày; tốc độ mỗi tuần (cần ít nhất 3 lần cân trải trên 10 ngày).
- Lệch từ 1 kg so với hồ sơ: nút tính lại mục tiêu.
- Bước chân 7 ngày và đồng bộ cân nặng từ Apple Health / Health Connect. Android kiểm quyền đọc đã cấp thật trước khi đọc; không đọc được gì thì báo bị từ chối. Cả 7 ngày đều 0 bước thì nói lý do có thể có.
- Lịch sử 30 dòng, xóa được (bấm hai lần).

## Cài đặt và sao lưu (`features/settings`)

- Chưa đặt mục tiêu thì form mục tiêu đứng trên cùng. Thẻ ngôn ngữ luôn ghi cả hai thứ tiếng.
- Mục tiêu đang dùng, ngôn ngữ, giao diện (tối / sáng / theo máy).
- Không có phần kết nối: AI chạy sẵn. Riêng bản debug có thẻ "Máy chủ (bản thử)" ở cuối màn để đổi địa chỉ và nhập mã giả lỗi.
- Mục tiêu: tính bằng Mifflin-St Jeor (không đặt thâm hụt cho người dưới 18 tuổi hoặc BMI dưới 18,5) hoặc tự gõ. Giới tính và mức vận động không chọn sẵn; nút xám thì ghi rõ còn thiếu ô nào; tính xong thì giải thích con số. Cân nặng điền sẵn từ lần cân mới nhất. Chọn Nữ thì nhắc hỏi bác sĩ khi mang thai hoặc cho con bú.
- Model: Sonnet 5.5 hoặc Opus 5.5.
- Sao lưu ra file và khôi phục (có bước xác nhận, ghi đè toàn bộ).

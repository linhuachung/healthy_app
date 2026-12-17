# Tính năng

Mô tả hành vi hiện tại, dùng làm danh sách kiểm tra khi test tay. Cột "Code" là nơi sửa.

## Khung app

| Hành vi | Code |
| --- | --- |
| 5 tab: Nhật ký, Chụp món, Quét nhãn, Lịch tập, Cài đặt. Chuyển tab không mất việc đang làm dở | `app/Shell`, `TabBar` |
| Chưa có khóa/mã: đầu Nhật ký hiện nhắc; bấm chụp thì sang Cài đặt | `app/Notices`, `useCaptureJob` |
| Đang phân tích: tab Chụp món hiện vòng quay; Nhật ký có nút xem tiến độ | `TabBar`, `Notices` |
| Toast 6 giây: "nhận được N món" (Xem) hoặc "đã xóa bữa" (Hoàn tác) | `app/Toast` |
| Không đọc được dữ liệu: màn lỗi và nút Thử lại | `app/useAppData` |
| Không lưu được: dải cảnh báo đầu màn hình (cờ riêng từng loại dữ liệu, `domain/shared/saveFailures.ts`) | `app/useAppData` |

## Chụp món (`features/capture`)

- Chụp hoặc chọn từ thư viện. Đầu màn ghi calo/protein còn lại (hoặc đã vượt).
- Đang chờ: vạch quét (tắt khi máy bật giảm chuyển động), đếm giây, quá 45 giây đổi câu nhắc, có nút Hủy.
- Lỗi: Thử lại, chụp ảnh khác, bỏ. Không thấy món: chụp lại, nhập tay, bỏ.
- Xong khi đang ở màn này: mở thẳng kết quả. Đang ở màn khác: chỉ hiện toast.
- Gửi kèm gợi ý từ các lần bạn sửa tên và tối đa 3 ảnh món cũ.

## Nhật ký và sửa món (`features/diary`)

- Đồng hồ calo trong ngày (78 vạch, cung theo từng bữa), thanh protein.
- "Ăn gì tiếp?": gợi ý tổ hợp món theo calo và protein còn lại, gồm món hay ăn; ẩn khi còn dưới 100 kcal; bấm thêm là thành bữa mới.
- Độ đúng: tỉ lệ món app nhận đúng trong 100 món gần nhất, mốc mục tiêu 96%.
- Bữa hôm nay và 14 ngày lịch trước (ngày không có bữa thì không hiện). Qua nửa đêm hoặc mở lại app thì "Hôm nay" đổi sang ngày mới.
- Màn kết quả: tổng của bữa, phần trăm mục tiêu ngày, phần đã ăn trước đó; xóa bữa (hoàn tác được).
- Món không chắc: chip "đúng" hoặc đổi sang tên gợi ý.
- Sửa món: tên, gram (±10, ×0.5 đến ×2), cách nấu, tự gõ calo/macro (giữ khi tính lại, kể cả khi mở sửa lại món đang chờ), "sai món" hoặc "không ăn" (lấy lại được), thêm món bị sót.
- Ô số có lỗi thì báo chữ đỏ ngay dưới ô và nút Lưu bị khóa thật (không đóng màn, không lưu): gram phải là số lớn hơn 0 và tối đa 5.000; Calo/Protein/Carb/Fat không âm, tối đa 20.000 / 2.000 kcal-gram. Ô trống = để app tự tính. Calo `0` mà món có protein, carb hoặc fat lớn hơn 0 bị từ chối (mâu thuẫn); món không có macro thì cho. Các ô đều hiện số theo định dạng ngôn ngữ (vi: 0,6).
- Đổi tên hoặc cách nấu thì app hỏi lại Claude; lỗi thì món ở trạng thái chờ và có nút Tính lại.

## Quét nhãn (`features/label`)

- Tối đa 3 ảnh một sản phẩm; hoặc quét mã vạch EAN-8/13, UPC-A/E, hoặc gõ 8–14 chữ số.
- Kết quả: xếp hạng theo mục tiêu (hạn chế / được / tốt), lý do, số trên 100 g, cảnh báo, thành phần.
- Gõ gram đã ăn ("1.500" là 1500 g; tối đa 5000 g, quá thì báo lỗi): xem cộng thêm bao nhiêu rồi thêm vào nhật ký (tự chuyển sang tab Nhật ký).
- Chỉ cho thêm khi đọc được và có số calo.

## Lịch tập (`features/training`)

- Mục tiêu, 3–6 buổi/tuần, gym hoặc nhà. Buổi tiếp theo là buổi đứng sau buổi vừa tập.
- Trong buổi: gợi ý mức tạ theo lần trước, gõ kg/rep (kg lan xuống các set sau), tick set, thêm/bớt set, đổi bài (nhớ lựa chọn), đồng hồ nghỉ (+15 giây, bỏ qua).
- Không tick được set khi ô kg (bài có tạ) hoặc rep trống, không đọc được (`-5`, `abc`, `0`) hay quá giới hạn (kg 1.000, rep 1.000, giây 3.600): câu báo nêu đúng lý do và giới hạn. Sửa set đã tick thành số sai thì set bỏ tick. Bản nháp buổi đang tập (lưu và đọc lại) xóa ô rác và bỏ tick set đó.
- Số kg điền sẵn theo định dạng của ngôn ngữ (vi: 42,5).
- Màn hình luôn sáng trong buổi (tối đa 3 giờ kể từ lúc bắt đầu); khóa máy thì có thông báo hết giờ nghỉ.
- Xong buổi: chỉ giữ set đã tick; ghi vào Health nếu đã kết nối.
- Tiến độ tuần (từ thứ Hai), cardio +10/20/30 phút và hoàn tác, lịch sử 20 buổi, xóa buổi (bấm hai lần).

## Cân nặng và số đo (`features/body`)

- Vào từ Nhật ký. Cân nặng, eo, ngực, tay, đùi; số ngoài khoảng hợp lý (cân 25–350 kg, eo 30–250, ngực 40–250, tay 10–80, đùi 20–120 cm) thì không lưu và câu báo nêu tên ô cùng khoảng; cùng ngày thì gộp.
- Biểu đồ 90 ngày; tốc độ mỗi tuần (cần ít nhất 3 lần cân trải trên 10 ngày).
- Lệch từ 1 kg so với hồ sơ: nút tính lại mục tiêu.
- Bước chân 7 ngày và đồng bộ cân nặng từ Apple Health / Health Connect. Android kiểm quyền đọc đã cấp thật trước khi đọc; không đọc được gì thì báo bị từ chối.
- Lịch sử 30 dòng, xóa được (bấm hai lần).

## Cài đặt và sao lưu (`features/settings`)

- Mục tiêu đang dùng, ngôn ngữ, giao diện (tối / sáng / theo máy).
- Kết nối: địa chỉ máy chủ (chỉ `https`; bản debug thêm `http://10.0.2.2`, `localhost`) và mã truy cập, hoặc API key. Ô địa chỉ ẩn khi build có `SERVER_URL`.
- Mục tiêu: tính bằng Mifflin-St Jeor (không đặt thâm hụt cho người dưới 18 tuổi hoặc BMI dưới 18,5) hoặc tự gõ.
- Model: Sonnet 5.5 hoặc Opus 5.5.
- Sao lưu ra file và khôi phục (có bước xác nhận, ghi đè toàn bộ).

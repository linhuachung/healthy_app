# u09 - Dũng (33 tuổi, lập trình viên backend) - vòng 5

Thiết bị: emulator-5558, máy chủ giả http://10.0.2.2:8787, mã truy cập `test`. Ảnh: D:/dev/ux5/shots/emulator-5558/ (tiền tố `u09-`, kèm mốc giờ ở đầu tên file).

## 1. Chân dung và cảm nhận chung

"Mình là dev backend nên việc đầu tiên là nhét rác vào mọi ô số. Phải công nhận: gần như ô nào cũng chặn đúng, thông báo tiếng Việt rõ, có ví dụ số hợp lệ, và hiểu cả '1.000,5' theo kiểu Việt Nam. Điểm trừ là mấy chỗ chặn im lặng (nút xám mà không nói vì sao), không có chỗ nào nói rõ ảnh đi đâu hay xoá sạch dữ liệu, và app khoá dọc nên không xoay được."

Điểm: **7/10**. Có tin để dùng lâu dài không: **tạm tin** cho phần nhập liệu và lưu buổi tập (không văng lần nào), nhưng chưa tin hẳn về quyền riêng tư (thiếu giải thích và thiếu "xoá hết dữ liệu") và chưa kiểm chứng được khôi phục (xem mục 4).

## 2. Bảng ca thử nhập liệu

Ghi chú: `type` chỉ gõ ASCII; bàn phím số của app cho phép gõ cả chữ, dấu trừ lẫn dấu phẩy chấm.

| Ô (màn hình) | Nhập | App làm gì | Đúng/sai |
|---|---|---|---|
| Tuổi (Cài đặt, khối tính mục tiêu) | -5, 0, 999, abc (kèm chiều cao 99999) | Nút "Tính mục tiêu" xám (vô hiệu), KHÔNG có thông báo lý do | Chặn đúng, nhưng im lặng (xem u09-1) |
| Chiều cao / Cân nặng (Cài đặt) | 99999 / abc | Cùng nút xám im lặng | Chặn đúng, im lặng |
| Tuổi 30, cao 175, nặng 70 | Hợp lệ | Tính ra 2360 kcal, 140 g protein | Đúng |
| Calo mục tiêu | -50 | Báo đỏ "Gõ một số lớn hơn 0, như 130 hoặc 2.000."; nút "Lưu mục tiêu" xám | Đúng |
| Calo mục tiêu | 99999 | "Tối đa 20.000. Kiểm tra lại số bạn gõ." | Đúng |
| Calo mục tiêu | 0, abc, "1,2,3" | "Gõ một số lớn hơn 0..." | Đúng |
| Calo mục tiêu | "1.000,5" | Chấp nhận, lưu thành 1.001 kcal (đọc đúng kiểu VN: 1000,5) | Đúng; nhưng ô vẫn hiện "1.000,5" thay vì số đã chuẩn hoá (u09-5) |
| Protein mục tiêu | -50 | (ô calo đang lỗi nên chỉ thấy lỗi calo) | Chưa tách riêng |
| Số gram (Sửa món) | 99999 | "Tối đa 5.000 gram một lần." | Đúng |
| Số gram | -5, 0, abc, "1,2,3" | "Số gram không đọc được. Gõ số lớn hơn 0, như 150 hoặc 1.500."; nút Lưu xám; bấm Lưu không làm gì | Đúng |
| Số gram | "1.000,5" | Nhận 1000,5 g, kcal/macro tính lại đúng (25 g protein, 285,3 g carb) | Đúng |
| Số gram | để trống | Lưu xám, KHÔNG có thông báo | Chặn đúng, im lặng (u09-1) |
| Calo (Tự nhập số) | 99999 | "Calo (kcal): Tối đa 20.000." | Đúng |
| Protein (Tự nhập số) | "1,2,3" | "Số không đọc được. Gõ số không âm, như 12,5, hoặc xoá trống để app tự tính." | Đúng, thông báo rất tốt |
| Carb/Fat (Tự nhập số) | -5 / abc | Có ô nhập, thông báo hiện ở chân màn hình (chỉ thấy 2 lỗi cùng lúc) | Đúng |
| kg một set (đang tập) | -5 | "Số kg không đọc được. Gõ số lớn hơn 0, như 42,5."; tích set không được | Đúng |
| kg một set | 99999 | "Tối đa 1.000 kg một set." | Đúng |
| kg một set | "100,5" | Nhận, lưu 100,5 kg | Đúng |
| rep một set | 99999 | "Tối đa 1.000 rep một set." (vàng) | Đúng; trần 1.000 rep hơi rộng (u09-7) |
| Cân nặng (Số đo) | -70 | "Cân nặng (kg): số trông không đúng. Gõ số từ 25 đến 350." | Đúng |
| Vòng eo | 5000 | "Gõ số từ 30 đến 250." | Đúng |
| Vòng ngực | abc | "Gõ số từ 40 đến 250." | Đúng |
| Bắp tay "1,2,3", Đùi 0 | Chỉ hiện 1 lỗi mỗi lần bấm Lưu (lỗi lần lượt) | Đúng nhưng phải bấm Lưu nhiều lần mới thấy hết lỗi (u09-6) |
| Số đo để trống (ngực/tay/đùi) + cân 70, eo 80 | Lưu được, hiện "70 kg" | Đúng |

## 3. Bảng vấn đề

| ID | Màn hình | Chuyện gì xảy ra | Mong đợi | Loại | Mức | Cách tái hiện | Ảnh / log |
|---|---|---|---|---|---|---|---|
| u09-1 | Cài đặt (tính mục tiêu), Sửa món (gram trống) | Nút "Tính mục tiêu" xám khi tuổi/cao/nặng sai hoặc thiếu, không hề báo ô nào sai hay hợp lệ là gì. Số gram để trống cũng vậy. Trong khi ô Calo/Protein mục tiêu thì báo lỗi rất rõ. | Cùng kiểu thông báo đỏ như các ô khác | UX | khó chịu | Cài đặt > kéo xuống khối Mục tiêu > Tuổi gõ 0 (hoặc -5/999), cao 175, nặng 70 > nhìn nút xám, không có chữ giải thích | u09-age0, u09-age999 (202952, 203003) |
| u09-2 | Cài đặt, mục Quyền riêng tư | Không có mục nào nói ảnh món/nhãn được gửi đi đâu (máy chủ trung gian hay Anthropic), lưu bao lâu; không có "Xoá toàn bộ dữ liệu" hay "Xoá dữ liệu trên máy". Chỉ có câu nhỏ "File [sao lưu] không chứa API key" và "Mã được gửi tới Open Food Facts" ở màn quét mã vạch. | Một mục "Quyền riêng tư": ảnh gửi đi đâu, mã/key lưu ở đâu, nút xoá hết dữ liệu | quyền riêng tư / thiếu tính năng | khó chịu | Cài đặt > kéo từ trên xuống dưới (Mục tiêu, Ngôn ngữ, Giao diện, Máy chủ trung gian, Mã truy cập, Mục tiêu hiện tại, Sao lưu, Model AI): không có mục nào | u09-settings-bottom (203214) |
| u09-3 | Chụp món (offline rồi online) | Chọn ảnh khi offline: báo "Không kết nối được. Kiểm tra lại mạng." kèm Thử lại / Chụp ảnh khác / Bỏ ảnh này (tốt). Nhưng bật lại online, app KHÔNG tự thử lại; lần bấm Thử lại ngay sau khi online không thấy phản hồi trong ~6 giây (có thể do mạng chưa kịp ổn), bấm lần 2 mới ra kết quả. | Tự thử lại khi có mạng, hoặc Thử lại có hiện đang xử lý | UX | nhỏ | Chụp món > Thư viện > chạm `offline` > chọn ảnh > thấy lỗi > chạm `online` > bấm Thử lại | u09-offline-photo (203237), u09-retry (203248), u09-retry2 (203308) |
| u09-4 | Lịch tập (đang tập) | Yêu cầu quyền thông báo (hộp thoại hệ thống bằng tiếng Anh) bật lên NGAY LÚC bấm tích set đầu tiên giữa buổi tập, che mất bàn nhập. Sau khi chọn "Don't allow" vẫn thấy hộp thoại hiện lại ở các lần tích set sau (ít nhất 2 lần quan sát được; do `ui` trả giá trị cũ nên chưa chắc 100%). | Xin quyền ở thời điểm hợp lý (ví dụ khi bấm Bắt đầu tập, có giải thích), tôn trọng lựa chọn "Don't allow" | UX | khó chịu | Lịch tập > Bắt đầu tập > nhập kg 100, rep 10 > bấm dấu tích set 1 > hộp thoại "Allow GymFood to send you notifications?" > Don't allow > tích tiếp | u09-check-ok (203610), u09-triple (203627) |
| u09-5 | Cài đặt (mục tiêu) | Sau khi lưu "1.000,5" thành 1.001, ô nhập vẫn hiện nguyên chữ "1.000,5" (không chuẩn hoá thành 1001), dễ tưởng chưa lưu; nút "Lưu mục tiêu" biến mất không có thông báo "đã lưu". | Ô hiện số đã lưu, có xác nhận đã lưu | UX | nhỏ | Cài đặt > Calo mỗi ngày gõ 1.000,5 > Lưu mục tiêu > nhìn ô | u09-goal-saved (203104), u09-diary-goal (203113) |
| u09-6 | Số đo cơ thể | Nhiều ô sai cùng lúc: mỗi lần bấm "Lưu số đo" chỉ hiện lỗi của MỘT ô (cân > eo > ngực...), phải bấm lần lượt mới biết hết. Khi hiện lỗi, bố cục dịch xuống, tọa độ ô đổi nên dễ bấm trượt. | Báo hết các ô sai cùng lúc, đánh dấu ô đỏ | UX | nhỏ | Cân nặng > Số đo > gõ cân -70, eo 5000, ngực abc > Lưu số đo > chỉ thấy lỗi cân; sửa cân > Lưu > chỉ thấy lỗi eo | u09-body-save-bad (203934), u09-body-save3 (203957) |
| u09-7 | Đang tập | Trần rep 1.000 và kg 1.000 hơi rộng cho một set; 100 rep vẫn qua. Ô kg gõ một lần tự điền cho cả 3 set (tiện nhưng không nói rõ): nhập -5 ở Set 1 thì Set 2, 3 cũng thành -5. | Trần hợp lý hơn (ví dụ 100 rep), ghi chú tự điền | UX | nhỏ | Lịch tập > Bắt đầu tập > Squat Set 1 kg gõ -5 > quan sát Set 2 và 3 | u09-set1 (203542) |
| u09-8 | Lịch tập (Cardio) | Nút +10/+20/+30 phút cộng dồn, không thấy cách hoàn tác khi bấm nhầm (bấm nhanh 3 lần +10 ra 30/90 phút ngay). | Có Hoàn tác hoặc sửa số phút | thiếu tính năng | nhỏ | Lịch tập > kéo xuống Cardio > bấm "+10 phút" 3 lần liên tiếp > 30/90 phút, không có nút giảm | u09-cardio (203901) |
| u09-9 | Cài đặt | Khối "Tính mục tiêu" và các ô Calo/Protein khi hiện lỗi thì làm bố cục nhảy (cuộn lệch), dễ bấm trượt nút. Màn Cài đặt rất dài, "Mã truy cập" và "Máy chủ" nằm lẫn giữa Mục tiêu và Sao lưu, khó tìm. | Nhóm gọn hơn | UX | nhỏ | Cài đặt > gõ calo -50 > thấy nội dung dịch xuống | u09-diary-after-goal (203023) |
| u09-10 | Sửa món | Bấm Back (nút hệ thống) khi đang sửa dở: đóng màn Sửa món và bỏ thay đổi, không hỏi lại. | Hỏi "Bỏ thay đổi?" khi đã gõ dở | mất dữ liệu (nhẹ) | nhỏ | Nhật ký > chạm một món > đổi gram sang 300 > bấm Back > thay đổi mất | u09-back1 (203446) |

Không có ca nào làm app văng. `log` chỉ có dòng khởi động `Running "GymFood"`, không có lỗi JS.

## 4. Kết quả các mục

**Mạng.**
- Phân tích ảnh rồi offline ngay: hiện "Không kết nối được. Kiểm tra lại mạng." cùng 3 lựa chọn, không văng. Online lại: không tự thử lại; Thử lại chạy được (u09-3). Sau khi chạy xong bữa được lưu tự động vào Nhật ký ("Đã lưu vào nhật ký. Món nào sai thì bấm vào sửa.") với Cơm trắng 260 kcal + Sườn nướng 320 kcal = 580 kcal.
- Quét mã vạch offline (gõ tay số 8934563138165, bấm Tra): trở về màn Quét nhãn với dòng đỏ "Không kết nối được. Kiểm tra lại mạng." Rõ, không văng (ảnh u09-barcode-off3). Lưu ý: màn mã vạch ghi rõ "Mã được gửi tới Open Food Facts để tra sản phẩm" (tốt cho quyền riêng tư).
- Chưa thử: mã `bad`/`limit`/`slow`/`empty` (hết ngân sách thao tác).

**Bấm liên tục / Back.**
- Tích set bấm 3 lần liên tiếp: mỗi lần là một lần bật/tắt (không bị tích trùng set), kết quả cuối khớp số lần chạm. Cardio +10 x3 ra 30 phút (đúng nhưng không hoàn tác được, u09-8).
- Back: từ tab Cài đặt hoặc Lịch tập, Back về Nhật ký; Back từ Nhật ký thoát app ra launcher (bình thường của Android), mở lại dữ liệu còn nguyên (bữa 580/1.001 kcal). Giữa buổi tập bấm Back: buổi không mất, Lịch tập hiện "Tập tiếp buổi đang dở", đồng hồ nghỉ vẫn chạy trong lúc app nền (1:21 sau ~5 giây nền rồi mở lại). Back trong Sửa món bỏ thay đổi không hỏi (u09-10).
- Chưa thử kỹ: bấm "Lưu" bữa 3 lần nhanh (bữa được lưu tự động ngay sau phân tích, không có nút Lưu để bấm trùng; chưa thử "Thêm món" bấm đôi).

**Xoay màn hình.** Ép `user_rotation 1` khi đang ở màn Sửa món: app KHÔNG xoay, vẫn dọc (dumpsys: `mCurrentAppOrientation=SCREEN_ORIENTATION_PORTRAIT`). Không vỡ bố cục, không mất dữ liệu đang nhập. App chỉ hỗ trợ dọc. Đã trả `user_rotation 0`.

**Sao lưu và khôi phục.** Bấm "Sao lưu ra file" mở bảng chia sẻ hệ thống "Sharing 1 file: gymfood-2026-12-18.json" (Quick Share, Drive, Gmail) (u09-backup1). Mô tả trong app: "Lưu nhật ký, lịch sử tập và số đo ra một file. Nên lưu vào iCloud Drive hoặc Google Drive. File không chứa API key." Bảng chia sẻ hệ thống không có lối "Lưu vào máy" hiển thị sẵn (chỉ Quick Share, Drive, Gmail...), nên người dùng không có Drive/Gmail sẽ khó lưu file. Phần khôi phục: bấm "Khôi phục từ file" mở thẳng bộ chọn file hệ thống, KHÔNG có màn giải thích trước (ghi đè hay gộp) ở bước này; bấm Back huỷ êm, không văng, Cài đặt còn nguyên (u09-restore1, u09-restore-cancel). **Chưa thử** khôi phục thật: giữa chừng emulator bị cài lại, dữ liệu mất và không có file sao lưu nào trong máy ("No items"), nên chưa biết khôi phục là ghi đè hay gộp, và dữ liệu có về đủ không. Bước sau khi chọn file chưa quan sát được, nên thông báo trước/sau khôi phục chưa đánh giá được.

**Quyền riêng tư.** Trong app chỉ thấy: (1) ở Máy chủ trung gian: "Có địa chỉ máy chủ thì API key nằm trên đó, điện thoại chỉ cần mã truy cập" và "Đang dùng: http://10.0.2.2:8787"; (2) nút "Bỏ máy chủ", "Xoá mã" (Xóa mã); (3) file sao lưu không chứa key; (4) mã vạch gửi Open Food Facts. Không có chỗ nói ảnh món/nhãn gửi tới đâu, không nói mã truy cập lưu chỗ nào trên máy, không có "xoá hết dữ liệu" (u09-2).

**Ngôn ngữ.** Đổi sang English rồi về Tiếng Việt: đổi tức thì, Nhật ký hiện "Today / Goal: Lean body / kcal left / Carbs", số định dạng lại (2,200 thay vì 2.200); không văng (u09-english, u09-english-diary). Thử trên bản mới cài, chưa có dữ liệu. Chưa thử đổi ngôn ngữ khi đang có bữa/buổi tập đã lưu. Ghi chú trong app: "Đổi ngôn ngữ không đổi tên các món đã lưu." Dấu ý: hộp thoại quyền thông báo/camera là chữ tiếng Anh do hệ thống.

## 5. Điều Dũng thấy làm tốt

- Kiểm tra số rất kỹ và thông báo cụ thể, có ví dụ ("như 150 hoặc 1.500", "từ 25 đến 350"); đọc đúng "1.000,5" kiểu Việt.
- Không văng lần nào trong khoảng 100 thao tác, kể cả bấm dồn, offline giữa chừng, nền/mở lại.
- Buổi tập dở không mất khi Back; đồng hồ nghỉ chạy tiếp; xác nhận "Đã lưu buổi tập, 2 set".
- Lỗi mạng nói rõ, có đủ lối thoát (Thử lại / Chụp ảnh khác / Bỏ ảnh này).
- Màn mã vạch nói thẳng mã được gửi tới Open Food Facts.

**3 mong muốn lớn nhất**
1. Mục "Quyền riêng tư" rõ ràng: ảnh đi đâu, mã lưu ở đâu, và nút "Xoá toàn bộ dữ liệu".
2. Mọi nút xám phải nói vì sao xám (tuổi/cao/nặng, gram trống), và báo lỗi tất cả các ô cùng lúc.
3. Tự thử lại khi có mạng trở lại; xin quyền thông báo đúng lúc, không lặp lại; cho phép xoay ngang hoặc ít nhất hỏi trước khi bỏ thay đổi đang sửa.

## Cập nhật cuối phiên
- Đã trả mạng về online, `user_rotation` = 0 (dọc).
- Tóm tắt chưa thử: mã `bad`/`limit`/`slow`/`empty`; khôi phục thật; đổi ngôn ngữ khi có dữ liệu đã lưu; bấm đôi "Thêm món".
- Thêm vấn đề u09-11 (quyền riêng tư, nhẹ): Thông báo của màn Sao lưu nói "nên lưu vào iCloud Drive hoặc Google Drive" nhưng trên Android bảng chia sẻ chỉ hiện Quick Share/Drive/Gmail, không có lựa chọn lưu vào máy; người dùng có thể gửi nhật ký sức khỏe qua Gmail mà không có cảnh báo. Ảnh: u09-backup1 (204231).
- Thêm vấn đề u09-12 (UX, nhỏ): "Khôi phục từ file" mở bộ chọn file ngay, không giải thích trước sẽ ghi đè hay gộp. Ảnh: u09-restore1 (104638).

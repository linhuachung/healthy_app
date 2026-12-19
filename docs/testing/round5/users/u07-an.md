# u07 – An, 25 tuổi, nhân viên thiết kế, ăn chay trường (thuần chay)

Thiết bị: emulator-5558. Ảnh chụp: `D:/dev/ux5/shots/emulator-5558/` (tên có tiền tố `u07-`, đường dẫn đầy đủ ở bảng bên dưới).

## 1. Cảm nhận chung (giọng An)
"Giao diện tối nhìn đẹp, quét mã vạch và tính theo gram chạy chuẩn, mình khá ưng. Nhưng app hoàn toàn không biết mình ăn chay. Cài mục tiêu không hỏi chế độ ăn. Gợi ý 'Ăn gì tiếp?' toàn ức gà, phở bò, bún chả, thịt heo. Cảnh báo 'Có sữa' thì nhỏ xíu, có lúc còn bị bảng nhập khẩu phần che mất. Với người lật nhãn tìm sữa, trứng như mình thì đây là phần quan trọng nhất mà app làm chưa tới."
**Điểm: 5/10.** Dùng tiếp thì có, nhưng chỉ để ghi nhật ký. Mình sẽ không tin nó để kiểm tra nhãn chay cho tới khi có chế độ "tôi ăn chay" và danh sách thành phần đầy đủ.

## 2. Hành trình
1. Mở app (`launch`): màn Hôm nay hiện "Chưa có Claude API key nên chưa chụp được" kèm nút "Nhập key". Mình nhập địa chỉ máy chủ ở Cài đặt (phần này không tính là vấn đề UX).
2. Bấm "(Đổi mục tiêu)" dẫn tới Cài đặt. Phải cuộn khá dài mới tới mục "Mục tiêu". Chọn Tăng cơ, nhập 25 tuổi / 170 cm / 58 kg / tập 3–5 buổi, bấm "Tính mục tiêu" ra 2.660 kcal và 104 g protein (1,8 g/kg). Mục tiêu và các ô số liệu không có câu hỏi nào về chế độ ăn.
3. Mục "Mã truy cập" nằm giữa trang Cài đặt, xa nút "Nhập key" ở màn Hôm nay. Mình gõ nhầm mã vào ô cân nặng một lần vì bố cục nhảy khi bàn phím ẩn (có thể do công cụ test, nhưng ô cân nặng bị dính chữ "test" mà không báo lỗi gì).
4. "Ăn gì tiếp?": bốn món đầu là ức gà luộc 150 g, phở bò 600 g, bún chả 500 g, thịt heo nạc luộc 120 g. Món "1 muỗng whey" (whey là sữa) cũng nằm trong danh sách. Không có món chay nào.
5. Quét nhãn, quét mã vạch bằng cách gõ số: 4 mã đều ra kết quả. Nutella thêm vào nhật ký 30 g thì ra 162 kcal, 1,9 g protein, 17 g carb, 9 g fat, đúng theo gram.
6. Quét nhãn bằng ảnh từ thư viện (chỉ có 1 ảnh, là ảnh chụp màn hình app): bấm "Phân tích" ra "Sữa chua thử" như mô tả của máy chủ giả. Chip "Có sữa" gần như biến mất sau bảng nhập khẩu phần.
7. Chụp món từ thư viện: ra "Cơm trắng 200 g + Sườn nướng 120 g" và tự lưu vào nhật ký. Bấm vào Sườn nướng, đổi tên thành "dau hu sot ca", bấm Lưu: món được tính lại thành 400 kcal / 20 g protein (số cố định của máy chủ giả).
8. Quay lại Hôm nay: tổng 822 kcal, 27 g protein, khớp với 660 + 162 kcal. Có thẻ "App đoán đúng 50%".

Trôi chảy: nhập mã vạch bằng tay, tính theo gram, sửa tên món, bảng nhật ký.
Khựng: không có chỗ cài chế độ ăn, gợi ý toàn thịt, cảnh báo sữa bị che, không xem được thành phần, lời nhận xét "Tốt" trái với số liệu ngay bên dưới.

## 3. Bảng vấn đề

| ID | Màn hình | Chuyện gì xảy ra | An mong đợi | Loại | Mức độ | Cách tái hiện | Ảnh |
|---|---|---|---|---|---|---|---|
| u07-1 | Cài đặt, Mục tiêu | Chỉ có mục tiêu (Giảm mỡ, Tăng cơ, Lean body, Giữ cân), giới tính, tuổi, chiều cao, cân nặng, mức vận động. Không có chế độ ăn (chay/thuần chay/dị ứng/kiêng). | Có công tắc "Tôi ăn chay / thuần chay" để app tự cảnh báo và lọc gợi ý. | Thiếu tính năng | Chặn (với người ăn chay) | Cài đặt, cuộn tới Mục tiêu | u07-05, u07-07 |
| u07-2 | Hôm nay, "Ăn gì tiếp?" | Gợi ý: Ức gà luộc, Phở bò, Bún chả, Thịt heo nạc luộc, 1 muỗng whey. Không món chay nào, whey là sản phẩm sữa. Danh sách giống hệt khi chưa ăn gì. | Gợi ý đậu hũ, tempeh, đậu, sữa đậu nành, whey thực vật. | Thiếu tính năng | Chặn | Hôm nay, bấm "Ăn gì tiếp?" | D:/dev/ux5/shots/emulator-5558/202205-u07-10.png |
| u07-3 | Quét nhãn, kết quả | Chip cảnh báo "Có sữa" nhỏ, màu vàng nhạt, đặt dưới mục "Lưu ý" ở cuối trang, sát bảng nhập khẩu phần. Nằm dưới bảng dinh dưỡng và dưới chữ "Tốt" màu xanh ở đầu trang. | Cảnh báo to, ngay đầu trang cạnh tên sản phẩm, màu đỏ/cam. | UX khó dùng | Khó chịu | Quét mã vạch 3017620422003 | D:/dev/ux5/shots/emulator-5558/202254-u07-15.png |
| u07-4 | Quét nhãn (ảnh), kết quả | Với kết quả "Sữa chua thử", chip "Có sữa" bị bảng "Bạn ăn bao nhiêu?" che gần hết (chỉ thấy mép viền vàng). Trang không cuộn được (swipe không đổi gì). | Cuộn được, hoặc cảnh báo đặt chỗ không bị che. | Lỗi giao diện | Khó chịu (với người ăn chay thì là cảnh báo bị mất) | Chọn từ thư viện, chọn ảnh, bấm Phân tích | D:/dev/ux5/shots/emulator-5558/202449-u07-23.png |
| u07-5 | Quét nhãn, kết quả | Không hiện danh sách thành phần ở bất kỳ kết quả nào (mã vạch hay ảnh). Chỉ có cờ chung "Có sữa". An không thể tự đọc để tìm trứng, gelatin, mỡ động vật. | Hiện nguyên danh sách thành phần, tô đậm chất không chay. | Thiếu tính năng | Chặn (với việc chính của An) | Quét mã vạch hoặc ảnh nhãn | u07-15, u07-23 |
| u07-6 | Quét nhãn, kết quả | Nhận xét "Tốt – Dùng thường xuyên được. Nhiều protein, ít đường" nằm ngay trên số liệu thật mâu thuẫn: Nutella 6,3 g protein, 56,3 g đường/100 g; Coca-Cola 0 g protein, 10,9 g đường. Chip "Có sữa" vàng đi kèm thanh xanh "Tốt" gây rối. (Nhận xét AI là cố định do máy chủ giả; vấn đề ở đây là cách trình bày.) | Khi số liệu thật khác hẳn nhận xét thì app phải cảnh báo hoặc ẩn nhận xét; không để chữ xanh "Tốt" đè lên cảnh báo. | Sai số liệu / chữ khó hiểu | Khó chịu | Quét 3017620422003 và 5449000000996 | u07-15, D:/dev/ux5/shots/emulator-5558/202342-u07-20.png |
| u07-7 | Quét mã vạch | Tên sản phẩm lặp: "Nutella, Ferrero, Nutella". Mã 8076809513388 (mì Barilla) ra "Arrabbiata, Barilla" (sốt, không phải mì). Mã 3175680011480 (nhớ là sữa đậu nành Bjorg) ra "Sésame, Gerblé" (bánh). Không có cách báo "sai sản phẩm". | Tên rõ, loại sản phẩm hiện kèm. Cho báo sai. | Sai số liệu | Nhỏ (có thể do dữ liệu Open Food Facts) | Gõ các mã trên | D:/dev/ux5/shots/emulator-5558/202403-u07-bc-8076809513388.png, D:/dev/ux5/shots/emulator-5558/202417-u07-bc-3175680011480.png |
| u07-8 | Hôm nay / Chụp món | Đổi tên Sườn nướng thành "dau hu sot ca" vẫn giữ nhãn cách nấu "Nướng". Con số hiện ngay trong màn sửa vẫn là 320 kcal (của sườn) cho tới khi bấm Lưu, sau đó mới thành 400 kcal / 20 g protein. Chạm "Tự nhập số" không thấy gì đổi. | Đổi tên thì tự tính lại, hoặc có nút "Tính lại" rõ ràng; "Tự nhập số" mở ô nhập. | UX khó dùng | Khó chịu | Chụp món, bấm vào món, đổi tên, đối chiếu số trước và sau Lưu | D:/dev/ux5/shots/emulator-5558/202603-u07-29.png, D:/dev/ux5/shots/emulator-5558/202615-u07-30.png |
| u07-9 | Chụp món, kết quả | Ảnh có thịt tự lưu vào nhật ký ("Đã lưu vào nhật ký") trước khi mình sửa. Nếu thoát giữa chừng thì sườn nướng nằm lại trong nhật ký của người ăn chay. | Hỏi xác nhận trước khi lưu, hoặc dễ xóa một món. | UX khó dùng | Nhỏ | Chụp món, chọn ảnh | D:/dev/ux5/shots/emulator-5558/202537-u07-26.png |
| u07-10 | Cài đặt | "Mã truy cập" nằm giữa trang, cách xa nút "Nhập key" ở màn Hôm nay (nút này dẫn tới Cài đặt, không dẫn thẳng tới ô mã). Ô cân nặng dính chữ "test" mà không báo lỗi. | Nút dẫn thẳng tới ô cần nhập; ô số chỉ nhận số. | UX khó dùng | Nhỏ | Bấm "Nhập key" ở Hôm nay | D:/dev/ux5/shots/emulator-5558/202105-u07-06.png |
| u07-11 | Chụp món, gợi ý thay thế | Danh sách "Đổi thành" có "Nutella, Ferrero, Nutella" (sản phẩm quét lúc nãy) lẫn với "Món khác A/B". Gợi ý thay thế không liên quan chay. | Gợi ý món chay gần giống. | Thiếu tính năng | Nhỏ | Mở màn sửa một món | D:/dev/ux5/shots/emulator-5558/202544-u07-27.png |

## 4. Mã vạch đã thử

| Mã | Sản phẩm (app hiện) | Tra được? | Số liệu hiện | Khẩu phần tính đúng? |
|---|---|---|---|---|
| 3017620422003 | Nutella, Ferrero, Nutella | Có | 539 kcal, 6,3 g protein, 57,5 g carb, 30,9 g fat, 56,3 g đường, 10,6 g béo bão hòa, 42,8 mg natri; chip "Có sữa" | Đúng: 30 g cho +162 kcal, +1,9 g protein. Nhật ký ghi 162 kcal, 17 g carb, 9 g fat. |
| 5449000000996 | Coca-Cola Original, COCA-COLA SERVICES SA/NV | Có | 44 kcal, 0 g protein, 10,9 g carb và đường, 0 g fat; không cờ sữa; nhận xét "Tốt, nhiều protein, ít đường" (trái số liệu) | Chưa thêm vào nhật ký |
| 8076809513388 | Arrabbiata, Barilla, Barilla G. e R. Fratelli SpA (sốt, không phải mì) | Có (ra sản phẩm khác mong đợi) | Có đường 5 g, natri 400 mg, béo bão hòa 0,3 g; chưa xem đủ các số khác | Chưa thử |
| 3175680011480 | Sésame, Gerblé (không phải sữa đậu nành Bjorg) | Có (ra sản phẩm khác mong đợi) | 467 kcal, 10 g protein, 64 g carb, 18 g fat, 17 g đường; chip "Có sữa" | Chưa thử |
| Ảnh nhãn (thư viện, chỉ có ảnh chụp màn hình app) | Sữa chua thử (cố định do máy chủ giả) | Có | 90 kcal, 10 g protein, 5 g carb, 3 g fat | Chưa thử |

## 5. Điều An thích
- Giao diện tối gọn, chữ lớn, dễ đọc; vòng calo và thanh protein "1 ô = 5 g" dễ hiểu.
- Quét mã vạch có chỗ gõ số tay, có dòng nhắc "mã gửi tới Open Food Facts"; có câu "số liệu do người dùng đóng góp nên có thể sai" rất thật thà.
- Nhập khẩu phần tới đâu hiện ngay "+162 kcal, +1,9 g protein" và "Cả ngày nếu thêm 162 / 2.660 kcal". Tính theo gram chuẩn.
- Sửa tên và số gram một món dễ, có nút ×0,5 … ×2, tổng bữa cập nhật sau khi sửa.
- Thẻ "App đoán đúng 50%" cho thấy app biết mình đang sửa.

**3 mong muốn lớn nhất**
1. Cài đặt "Tôi ăn chay / thuần chay" (kèm dị ứng): app tự báo đỏ khi có sữa, trứng, gelatin, mỡ động vật, và lọc gợi ý "Ăn gì tiếp?" theo chế độ ăn.
2. Hiện danh sách thành phần đầy đủ ở kết quả quét, tô đậm thành phần không chay; cảnh báo to ngay đầu trang, không bị bảng nhập khẩu phần che, và không để chữ "Tốt" xanh lấn át.
3. Gợi ý và nhận diện món chay thực sự (đậu hũ, tempeh, đậu, sữa đậu nành, whey thực vật), kèm gợi ý đạt mục tiêu protein cho người ăn chay.

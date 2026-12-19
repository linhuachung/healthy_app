# u10 - Cô Mai, 45 tuổi, giáo viên tiểu học, tiểu đường type 2 (vòng 5, Android emulator-5554)

Ảnh chụp nằm trong `D:/dev/ux5/shots/emulator-5554/` (tên bắt đầu bằng giờ-phút-giây rồi `u10-NN`).

## 1. Cảm nhận chung (giọng cô Mai)
"Cô thấy app đẹp, chữ to, chụp món ra số liệu từng món, sửa nửa chén cơm thì số carb giảm đúng. Nhưng cô là người tiểu đường mà app không hỏi cô bệnh gì, không có chỗ đặt giới hạn carb hay đường, và đặc biệt hôm quét Coca-Cola với Nutella thì app bảo 'Tốt, dùng thường xuyên được, ít đường', trong khi ngay bên dưới ghi đường 10,9 g và 56,3 g. Như vậy cô không dám tin lời nhận xét, và sợ cháu nó đọc theo."
- Điểm: **4/10**.
- Dùng tiếp: chỉ dùng như cuốn sổ ghi calo, không dùng để kiểm soát đường.
- Tin con số không: số carb/đường hiển thị ra thì cộng khớp, nhưng lời khuyên đi kèm thì **không tin**.

## 2. Hành trình
1. Mở app (màn hình đầu trống tối khoảng 1-2 giây, rồi hiện trang "Hôm nay"). Mục tiêu hiện "Lean body", có nút "(Đổi mục tiêu)". Cạnh vòng calo chỉ có "0 g Carb" và "0 g Fat" - không có mốc/giới hạn.
2. Bấm "Đổi mục tiêu" -> nhảy sang tab Cài đặt, đầu trang, chỉ hiện con số mục tiêu, phải tự cuộn rất dài mới tới phần "Mục tiêu". (khựng)
3. Chọn Giảm mỡ / Nữ / 45 / 155 / 66 / Tập 1-3 buổi, bấm "Tính mục tiêu" -> 1370 kcal, 132 g protein. Không hề hỏi tiểu đường, không có ô carb/đường. Khi gõ vào ô số, bàn phím đẩy trang cuộn nên lần đầu cô bấm trượt, số gõ dồn vào một ô ("53155-66") và còn bấm nhầm "Sao lưu ra file" làm hiện bảng chia sẻ file (khựng).
4. Chưa có key: banner vàng "Chưa có Claude API key" + nút "Nhập key" -> mở Cài đặt cuộn tới giữa trang, chỗ nhập mã phải cuộn lên mới thấy (nhập địa chỉ máy chủ rồi mã `test` - tạm ổn, trừ phần bị cuộn).
5. Chụp món: chọn ảnh từ thư viện -> sau khoảng 8 giây ra "Cơm trắng 200 g: Carb 57 g" + "Sườn nướng 120 g: Carb 6 g". Tổng bữa: 580 kcal, 33 g protein, **63 g Carb**, 20,6 g Fat. Không có cảnh báo "vượt 60 g carb" nào (trôi chảy phần chụp, thiếu phần cảnh báo).
6. Sửa cơm: bấm món, bấm "x 0,5" -> 100 g, carb 28,5 g, tổng bữa 34,5 g carb. Khớp. Không có đơn vị "chén/bát", chỉ có gram.
7. Về Nhật ký: vòng calo "920 kcal còn lại, 450/1.370", **Carb 35 g** (làm tròn 34,5), không có "còn lại" cho carb, không có giới hạn carb.
8. Quét nhãn -> Quét mã vạch -> xin quyền camera -> "Hoặc gõ số dưới mã vạch" gõ 5449000000996 -> ra Coca-Cola, đường 10,9 g/100 ml nhưng nhận xét "Tốt - Dùng thường xuyên được. Nhiều protein, ít đường." Nhập 330 ml: chỉ thấy kcal cả ngày (595/1.370), không thấy đường của cả lon (~36 g).
9. Nutella 3017620422003: Carb 57,5 g, đường 56,3 g/100 g mà nhận xét vẫn "Tốt - ít đường - 10 g protein" (số thật 6,3 g protein).
10. "Ăn gì tiếp?": gợi ý "Ức gà luộc 150 g + Phở bò 600 g (690 kcal, 71 g protein)", "1 muỗng whey + Bún chả 500 g (720 kcal)", "Thịt heo nạc luộc + Bánh mì trứng 200 g"... Không hề hiện carb từng gợi ý.
11. Ghi cân nặng: vào "Cân nặng và số đo" gõ 66, "Lưu số đo" -> hiện "66 kg" (trôi chảy).
12. Tìm lời "không thay thế bác sĩ": chỉ thấy một câu nhỏ trong Cài đặt dưới nút tính mục tiêu: "Có bệnh nền thì hỏi bác sĩ." Ở màn quét nhãn/chụp món/gợi ý bữa không có.

## 3. Bảng vấn đề

| ID | Màn hình | Chuyện gì xảy ra | Cô mong đợi | Loại | Mức độ | Cách tái hiện | Ảnh |
|---|---|---|---|---|---|---|---|
| u10-1 | Quét nhãn (mã vạch) | Coca-Cola (đường 10,9 g/100 ml) được chấm "Tốt - Dùng thường xuyên được. Nhiều protein, ít đường." Nhận xét mâu thuẫn trực tiếp với số liệu ngay dưới (0 g protein, 10,9 g đường). | Nước ngọt phải bị cảnh báo "Nên hạn chế" nhất là với người tiểu đường. | an toàn sức khỏe | chặn | Quét mã vạch -> gõ 5449000000996 -> Tra | 203242-u10-30.png |
| u10-2 | Quét nhãn (mã vạch) | Nutella: đường 56,3 g/100 g (mức rất cao) mà vẫn "Tốt, ít đường, 10 g protein mỗi 100 g" (số liệu ghi 6,3 g protein). | Cảnh báo đường cao nổi bật, protein trong lời nhận xét khớp số liệu. | an toàn sức khỏe / sai số liệu | chặn | gõ 3017620422003 | 203315-u10-32.png |
| u10-3 | Cài đặt / Mục tiêu | Không có chỗ nào hỏi bệnh tiểu đường, không có tùy chọn mục tiêu cho người bệnh, không đặt giới hạn carb/đường mỗi bữa hoặc ngày. Mục tiêu chỉ có Giảm mỡ/Tăng cơ/Lean body/Giữ cân. | Cho khai tiểu đường và đặt 45-60 g carb/bữa. | thiếu tính năng | chặn (với cô) | Cài đặt -> Mục tiêu | 202932-u10-04.png |
| u10-4 | Nhật ký | Carb chỉ hiện chữ nhỏ ở góc ("35 g Carb") không có mốc, không có "còn lại", không có màu cảnh báo. Danh sách bữa chỉ ghi kcal và protein, không có carb. | Thấy "carb hôm nay 35/150 g, còn lại ...". | thiếu tính năng | khó chịu | Sau khi lưu bữa, xem trang Hôm nay | 203200-u10-24.png, 203202-u10-25.png |
| u10-5 | Chụp món (kết quả) | Bữa có 63 g carb nhưng không có nhắc "vượt 60 g". Thanh bữa chỉ tính % calo và % protein. | Dòng cảnh báo khi carb bữa vượt ngưỡng. | thiếu tính năng / an toàn sức khỏe | khó chịu | Chụp món bằng ảnh thư viện | 203131-u10-20.png |
| u10-6 | Quét nhãn (nhập lượng ăn) | Nhập 330 ml chỉ cho thấy kcal cả ngày. Không hiện đường/carb của lượng cô định uống (~36 g đường). | Thấy "330 ml = 36 g đường". | thiếu tính năng | khó chịu | Quét Coca, ô "Bạn ăn bao nhiêu" gõ 330 | 203250-u10-31.png |
| u10-7 | Ăn gì tiếp? | Gợi ý phở bò 600 g, bún chả 500 g, bánh mì trứng (đồ nhiều tinh bột) mà không cho biết carb; không biết lọc cho người tiểu đường. Chỉ nhắm vào thiếu protein. | Gợi ý ít tinh bột, có số carb. | an toàn sức khỏe / thiếu tính năng | khó chịu | Nhật ký -> Ăn gì tiếp? | 203420-u10-37.png |
| u10-8 | Cài đặt / toàn app | Câu "Có bệnh nền thì hỏi bác sĩ" chỉ có 1 dòng nhỏ dưới ô tính mục tiêu; các màn nhận xét món/nhãn/gợi ý không có. Không có nơi nào ghi "không thay thế lời khuyên bác sĩ". | Dòng nhắc rõ ở màn quét nhãn và gợi ý bữa. | an toàn sức khỏe | khó chịu | Tìm trong app | 203017-u10-10.png |
| u10-9 | Cài đặt (nhập chỉ số) | Bàn phím mở làm trang cuộn nhảy; chạm các ô kế tiếp bị trượt: gõ dồn "53155-66" vào ô Tuổi và bấm nhầm "Sao lưu ra file" làm bật bảng chia sẻ file. | Ô chiều cao/cân nặng nhận đúng số cô gõ. | UX khó dùng | khó chịu | Mục tiêu: bấm ô Tuổi rồi lần lượt các ô khác (có thể một phần do công cụ test) | 202941-u10-05.png, 202946-u10-06.png |
| u10-10 | Nhật ký -> "Đổi mục tiêu" / "Nhập key" | Bấm "Đổi mục tiêu" chỉ nhảy sang tab Cài đặt đầu trang (hiện số), muốn đổi phải cuộn rất dài. Bấm "Nhập key" nhảy vào giữa trang (chỗ nhập mã bị cuộn lệch). | Nhảy đúng tới phần mục tiêu / ô nhập mã. | UX khó dùng | nhỏ | Nhật ký -> Đổi mục tiêu / Nhập key | 202917-u10-02.png, 203034-u10-12.png |
| u10-11 | Cài đặt / Tính mục tiêu | Mục tiêu tính ra protein 132 g (2 g/kg) cho người 66 kg, 45 tuổi, tiểu đường; không có lời nhắc về thận/bệnh. Sau khi bấm "Tính mục tiêu" không có thông báo "đã lưu"/giải thích 1370 kcal tính sao. | Cách tính rõ ràng, cảnh báo cho người có bệnh nền. | an toàn sức khỏe / chữ khó hiểu | nhỏ | Cài đặt -> Tính mục tiêu | 203017-u10-10.png |
| u10-12 | Chụp món (sau sửa) | Sau khi giảm cơm từ 200 g xuống 100 g, thẻ vẫn ghi "App đoán đúng 100%" - cô không rõ 100% là gì (nhận món hay khẩu phần). | Giải thích dễ hiểu. | chữ khó hiểu | nhỏ | Sửa cơm x0,5 rồi Xong | 203200-u10-24.png |
| u10-13 | Chụp món | Khẩu phần chỉ có gram (x0,5; 10 g) - không có "chén/bát/muỗng". Cô nghĩ theo "nửa chén cơm". | Chọn "1 chén, 1/2 chén". | thiếu tính năng | nhỏ | Sửa món -> Khẩu phần | 203141-u10-21.png |
| u10-14 | Khởi động | Màn hình tối trống ~1-2 giây khi mở app lần đầu. | Có logo hoặc chữ tải. | giao diện xấu | nhỏ | `launch` | 202909-u10-01.png |

(u10-14: có thể là chỉ do emulator chậm.)

## 4. Kiểm tra số carb/đường
- Cơm 57 g + sườn 6 g = 63 g, đúng với tổng bữa hiển thị 63 g. Có điều app không báo vượt 60 g.
- Sửa cơm 200 g -> 100 g: carb cơm 57 -> 28,5 g (đúng một nửa); tổng 34,5 g = 28,5 + 6, khớp. Protein 5 -> 2,5, kcal 260 -> 130 đều giảm tương ứng.
- Cả ngày: Carb "35 g" (làm tròn 34,5), Protein "31" (30,5), Fat 20. Calo 450 = 130 + 320 khớp. Còn lại 920 = 1370 - 450 đúng. Không có số "carb còn lại".
- Coca-Cola: đường 10,9 g/100 ml; 330 ml ~ 36 g (cô tự nhẩm, app không hiện). Nhập 330 ml thấy 44 x 3,3 ~ 145 kcal, 450 + 145 = 595, khớp.
- Nutella: carb 57,5 g, đường 56,3 g /100 g - số liệu khớp thực tế, nhưng lời nhận xét ("ít đường", "10 g protein") **không khớp** số liệu (protein 6,3 g).
- Trong lúc xem kết quả chụp món, màn nền phía sau còn hiện cũ "2.200 / 130 g" (kcal mục tiêu cũ) trong lúc bữa đã tính theo 1.370 - chỉ là hình mờ nền nhưng làm cô băn khoăn.

## 5. Điều cô thích
- Giao diện sạch, chữ to dễ đọc, tiếng Việt tự nhiên.
- Tách từng món với carb, protein, fat riêng; sửa gram bằng nút x0,5 nhanh, số cập nhật tức thì.
- Quét mã vạch gõ tay số được; hiện đường/carb/natri và nhắc "Số liệu do người dùng đóng góp, đối chiếu với nhãn".
- Ghi cân nặng đơn giản.
- Ghi chú "AI chấm theo mục tiêu của bạn, không phải điểm Nutri-Score chính thức" (trung thực).

## 3 mong muốn lớn nhất
1. Cho khai "tiểu đường" và đặt giới hạn carb/đường mỗi bữa và mỗi ngày, có vòng/thanh "carb còn lại" và cảnh báo đỏ khi vượt 60 g.
2. Nhận xét nhãn phải khớp số liệu: đồ nhiều đường (Coca, Nutella) phải bị cảnh báo, kèm "lượng đường cả phần tôi ăn"; không bao giờ nói "ít đường" khi đường cao.
3. Có dòng nhắc rõ "không thay thế lời bác sĩ" ở các màn gợi ý, và "Ăn gì tiếp?" phải ưu tiên món ít tinh bột kèm số carb.

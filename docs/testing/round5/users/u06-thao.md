# u06 – Chị Thảo (29 tuổi, mẹ bỉm sữa, con 1 tuổi)

Thiết bị: emulator-5554. Ảnh chụp nằm ở `D:/dev/ux5/shots/emulator-5554/` (tên bắt đầu `u06-`).

## 1. Chân dung và cảm nhận chung

Chị Thảo 1m60, 60 kg, muốn về 52 kg, tập ở nhà 20–30 phút lúc con ngủ, hay bị ngắt quãng và dùng một tay.

"Em thấy app gọn, đẹp, bấm tick từng set rất sướng tay, và quan trọng nhất là em bỏ app đi dỗ con rồi quay lại thì buổi tập vẫn còn nguyên, đồng hồ nghỉ vẫn đếm đúng. Nhưng lịch tập ở nhà bắt phải có cặp tạ đơn chỉnh được cân, nhà em không có. Em phải tự bấm 'Đổi bài' từng bài mới ra được bài không dụng cụ. Còn kcal thì app cho 1.420 mà em đang cho con bú, em hơi lo."

**Điểm: 7/10.** Dùng tiếp: có, vì chịu được ngắt quãng và ghi set nhanh. Sẽ bỏ nếu không có lịch không dụng cụ và không có cảnh báo cho mẹ đang cho con bú.

## 2. Hành trình

1. **Mở app lần đầu.** Màn Nhật ký báo "Chưa có Claude API key nên chưa chụp được" kèm nút "Nhập key". Bấm vào thì sang Cài đặt. Ở đó chị phải cuộn rất dài mới thấy ô "Mã truy cập" (nằm sau ô địa chỉ máy chủ và nút Lưu/Bỏ máy chủ). Chị nhập địa chỉ xong, không biết bước kế tiếp, phải cuộn tìm ("Mã truy cập", "Xin mã từ người quản lý máy chủ"). Sau khi lưu mã, banner trên Nhật ký biến mất, dùng được.
2. **Cài mục tiêu.** Chọn Giảm mỡ, Nữ, 29 tuổi, 160 cm, 60 kg, "Tập 1–3 buổi/tuần", bấm "Tính mục tiêu" ra 1.420 kcal và 120 g protein. Khi gõ vào ô tuổi/cao/nặng, màn hình tự cuộn nên lần gõ đầu của em lệch ô (số 29 và 60 dính vào ô tuổi thành "2960"). Phải xoá gõ lại.
3. **Lịch tập.** Mặc định là "Phòng gym" với Squat tạ đòn, Đẩy ngực tạ đòn, Chèo tạ đòn. Vào "Đổi lịch" chọn "Ở nhà", app báo "Ở nhà cần một cặp tạ đơn chỉnh được cân, có thêm ghế càng tốt". Lịch ở nhà: Goblet squat, Đẩy ngực nằm sàn, Chèo tạ đơn một tay, Romanian deadlift tạ đơn, Nâng tạ đơn sang ngang, Plank. Không có lựa chọn "không dụng cụ" ngay từ đầu.
4. **Bắt đầu buổi tập (Toàn thân A).** Mỗi bài có một câu hướng dẫn tiếng Việt và ô kg, rep, nút tick. Tick set 1 lần đầu thì hệ điều hành hỏi quyền thông báo (bằng tiếng Anh). Chị cho phép. Đồng hồ nghỉ 2:00 hiện ở thanh dưới màn hình với "+15 giây" và "Bỏ qua".
5. **Gián đoạn 1: `bg 20` lúc đang nghỉ.** Quay lại thấy đồng hồ 0:15, đếm đúng theo thời gian thật (đã trôi hơn 1 phút 45 giây). Nhưng bàn phím số tự bật lên lại ở ô kg vừa gõ. Hơi phiền.
6. **Gián đoạn 2: về màn hình chính Android chờ hết giờ nghỉ.** Với set 1 (lần đầu, lúc vừa cấp quyền thông báo) chờ qua hết giờ nghỉ nhưng KHÔNG có thông báo nào của GymFood (xem `u06-20-notif.png`). Với set 2, ra màn hình chính, chờ 125 giây, kéo thanh thông báo xuống thì có "GymFood: Hết giờ nghỉ" (`u06-22-notif2.png`). Thông báo chỉ có đúng 3 chữ, không nói bài nào, set mấy.
7. **Gián đoạn 3: `stop` (đóng hẳn app) lúc đang nghỉ, đợi 30 giây, `launch`.** Màn hình tối khoảng 2–3 giây rồi vào tab Nhật ký (không phải buổi tập). Bấm tab Lịch tập thì buổi tập còn nguyên (3/17 set, tick đủ, "6 phút"), đồng hồ nghỉ đúng 0:36 (khớp thời gian thật). Không có dòng nào ở Nhật ký nhắc "đang có buổi tập dở".
8. **Gián đoạn 4: `bg 60` lúc nghỉ 0:45.** Quay lại thấy "Hết giờ nghỉ" và nút "Đóng". Số set 4/17 đúng.
9. **Plank (bài tính giờ).** Có ô "giây" mặc định 30 và nút tick. App không có đồng hồ bấm giờ cho plank: chị phải tự đếm. Dòng gợi ý dưới Plank vẫn là "chọn mức tạ mà hết set vẫn còn làm thêm được 2–3 rep" (sai với bài tính giờ).
10. **Đổi bài.** Bấm "Đổi bài" ở bài Đẩy ngực nằm sàn thì đổi thành "Hít đất" (Push-up, nhãn "kg thêm"). Rất có ích với người không có tạ. Nhưng gợi ý "chọn mức tạ..." vẫn hiện.
11. **Chụp món (thư viện) rồi ra nền.** Chọn ảnh, hiện "Đang nhận diện món... 0 giây — Thường mất vài chục giây. Cứ qua tab khác, app vẫn chạy". Bấm `bg 20`, quay lại thì đã tự lưu bữa vào nhật ký: Cơm trắng 260 kcal + Sườn nướng 320 kcal, "Đã lưu vào nhật ký. Món nào sai thì bấm vào sửa" (`u06-33-after-bg-analyze.png`). Rất tốt.
12. **Sửa món.** Bấm vào Cơm trắng: màn "Sửa món" có "Đổi thành" (Món khác A/B/Sườn nướng), Tên món, Số gram kèm nút -, +, ×0,5 / ×0,75 / ×1 / ×1,5 / ×2, Cách nấu, "Tự nhập số", nút Lưu to ở đáy. Chọn ×0,75 và Lưu thì 260 kcal xuống 195 kcal, tổng bữa cập nhật 515. Dễ dùng.
13. **Chụp bằng camera rồi bị tắt app giữa chừng.** Chụp ảnh bằng camera hệ thống, chấp nhận, màn "Đang nhận diện món" hiện, chị `stop` ngay (như điện thoại bị đóng) rồi mở lại sau 10 giây. Bữa thứ hai KHÔNG có trong nhật ký, không có dấu vết nào cho biết ảnh đã chụp (xem `u06-41-after-kill.png`). Buổi tập vẫn còn (4/17).
14. **Xong buổi.** Bấm "Xong buổi" (nút lớn ở đáy) lúc mới 4/17 set thì lưu ngay "Đã lưu buổi tập, 4 set" mà không hỏi lại, và tính là 1/3 buổi của tuần. Chuyển sang gợi ý "Toàn thân B".

## 3. Bảng vấn đề

| ID | Màn hình | Chuyện gì xảy ra | Chị mong đợi | Loại | Mức độ | Cách tái hiện | Ảnh |
|---|---|---|---|---|---|---|---|
| u06-1 | Lịch tập / Đổi lịch | Chọn "Ở nhà" vẫn yêu cầu một cặp tạ đơn chỉnh được cân. Không có lựa chọn "không dụng cụ" hay "chỉ có tạ nhỏ". | Có lịch hoàn toàn không dụng cụ cho mẹ bỉm sữa. | Thiếu tính năng | Khó chịu (nặng với người không có tạ) | Lịch tập > Đổi lịch > Ở nhà | `u06-12-home.png` |
| u06-2 | Lịch tập / phiên tập | Muốn không dụng cụ thì phải vào từng bài bấm "Đổi bài" (mới biết ra Hít đất). Nút "Đổi bài" chỉ hiện ở bài đang mở, chữ nhỏ gạch chân. | Có sẵn lựa chọn hoặc gợi ý bài thay thế. | UX khó dùng | Khó chịu | Bắt đầu tập, mở bài Đẩy ngực nằm sàn, bấm Đổi bài | `u06-43-swap.png` |
| u06-3 | Thông báo hết giờ nghỉ | Với set đầu tiên (lúc hệ điều hành vừa hỏi quyền thông báo), hết giờ nghỉ không có thông báo nào ở màn hình chính. Set sau thì có. | Thông báo hiện từ set đầu. | Lỗi | Khó chịu | Tick set đầu > Allow > về màn hình chính, chờ hết giờ nghỉ > mở thanh thông báo | `u06-20-notif.png` (không có), `u06-22-notif2.png` (có) |
| u06-4 | Thông báo hết giờ nghỉ | Nội dung chỉ "Hết giờ nghỉ", không nói bài nào, set kế tiếp. Bấm vào thì không biết có về đúng buổi tập không (chưa kiểm). | "Hết giờ nghỉ: Đẩy ngực, set 2". | Chữ khó hiểu | Nhỏ | Tick set, về màn hình chính, chờ | `u06-22-notif2.png` |
| u06-5 | Hộp thoại quyền thông báo | Hiện đột ngột ở lần tick set đầu, tiếng Anh ("Allow GymFood to send you notifications?"), app không giải thích trước vì sao cần. | Có câu giải thích tiếng Việt trước khi hỏi. | Chữ khó hiểu | Nhỏ | Tick set đầu tiên của app | `u06-17-set1.png` |
| u06-6 | Buổi tập, sau khi ra nền | Bàn phím số tự bật lại ở ô kg vừa nhập khi quay lại app. | Quay lại thấy buổi tập sạch, không bàn phím. | UX khó dùng | Nhỏ | Nhập kg, ẩn bàn phím, tick set, `bg 20` | `u06-19-bg20.png` |
| u06-7 | Mở lại app sau khi bị đóng | Mở lại vào tab Nhật ký, không nhắc "đang có buổi tập dở, tiếp tục?". Phải tự biết bấm vào Lịch tập. Biểu tượng tạ nhỏ trên thanh trạng thái Android có hiện khi đang tập. | Banner "Tiếp tục buổi tập" ở Nhật ký, hoặc mở thẳng vào buổi tập. | UX khó dùng | Nhỏ | Đang tập, `stop`, `launch` | `u06-25-after-stop2.png`, `u06-26-plan-after.png` |
| u06-8 | Chụp món, đang nhận diện | Nếu app bị đóng trong lúc nhận diện, bữa ăn biến mất không dấu vết (ảnh vừa chụp mất, nhật ký không có). | Mở lại thấy "Có 1 ảnh chưa xử lý xong, thử lại?" hoặc đã lưu ảnh. | Mất dữ liệu | Khó chịu | Chụp ảnh bằng camera, chấp nhận, `stop` ngay, `launch` | `u06-40-analyzing2.png`, `u06-41-after-kill.png` |
| u06-9 | Phiên tập, bài tính giờ (Plank) | Không có đồng hồ bấm giờ cho bài tính giây, phải tự đếm; dòng gợi ý vẫn nói về "mức tạ", "2–3 rep". | Nút bấm giờ 30 giây hoặc gợi ý đúng cho bài giữ tư thế. | Thiếu tính năng / Chữ khó hiểu | Khó chịu | Bắt đầu tập, mở Plank | `u06-28-plank.png` |
| u06-10 | Phiên tập, bài Hít đất sau khi đổi | Cột ghi "kg thêm" và gợi ý "chọn mức tạ" vẫn giữ nguyên, không hợp với hít đất. | Gợi ý theo bài. | Chữ khó hiểu | Nhỏ | Đổi bài Đẩy ngực nằm sàn thành Hít đất | `u06-43-swap.png` |
| u06-11 | Tên bài | Có tên tiếng Anh nhỏ phía trên ("Dumbbell floor press", "Push-up") nhưng Goblet squat, Romanian deadlift, Pullover, Bulgarian split squat để nguyên tên tiếng Anh, chị không hình dung được động tác. Chỉ có câu mô tả ngắn, không có hình/video. | Có hình hoặc video ngắn mỗi bài. | Thiếu tính năng | Khó chịu | Mở bất kỳ bài nào | `u06-16-start.png` |
| u06-12 | Xong buổi | Bấm "Xong buổi" khi mới làm 4/17 set là lưu luôn, không hỏi, và tính 1/3 buổi trong tuần. "Bỏ buổi này" nằm ngay dưới "Xong buổi". | Hỏi xác nhận khi chưa đủ set; cho tính buổi rút ngắn. | UX khó dùng | Nhỏ | Tập 4 set rồi bấm Xong buổi | `u06-44-done.png`, `u06-27-bottom.png` |
| u06-13 | Cài đặt, nhập mã | Từ banner "Nhập key" sang Cài đặt, ô nhập mã nằm rất xa (phải cuộn qua vài màn hình), gây lạc. (Ô địa chỉ máy chủ chỉ ở bản test, không tính.) | Banner dẫn thẳng tới ô nhập mã. | UX khó dùng | Khó chịu | Nhật ký > Nhập key | `u06-02-key.png`, `u06-08-set.png` |
| u06-14 | Cài đặt, nhập số đo | Khi bấm vào ô tuổi/cao/nặng, màn hình tự cuộn nên ô dịch chuyển; bấm nhanh thì rơi nhầm ô. | Ô đứng yên khi gõ. | Lỗi | Nhỏ | Cài đặt > bấm ô Tuổi, gõ, bấm ô Cao | `u06-05-goal.png` |
| u06-15 | Cài đặt, tính mục tiêu | Giảm mỡ cho nữ 60 kg ra 1.420 kcal, không hỏi "đang cho con bú / sau sinh", không cảnh báo. | Có lựa chọn cho mẹ cho con bú hoặc cảnh báo không ăn quá thấp. | Thiếu tính năng | Khó chịu | Nhập 29 tuổi, 160, 60, Giảm mỡ, Tập 1–3 buổi, Tính mục tiêu | `u06-06-goal2.png` |
| u06-16 | Nhật ký, thẻ "App đoán đúng" | Sau khi chị sửa gram (200 g xuống 150 g) vẫn hiện "App đoán đúng 100%, 2/2 món". Chữ "Mục tiêu 96%" không rõ nghĩa. | Sửa số lượng thì tính là đoán chưa chuẩn, hoặc giải thích. | Chữ khó hiểu | Nhỏ | Sửa gram một món rồi về Nhật ký | `u06-36-home2.png` |
| u06-17 | Màn hình Chụp món sau khi chụp | Nền mờ phía sau kết quả vẫn là ảnh được chụp, gồm số "2.200 kcal còn lại" của ảnh mẫu (do ảnh test là ảnh chụp màn hình), khó nhìn. | (Chỉ ghi nhận, do ảnh test.) | Giao diện xấu | Nhỏ | Chọn ảnh từ thư viện | `u06-33-after-bg-analyze.png` |

## 4. Đánh giá dùng một tay (màn 1080x2400, nửa trên y < 1200 khó với)

Dễ với ngón cái (nửa dưới):
- Thanh tab 5 nút ở đáy (y ≈ 2267), rộng, dễ.
- Chụp món: nút chụp ảnh tròn lớn (y ≈ 1790) và nút "Thư viện" (y ≈ 1790) ở nửa dưới.
- Sửa món: nút "Lưu" to ở đáy (y ≈ 2240); ×0,5…×2 ở y ≈ 1133 (vừa tầm).
- Phiên tập: nút tick, ô kg/rep ở y 900–1400, "Xong buổi" ở đáy, đồng hồ nghỉ ở thanh dưới (y ≈ 2110) chữ to.
- Kết quả bữa ăn: "Thêm món" và "Xong" ở y ≈ 2098.
- Lịch tập: "Bắt đầu tập" ở y ≈ 1360 (hơi cao so với ngón cái nhưng với tới).

Khó với (nửa trên):
- "Đổi mục tiêu" (y ≈ 223) trên Nhật ký, "Đổi lịch" (y ≈ 223) ở Lịch tập, "Hủy" ở Sửa món (y ≈ 206), nút quay lại "<" của phiên tập (y ≈ 205), đồng hồ tổng số set (trên cùng).
- Ô "Tên món" ở Sửa món (y ≈ 665).
- Nút "+15 giây" và "Bỏ qua" của đồng hồ nghỉ chữ nhỏ gạch chân, nhỏ so với ngón cái dù nằm ở nửa dưới (y ≈ 2110).
- "Thêm set / Bớt set / Đổi bài" là link nhỏ gạch chân, dễ bấm nhầm.

Kết luận: các thao tác chính trong lúc tập và ghi bữa ăn đều ở nửa dưới, dùng một tay ổn. Nút phụ ở góc trên phải thì phải đổi tay.

## 5. Điều chị thích

- Buổi tập sống sót qua mọi kiểu ngắt quãng: ra nền 20 giây, 60 giây, đóng hẳn app rồi mở lại. Số set vẫn đúng, đồng hồ nghỉ đếm theo giờ thật.
- Tick một nút là tự sang bài kế, tự bật đồng hồ nghỉ.
- Nhận diện món chạy ngầm, ra nền rồi vào lại thấy bữa đã tự lưu.
- Màn Sửa món rõ ràng, có ×0,5/×0,75, tính lại calo tức thì.
- "Đổi bài" ra được Hít đất khi không có tạ.
- Giao diện tối dễ nhìn, chữ tiếng Việt tự nhiên, câu hướng dẫn mỗi bài ngắn gọn.

**3 mong muốn lớn nhất**
1. Lịch tập ở nhà thật sự không dụng cụ (hoặc tạ nhỏ), kèm hình/video hướng dẫn và đồng hồ bấm giờ cho plank.
2. Không bao giờ mất bữa ăn khi app bị đóng giữa chừng, và banner "Tiếp tục buổi tập" khi mở lại.
3. Mục tiêu calo có lựa chọn cho mẹ cho con bú / sau sinh, kèm thông báo hết giờ nghỉ nói rõ bài và set kế tiếp, hiện từ set đầu tiên.

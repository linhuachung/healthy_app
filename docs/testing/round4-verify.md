# Kiểm lại sửa lỗi vòng 4 (17/12/2026)

Máy: `emulator-5560` (Android 15, 1080x2400, cỡ chữ 1,0). APK `D:/dev/snapshots/review2/app.apk` (19:32 ngày 17/12), cài bằng `install -r` đè lên APK 19:05. Máy chủ AI giả cổng 8787. Chỉ dùng adb. Không sửa `src/`, không build.

## Kết quả

| # | Mục | Kết quả |
| --- | --- | --- |
| 1 | Lưu dữ liệu lớn (chia mảnh) và nâng cấp từ định dạng một dòng | ĐẠT |
| 2 | Kg `1.000` lưu thành 1000; 21,25 kg điền sẵn `21,25` | ĐẠT (còn một lỗi hiển thị nhỏ ở lịch sử, xem M2) |
| 3 | Nhãn giờ không đè số lớn (3 và 4 chữ số) | ĐẠT (còn một lỗi nhỏ ở cung trong, xem M1) |
| 4 | Mã `slow`, bấm Home, đợi 12 giây, mở lại | ĐẠT (2 lượt hợp lệ, cả hai tự gửi lại và nhận diện được) |
| 5 | Nút Back hệ thống trong buổi tập | ĐẠT |
| 6 | Xóa cân nặng đã ghi | ĐẠT |

## Bằng chứng

### 1. Dữ liệu lớn

- Nâng cấp: trên APK cũ, khôi phục file 30 bữa (mỗi ảnh nhỏ 52.262 ký tự) thành một dòng `gymfood.meals.v1` dài 1.573.871 byte. Cài đè APK mới: mở bình thường, đủ 30 bữa, 30 ảnh; dữ liệu đã chuyển thành 4 mảnh.
- Trên APK mới, khôi phục file 70 bữa: dòng đầu `\x01chunks:2:8`, 8 mảnh, mỗi dòng tối đa 400.016 byte, tổng 3.149.871 byte, 70 bữa, 60 ảnh (đúng giới hạn `THUMBS_KEPT`).
- `force-stop` rồi mở lại: đủ 70 bữa, không có màn "tải lỗi".
- Xóa một bữa, mở lại: 69 bữa. Thêm một bữa bằng Chụp món, mở lại: 70 bữa, 60 ảnh. Mảnh của lần lưu trước được dọn, không còn dòng thừa.

### 2. Kg

- Gõ `1.000` x 10 (squat), `21.25` x 10 (đẩy ngực). Trong `gymfood.training.v1`: `"kg":1000`, `"kg":21.25`.
- Lịch sử: "2 set, 10.213 kg tổng", "1.000 kg × 10".
- Tập tiếp B, C rồi mở lại buổi A: squat điền `1000`, đẩy ngực điền `21,25`.

### 3. Đồng hồ calo

Đã xem tiếng Việt và tiếng Anh với số còn lại 5, 200, 450 (vượt), 500, 505, 900, 1.200, 1.770. Không nhãn nào đè số lớn. Trên APK cũ, trường hợp 505 còn đè ("19:21" đè chữ "5").

### 4. Rời app khi đang phân tích

Logcat: Home lúc 19:43:43, hệ thống hủy socket của app (`Destroyed live tcp sockets for uids={10209}`) lúc 19:43:48, trước khi máy chủ trả lời (8 giây). Mở lại lúc 19:43:55: 2 giây sau màn hình là "Đang nhận diện món... 2 giây" (đã tự gửi lại), sau đó ra kết quả. Không hiện lỗi mạng. Nguyên nhân của lỗi B3 ở vòng 4 là Android cắt socket của app chạy nền.

Một lượt đầu không tính: lệnh đọc giao diện chờ hoạt ảnh xong nên Home được bấm sau khi đã có kết quả.

### 5. Back trong buổi tập

Back lần 1: về trang chính tab Lịch tập (có "Tập tiếp buổi đang dở"). Back lần 2: về Nhật ký.

### 6. Xóa cân nặng

Có 70,5 kg (ngày 14/12, nạp sẵn) và 72,5 kg (ghi qua app). Xóa 72,5 (bấm hai lần): dòng biến mất, mở lại app vẫn không có. Xóa nốt 70,5 rồi mở lại: lịch sử trống. Trong kho còn `{"at":…,"noImport":true}`, đúng thiết kế để không nhập lại từ ứng dụng Sức khỏe (đồng bộ Sức khỏe chưa kiểm).

## Lỗi mới (nhỏ)

### M1. Nhãn giờ ở nửa dưới bên trái đè cung trong của đồng hồ

- Tái hiện: mục tiêu 1.800, năm bữa 260 kcal (còn 500), tiếng Anh: "7:26 PM" bị cung cam cắt qua chữ "7". Ba bữa 200 kcal (còn 1.200): "7:30 PM" cũng vậy.
- File nghi ngờ: `src/features/diary/dialLabels.ts`, `DayDial.tsx`.

### M2. Lịch sử tập làm tròn 21,25 kg thành 21,3 kg

- Tái hiện: ghi set 21,25 kg x 10, mở buổi đó trong "Đã tập": "21,3 kg × 10". Dữ liệu lưu và ô điền sẵn vẫn đúng 21,25.
- File nghi ngờ: `src/features/training/format.ts` (dòng 36, `t.fmt(g.kg)`).

### Ghi chú (không phải lỗi người dùng thấy)

Mỗi lần mở app, toàn bộ bữa ăn được ghi lại một lần (số hiệu mảnh tăng sau mỗi lần mở), do `useEffect` gọi `saveMeals` ngay khi nạp xong (`src/app/useAppData.ts`, dòng 46–48). Với 3 MB ảnh là ghi 3 MB mỗi lần mở.

## Trạng thái để lại trên máy

Không đổi cài đặt hệ thống (cỡ chữ 1,0). App: tiếng Việt, tối, mã truy cập `test`; dữ liệu là dữ liệu thử (lịch sử cân nặng trống, 3 buổi tập, vài bữa ăn). Đã xóa các file tạm do lượt này đẩy vào máy.

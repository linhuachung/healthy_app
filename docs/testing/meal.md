# Kiểm thử E2E: chụp món, nhật ký, màn bữa ăn, sửa món, "Ăn gì tiếp?"

Ngày 14/12/2026 (giờ của máy ảo). Máy: `emulator-5554`, Android 15, 1080x2400. Bản đang thử: `D:/dev/snapshots/refactored/app.apk` (đã cài lại sau khi so với baseline). Máy chủ giả: `e2e/mock-server.mjs` cổng 8787. Các ca "món không chắc" và "chờ quá 45 giây" dùng thêm một máy chủ giả tạm của tester ở cổng 8790 (đã tắt).

Ảnh chụp màn hình: `D:/dev/snapshots/tester1/` (cột Bằng chứng ghi tên file, bỏ đuôi `.png`). "-" nghĩa là chỉ đọc từ cây giao diện (uiautomator), không lưu ảnh riêng.

Cột Baseline chỉ điền cho ca lỗi (theo quy ước chỉ so baseline khi có lỗi).

**Tổng: 50 đạt, 4 không đạt, 9 chưa kiểm thử.** Không thấy lỗi nào do đợt tách module: 3 lỗi đã chạy lại trên baseline đều có y như vậy, lỗi còn lại dùng nguyên chuỗi cũ.

## Chụp món

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| C1 | Chưa có mã: đầu Nhật ký hiện nhắc và nút "Nhập key" | Đạt | 01-fresh-today | |
| C2 | Chưa có mã: bấm "Chụp ảnh" hoặc "Thư viện" thì sang Cài đặt | Đạt | 03-shutter-nokey | |
| C3 | Từ chối quyền camera: hiện thông báo lỗi | Đạt (câu chữ xem lỗi L4) | 08-camera-denied | |
| C4 | Chụp bằng camera máy ảo, đang ở tab Chụp món: mở thẳng kết quả (580 kcal, 26% calo, 25% protein) | Đạt | 10-camera-result | |
| C5 | Chọn ảnh `meal.png` từ thư viện | Đạt | 26-empty, m-toast.log | |
| C6 | Đầu màn ghi calo/protein còn lại | Đạt | 26-empty | |
| C7 | Đầu màn ghi "đã vượt ... kcal, đủ protein rồi" | Đạt | 35-waiting | |
| C8 | Đang chờ: vạch quét, đếm giây, câu nhắc, nút Hủy, tab có vòng quay | Đạt | 35-waiting | |
| C9 | Quá 45 giây đổi câu nhắc ("Hơi lâu hơn mọi khi") | Đạt (49 giây) | 42-hang-slow | |
| C10 | Hủy khi đang chờ: máy chủ trả lời sau đó cũng không lưu bữa | Đạt | 43-cancelled | |
| C11 | Giảm chuyển động (`transition_animation_scale=0`): không còn vạch quét | Đạt | 44-reduce1, 45-reduce2 | |
| C12 | Nhật ký có nút "Đang nhận diện món… bấm để xem", bấm thì về tab Chụp món | Đạt | - | |
| C13 | Xong khi đang ở tab khác: chỉ hiện toast "Tìm thấy 2 món"; "Xem" mở bữa | Đạt | 38-toast, `background-toast.yaml` | |
| C14 | Không thấy món (`empty`): Chụp lại, Tự thêm món, Bỏ ảnh | Đạt | 26-empty, `errors.yaml` | |
| C15 | "Tự thêm món" tạo bữa trống, "Chưa có món nào. Bấm Thêm món." | Đạt | 27-manual-meal | |
| C16 | Nhật ký có nút "Xem lại ảnh vừa chụp" khi còn lỗi hoặc không thấy món | Đạt | - | |
| C17 | Mã sai (`bad`): "Mã truy cập không đúng." và Thử lại / Chụp ảnh khác / Bỏ | Đạt | 30-bad-code, `errors.yaml` | |
| C18 | `limit`: thông báo hết hạn mức; đổi mã rồi Thử lại thì ra kết quả | Đạt | 31-limit, 32-retry-ok | |
| C19 | Không kết nối được (cổng đóng): "Không kết nối được. Kiểm tra lại mạng." | Đạt | 48-network | |
| C20 | "Chụp ảnh khác" mở camera; thoát camera thì lỗi cũ còn nguyên; "Bỏ ảnh này" về màn đầu | Đạt | - | |
| C21 | Yêu cầu gửi đi có gợi ý từ lần sửa tên và ảnh món cũ (2 ảnh: 1 tham chiếu + 1 mới) | Đạt (xem log máy chủ tạm) | - | |

## Nhật ký

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| N1 | Đồng hồ calo: còn lại, đã ăn/mục tiêu, carb, fat, cung theo từng bữa | Đạt | 24-today-dial | |
| N2 | Ăn quá: "kcal ăn dư", "Đủ protein rồi" | Đạt | 33-over-today | |
| N3 | Thanh protein và "Còn thiếu ... g" | Đạt | 24-today-dial | |
| N4 | Độ đúng: 33% (1/3) sau khi đổi tên 1 món và thêm 1 món sót; mốc 96% | Đạt | 19-today-after-edits | |
| N5 | Danh sách bữa hôm nay: tên món, giờ, protein, kcal, ảnh thu nhỏ; bữa trống ghi "Chưa có món" | Đạt | 33-over-today | |
| N6 | Đóng app (force-stop) rồi mở lại: dữ liệu còn đủ | Đạt | 49-after-restart | |
| N7 | Đổi ngày rồi mở lại app: "Hôm nay" là ngày mới, bữa cũ vào nhóm 14/12/2026 | Đạt | 51-next-day, 52-next-day-older | |
| N8 | Qua nửa đêm khi app đang mở: tiêu đề tự đổi sang ngày mới | Đạt (15/12 sang 16/12) | 53-midnight-open | |

## Màn bữa ăn và sửa món

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| M1 | Tổng bữa, % mục tiêu ngày, phần "Trước đó" | Đạt | 39-unsure | |
| M2 | "Thêm 10 gram" / "Bớt 10 gram" và số liệu tính theo | Đạt (120 → 130 → 110 g) | - | |
| M3 | × 0,5 / 0,75 / 2 | Đạt (60/90/240 g; 160/240/640 kcal) | 11-editor | |
| M4 | "Hủy" không đổi gì | Đạt | `capture-edit-delete.yaml` | |
| M5 | Tự nhập calo: giữ đúng số đã gõ (500), không hỏi lại | Đạt | 13-manual-saved | |
| M6 | Đổi cách nấu: app hỏi lại và cập nhật số | Đạt | - | |
| M7 | Đổi tên: app hỏi lại và cập nhật số | Đạt | 14-renamed | |
| M8 | Hỏi lại bị lỗi: kcal hiện "?", cảnh báo, nút "Tính lại" | Đạt | 20-recalc-fail | |
| M9 | "Tính lại" sau khi sửa mã: hết trạng thái chờ | Đạt | - | |
| M10 | "Không có món này (app đoán sai)", "Không ăn món này", "Khôi phục" | Đạt | 15-removed-wrong, 16-removed-noteaten | |
| M11 | Thêm món bị sót; "Lưu" bị khóa khi chưa có tên; app tính số | Đạt | 17-add-dish, 18-added | |
| M12 | Ô "Tên món" tự bật bàn phím khi thêm món | **Không đạt (L3)** | 17-add-dish | Cũng lỗi |
| M13 | Món không chắc: "n món cần xem lại", chip "Đúng rồi" | Đạt | 39-unsure | |
| M14 | Chip tên gợi ý trên thẻ món đổi tên và tính lại | Đạt | 40-chip-rename | |
| M15 | Chip "Đổi thành" trong màn sửa món | Đạt | `background-toast.yaml` | |
| M16 | "Xóa bữa này", toast "Đã xóa bữa", "Hoàn tác" | Đạt | `capture-edit-delete.yaml` | |
| M17 | Toast tự tắt | Đạt (hết sau 8 giây, không đo chính xác 6 giây) | 29-toast-gone | |
| M18 | Nút Back của Android khi đang mở màn sửa món: đóng màn sửa | Đạt | - | |
| M19 | Nút Back của Android ở màn bữa ăn: quay về Nhật ký | **Không đạt (L1)** | 50-back-on-meal | Cũng lỗi |

## "Ăn gì tiếp?"

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| G1 | Gợi ý theo calo/protein còn lại, tổng cộng đúng (240+450 = 690 kcal, 71 g) | Đạt | 22-suggest | |
| G2 | "Gợi ý khác" đổi loạt; "Đóng" có hiển thị | Đạt (chưa bấm "Đóng") | `suggestions.yaml` | |
| G3 | "Ăn món này" tạo bữa mới và đóng bảng gợi ý | Đạt | 23-after-eat | |
| G4 | Ẩn khi còn dưới 100 kcal / đã ăn quá | Đạt (ca ăn quá) | 33-over-today | |

## Phát hiện ngoài phạm vi chính

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| X1 | Cài đặt: bấm ô địa chỉ máy chủ thì ô phải nằm trên bàn phím | **Không đạt (L2)** | 55-settings-keyboard | Cũng lỗi (63-baseline-settings-kb) |
| X2 | Câu báo chưa cấp quyền camera đọc được tự nhiên | **Không đạt (L4)** | 08-camera-denied | Cùng chuỗi trong mã cũ (không chạy lại trên máy) |

## Lỗi và bước tái hiện

### L1. Nút Back ở màn bữa ăn thoát app (mức: trung bình)

1. Ở Nhật ký, mở một bữa.
2. Bấm Back của Android (hoặc vuốt cạnh).

Mong đợi: về Nhật ký. Thực tế: thoát ra màn hình chính của máy. Nghi ở `src/app/useNavigation.ts:20` và `src/app/Shell.tsx` (không có `BackHandler`; `closeMeal` chỉ gọi từ nút trên màn). Bản cũ cũng không có `BackHandler`, baseline thoát y như vậy.

### L2. Bàn phím che ô địa chỉ máy chủ (mức: trung bình)

1. Mở Cài đặt, đứng ở đầu trang.
2. Bấm ô "Địa chỉ máy chủ".

Thực tế: ô nằm dưới bàn phím, gõ mà không thấy chữ (lần đầu thử còn dính một ký tự thừa mà không biết). Nghi ở `src/features/settings/SettingsScreen.tsx:17` (chỉ có `automaticallyAdjustKeyboardInsets`, là thuộc tính của iOS). Baseline cũng vậy.

### L3. Thêm món không tự bật bàn phím (mức: thấp)

1. Mở một bữa, bấm "Thêm món".

Thực tế: không có bàn phím (`mInputShown=false`), phải bấm vào ô tên. Nghi ở `src/features/diary/DishEditor.tsx:82` (`autoFocus` trong `Modal` trên Android). Baseline cũng vậy.

### L4. Câu báo quyền camera bị lặp ý (mức: rất thấp)

"Chưa cấp quyền camera. Bật trong Cài đặt trong phần cài đặt máy." Ở `src/i18n/vi.ts:417`. Chuỗi này có sẵn trong `src/i18n.ts` cũ.

## Ghi chú (không tính là lỗi)

- Đổi **cách nấu** nhưng câu cảnh báo vẫn ghi "Chưa tính lại calo theo tên mới." (`src/i18n/vi.ts:67`, chuỗi cũ giữ nguyên).
- Calo tự nhập chỉ được giữ trong lần sửa đó. Lần sau đổi tên món thì app tính lại và ghi đè (500 thành 400). Nên xác nhận đây có phải ý muốn không.
- Danh sách cũ lấy 14 ngày **có bữa** gần nhất (`src/features/diary/TodayScreen.tsx:47`), không phải 14 ngày lịch: chỉnh đồng hồ tới 15 ngày sau vẫn thấy ngày 14/12. `FEATURES.md` ghi "14 ngày trước", nên làm rõ.
- Khi bàn phím số đang mở trong màn sửa món, nút "Lưu" bị che cho tới khi đóng bàn phím (54-editor-keyboard, chưa so baseline).

## Chưa kiểm thử

1. Rung (haptics), kể cả lỗi rung hai lần đã ghi trong `KNOWN_ISSUES.md`.
2. Đếm đủ 78 vạch trên đồng hồ (chỉ thấy nhãn "1 vạch = 28 kcal").
3. Giới hạn 100 món của độ đúng.
4. Giới hạn 3 ảnh món cũ khi có hơn 3 bữa đã sửa.
5. Giới hạn 14 ngày khi có hơn 14 ngày dữ liệu.
6. Lỗi quá giờ chờ (`timeout`), `refused`, `truncated`, trả lời hỏng.
7. Màn lỗi đọc dữ liệu và dải "Không lưu được".
8. Camera thật và ảnh món thật (máy ảo chỉ có cảnh giả); chất lượng nhận diện của AI (máy chủ giả).
9. Giao diện tiếng Anh, giao diện sáng và iOS.

## Flow Maestro (`e2e/flows/meal/`)

Cả 4 flow chạy đạt trên bản refactored (`setup.yaml` là flow con). Mỗi flow xóa dữ liệu app. Cần `e2e/mock-server.mjs` đang chạy và `/sdcard/Pictures/meal.png`.

| Flow | Cách chạy |
| --- | --- |
| `capture-edit-delete.yaml` | `maestro test` |
| `suggestions.yaml` | `maestro test` |
| `errors.yaml` | `maestro test -e CODE=empty` (hoặc `bad`, `limit`) |
| `background-toast.yaml` | `maestro test -e CODE=slow` |

`background-toast.yaml` phụ thuộc thời gian (toast 6 giây, máy chủ trả sau 8 giây) nên có thể chập chờn trên máy chậm.

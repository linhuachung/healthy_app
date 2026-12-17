# Kiểm thử E2E: Quét nhãn và mã vạch (tester 2)

## Môi trường

- Emulator `emulator-5560`, Android 15, 1080x2400. Bản refactor (`D:/dev/snapshots/refactored/app.apk`, sha1 trùng bản đã cài). So sánh với `D:/dev/snapshots/baseline/app.apk`. Sau khi test đã cài lại bản refactor.
- AI giả `e2e/mock-server.mjs` (cổng 8787). Những ca mock này không tạo ra được (không đọc được, thiếu calo/macro, 500/502/529, refusal, max_tokens, JSON hỏng, treo, chậm) dùng một mock tạm riêng ở cổng 8791 (nằm ngoài repo). Ca 401/429 test tay trên mock tạm với cùng nội dung trả lời; flow Maestro chạy trên 8787.
- Ảnh test là ảnh chụp màn hình đẩy vào thư viện, không phải nhãn thật. Lúc bắt đầu `/sdcard/Pictures` trên 5560 trống. Kết quả AI đều là dữ liệu giả, **độ đúng khi đọc nhãn thật chưa được test**.
- Open Food Facts gọi mạng thật.
- Ảnh chụp màn hình: `D:/dev/snapshots/tester2/` (tên trong cột "Bằng chứng"; tiền tố `base-` là baseline).

## Kết quả

34 ca đạt, 6 ca lỗi, 7 ca không test được hoặc chưa test.

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| 1 | Màn trống: hướng dẫn, Chụp nhãn, Thư viện, Quét mã vạch | Đạt | 01 | |
| 2 | Chọn ảnh từ thư viện | Đạt | 03 | |
| 3 | Hủy photo picker, không đổi gì | Đạt | | |
| 4 | Tối đa 3 ảnh, ẩn nút thêm, hiện "Tối đa 3 ảnh." | Đạt | 06 | |
| 5 | "Làm lại" xóa ảnh và kết quả | Đạt | | |
| 6 | Chụp bằng camera (chụp, Done) | Đạt | 23, 25 | |
| 7 | Hủy camera, ảnh cũ giữ nguyên | Đạt | | |
| 8 | Từ chối quyền camera (lần 1, 2, vĩnh viễn) hiện thông báo | Đạt (câu chữ lỗi, xem B6) | 22 | |
| 9 | Chưa có key/mã: "Chưa nhập API key hoặc mã truy cập." | Đạt | 04 | |
| 10 | Kết quả đọc được: xếp hạng, lý do, số trên 100 g, cảnh báo, thành phần | Đạt | 08 | |
| 11 | Nhãn không đọc được (câu mặc định và câu của AI), không có bảng thêm | Đạt | 20 | |
| 12 | Không có calo: hiện "không ghi", không cho thêm | Đạt (chữ lỗi, xem B5) | 26 | |
| 13 | Thiếu protein/carb/fat: cảnh báo "tính là 0", thêm được, tên mặc định "Sản phẩm" | Đạt | 27, 28 | |
| 14 | Gram trống, 0, chữ, số âm: nút "Thêm" bị khóa | Đạt | 10-grams-* | |
| 15 | Gram có dấu phẩy `12,5` (làm tròn 13 g, +12 kcal) | Đạt | 10-grams-12,5 | |
| 16 | Xem trước kcal/protein và tổng ngày theo gram | Đạt | 09 | |
| 17 | Thêm vào nhật ký: chuyển sang Nhật ký, món 150 g đúng 135 kcal / 15 P / 7,5 C / 4,5 F | Đạt | 13, 14 | |
| 18 | Đổi tab rồi quay lại giữ kết quả và số gram | Đạt | | |
| 19 | Đang đọc: vòng quay, đổi tab không mất, xong hiện kết quả | Đạt | 31 | |
| 20 | "Quét nhãn khác": ảnh mới thay sản phẩm cũ | Đạt | 52 | |
| 21 | 401 mã sai; 429 hết hạn mức | Đạt | 30-err-bad, 30-err-limit | |
| 22 | 529, refusal, max_tokens, JSON hỏng, sai schema: câu tiếng Việt đúng, giữ ảnh để thử lại | Đạt | 30-err-* | |
| 23 | Không kết nối được máy chủ AI | Đạt | 33 | |
| 24 | Máy chủ treo: báo "Chờ lâu quá" sau khoảng 130 giây | Đạt | 32 | |
| 25 | Quét mã vạch: chưa có quyền thì hiện "Cần quyền camera", nút xin lại, bị chặn hẳn thì mở Cài đặt máy, cấp xong quay lại thì có preview | Đạt | 41, 42, 43 | |
| 26 | Modal mã vạch đóng bằng nút trong app và nút Back của máy | Đạt | | |
| 27 | Gõ mã: dưới 8 số thì "Tra" bị khóa, tối đa 14 số, bàn phím không che ô | Đạt | 44 | |
| 28 | Tra 5449000000996: Coca-Cola, 44 kcal, carb 10,9, ghi nguồn Open Food Facts | Đạt | 46 | |
| 29 | Thêm sản phẩm mã vạch 330 g vào nhật ký (145 kcal) | Đạt | 47, 48 | |
| 30 | Đang tra: "Đang tra sản phẩm…" | Đạt | 50 | |
| 31 | Mã không tồn tại (00000000) | Đạt | 45 | |
| 32 | Mất mạng khi tra (airplane mode) | Đạt | 49 | |
| 33 | Tra được sản phẩm nhưng AI trả 401 | Đạt | 51 | |
| 34 | Thư viện ảnh hoạt động lại sau lỗi, lỗi cũ được xóa | Đạt | 05 | |
| B1 | Gõ gram: bàn phím che cả ô nhập, số xem trước và nút thêm | **Lỗi** | 09-grams-keyboard, base-09 | Cũng lỗi |
| B2 | Lỗi từ máy chủ trung gian hiện mã thô | **Lỗi** | 30-err-skey, 30-err-unreach, base-30-skey | Cũng lỗi |
| B3 | Gõ `1.500` thành 2 g | **Lỗi** | 10-grams-1.500, base-10-1500 | Cũng lỗi |
| B4 | Gram không giới hạn (99999999 → 89.999.999 kcal, vẫn cho thêm) | **Lỗi** | 10-grams-99999999, base-10-99999999 | Cũng lỗi |
| B5 | "không ghi kcal", "không ghi g protein" | **Lỗi** | 26, base-26 | Cũng lỗi |
| B6 | "Bật trong Cài đặt trong phần cài đặt máy." bị lặp ý | **Lỗi** | 22, base-22 | Cũng lỗi |
| N1 | Quét mã vạch thật bằng camera | Không test được: camera ảo không có mã vạch | | |
| N2 | Thông báo "chỉ gửi được N ảnh" | Không test được: giới hạn 4 ảnh, UI chỉ cho 3 | | |
| N3 | Open Food Facts trả 429, 404, quá 20 giây | Chưa test | | |
| N4 | Gọi thẳng API bằng key (`bad_key`) | Chưa test | | |
| N5 | Lỗi xử lý ảnh (`image_failed`, `photo_failed`) | Chưa test | | |
| N6 | iOS | Chưa test | | |
| N7 | Mã `empty` cho nhãn | Không áp dụng: mock chỉ dùng `empty` cho món ăn | | |

Không thấy lỗi nào mới do refactor trong phạm vi này. Cả 6 lỗi đều tái hiện trên baseline.

## Chi tiết lỗi

### B1. Bàn phím che bảng "Bạn ăn bao nhiêu?" (trung bình)

1. Phân tích một nhãn đọc được (hoặc tra mã vạch).
2. Bấm ô gram.

Bàn phím số phủ toàn bộ bảng dưới đáy. Người dùng không thấy số mình gõ, phần xem trước hay nút "Thêm vào nhật ký" cho tới khi đóng bàn phím.

Nghi ngờ: `src/features/label/LabelScreen.tsx:31` đặt `behavior` là `undefined` trên Android, trong khi `edgeToEdgeEnabled=true` và `targetSdk 36` làm `adjustResize` không còn co màn hình. `BarcodeScanner.tsx` dùng `behavior="padding"` và không bị che.

### B2. Mã lỗi thô từ máy chủ trung gian (trung bình)

1. Dùng máy chủ trung gian có khóa Anthropic sai, hoặc không tới được Anthropic.
2. Phân tích nhãn.

Màn hình hiện `server_key_invalid` hoặc `upstream_unreachable`. Đây là mã thật ở `server/src/handler.ts:75` và `:77`. `too_large` (`:33`), `bad_request`, `bad_json` cũng không có câu dịch (chưa test trên máy). Phản hồi không phải JSON thì hiện `HTTP 502 (Claude API)`.

Nghi ngờ: `src/infra/ai/claudeTransport.ts:79` ném nguyên `error.message`, `src/i18n/index.ts:12` hiện nguyên mã lạ, `src/i18n/vi.ts:401` (`errors`) thiếu khóa.

### B3. `1.500` bị đọc thành 1,5 g (thấp)

Gõ `1.500` vào ô gram: xem trước +2 kcal. App hiển thị số kiểu Việt ("2.200") nên người dùng dễ gõ như vậy. Nghi ngờ: `src/domain/shared/numbers.ts:3` (`parseNumber`).

### B4. Không chặn trên số gram (thấp)

Gõ `99999999`: nút "Thêm vào nhật ký" vẫn bật. Tôi không bấm thêm. Nghi ngờ: `src/features/label/AddToDiarySheet.tsx:11` (`eatenGrams`). Ô kg/rep bên lịch tập thì có chặn 1000.

### B5. Đơn vị đứng sau "không ghi" (rất thấp)

Khi thiếu calo hoặc protein, màn hình hiện "không ghi kcal", "không ghi g protein". Nghi ngờ: `src/features/label/LabelResultView.tsx:66-67`.

### B6. Câu báo quyền camera (rất thấp)

"Chưa cấp quyền camera. Bật trong Cài đặt trong phần cài đặt máy." Nghi ngờ: `src/i18n/vi.ts:417`.

## Ghi nhận, không tính là lỗi

- Đang đọc nhãn hoặc tra mã không có nút Hủy (tab Chụp món có). Máy chủ treo thì phải chờ khoảng 2 phút.
- Nhãn không có calo thì không có bảng thêm và không giải thích vì sao.
- Tra mã bị lỗi thì phải mở lại modal và gõ lại mã.
- Nút Back của Android ở màn gốc thoát app, mở lại thì ảnh và kết quả đang dở bị mất.

## Flow Maestro (`e2e/flows/label/`)

`add-to-diary`, `max-photos`, `barcode-typed`, `ai-error-bad-code`, `ai-error-limit` (dùng chung `setup`, `pick-photo`). Cả năm đã chạy đạt trên bản refactor. Cần mock ở cổng 8787, ít nhất một ảnh trong thư viện, và mạng cho `barcode-typed`.

Trên 5560 Maestro chạy không ổn định: nhiều lần dừng sớm với `device offline`, chạy lại thì đạt. Truyền chữ tiếng Việt qua `-e` trên Windows bị sai mã hóa nên câu chờ nằm trong file flow.

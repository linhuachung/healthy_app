# Kiểm thử E2E: cân nặng và số đo, Health Connect, cài đặt, sao lưu, khung app

Ngày 14-15/12/2026 (giờ máy ảo). Máy: `emulator-5560`, Android 15, 1080x2400, Health Connect có sẵn trong image. Phiên đầu chạy trên `D:/dev/snapshots/refactored/app.apk`. Giữa chừng điều phối viên khởi động lại máy và cài bản mới `D:/dev/snapshots/fixed/app.apk` (bản "hiện tại"): các ca sau đó chạy trên bản này. Ca nào chỉ chạy trên bản cũ thì ghi "(bản cũ)" ở cột Kết quả. Máy chủ giả `e2e/mock-server.mjs` cổng 8787; ca model và lỗi proxy dùng máy chủ giả tạm của tester (cổng 8790/8791, bản sao của mock có thêm mã `keyinv`, `unreach`; đã bỏ ngoài repo, dùng xong thì tắt).

Ảnh chụp: `D:/dev/snapshots/tester4/` (cột Bằng chứng ghi tên file, bỏ `.png`). "-" nghĩa là chỉ đọc từ cây giao diện (uiautomator) hoặc `dumpsys`.

Cột Baseline chỉ điền cho ca lỗi. Baseline = `D:/dev/snapshots/baseline/app.apk`; "chạy" nghĩa là đã cài và thử thật, "so mã" nghĩa là chỉ so mã nguồn trước khi tách module (chưa chạy).

**Tổng: 49 đạt, 7 không đạt, 11 chưa kiểm thử (67 ca).** Không thấy lỗi nào do đợt tách module: mọi lỗi dưới đây có y như vậy ở baseline (đã chạy hoặc mã giống hệt). 3 bản sửa của điều phối viên (Back, bàn phím, lỗi proxy) đều đạt.

## Khung app

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| K1 | Mở app lần đầu (xóa dữ liệu, 3 lần): tiêu đề "Hôm nay", thanh trạng thái và nội dung không bị cắt; cuộn thì nội dung dừng đúng dưới thanh trạng thái | Đạt | 00-first-launch, 02-first-1-a, 02-first-3-b, 01-today-scrolled | |
| K2 | Khung hình lúc khởi động nguội: nền trắng + biểu tượng mặc định ~1 giây rồi mới sang giao diện tối; khung chuyển tiếp làm biểu tượng thanh trạng thái bị cắt nửa trên (đây là ảnh "bị cắt" điều phối viên thấy) | Không đạt (nhẹ) | 70-fixed-first, 71-cold-2, 71-cold-6 | Có y như vậy (chạy): `baseline/second.png` cùng khung cắt |
| K3 | Chưa có mã: đầu Nhật ký có nhắc và "Nhập key" mở Cài đặt; lưu mã xong thì nhắc biến mất | Đạt | 01-today-scrolled, 49-today-haskey | |
| K4 | Android Back ở màn Cân nặng và số đo: về Nhật ký, không thoát app | Đạt (bản mới) | - | Bản cũ/baseline: thoát app (chạy), 23-back-from-body |
| K5 | Back ở tab Chụp món, Quét nhãn, Lịch tập, Cài đặt: về Nhật ký | Đạt (bản mới) | -, `back.yaml` | |
| K6 | Back ở Nhật ký: thoát app (đúng mong đợi) | Đạt | - | |
| K7 | Đóng app (force-stop) rồi mở lại: cân nặng, hồ sơ, mục tiêu, ngôn ngữ, giao diện, địa chỉ máy chủ, mã đều còn | Đạt | 07-after-restart-today, 44-light-restart | |
| K8 | Chuyển tab không mất việc đang gõ (gõ dở API key, sang Chụp món rồi về) | Đạt (bản mới) | - | |
| K9 | Toast "Đã xóa bữa" có "Hoàn tác", tự tắt sau ~6 giây | Đạt (bản cũ); bấm "Hoàn tác" chưa thử | 57-deleted-toast, 58-toast-gone | |
| K10 | Nhật ký có nút "Đang nhận diện… bấm để xem" và toast "Tìm thấy 2 món" khi chạy nền | Chưa kiểm thử (đã làm trong tay tester 1: `background-toast.yaml`; lần chạy của tôi lỡ nhịp 8 giây) | 77-progress, 78-toast | |
| K11 | Dữ liệu `body` hỏng (JSON sai): app mở bình thường, bản gốc cất sang `gymfood.body.v1.broken` | Đạt | 95-corrupt-json | |
| K12 | Dữ liệu `body` là JSON đúng nhưng sai kiểu (`{"a":1}`): app lỗi đỏ "undefined is not a function" ở TodayScreen, mở lại vẫn lỗi (xem L2) | Không đạt | 96-wrongshape | Có y như vậy (chạy): 97-baseline-wrongshape |
| K13 | Không đọc được dữ liệu: màn lỗi "Không mở được nhật ký…" và "Thử lại" | Chưa kiểm thử (không gây được lỗi đọc của AsyncStorage) | - | |
| K14 | Không lưu được: dải cảnh báo "Không lưu được…" | Chưa kiểm thử (không làm đầy bộ nhớ được) | - | |
| K15 | Máy chủ báo `server_key_invalid`: "API key trên máy chủ không dùng được. Báo người quản lý máy chủ." | Đạt (bản mới) | 74-keyinvalid | |
| K16 | Máy chủ báo `upstream_unreachable`: "Máy chủ không gọi được Claude. Lát nữa thử lại." | Đạt (bản mới) | 76-unreach | |
| K17 | Bàn phím mở: ô "Địa chỉ máy chủ" nằm ngay trên bàn phím, nhìn thấy được | Đạt (bản mới); nút "Lưu địa chỉ" nằm dưới bàn phím, phải cuộn | 72-kb-server | Bản cũ: bị che (đã biết) |
| K18 | Bàn phím mở: các ô số đo (Đùi) nhìn thấy được | Đạt (bản mới) | 73-kb-body | |

## Cân nặng và số đo

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| B1 | Chưa có số: "Chưa có số nào…", "Có 2 lần cân trở lên thì hiện biểu đồ.", nút Lưu số đo tắt | Đạt | 03-body-empty | |
| B2 | Cân nặng 700: không lưu, hiện "Có số trông không đúng, kiểm tra lại." | Đạt | 04-body-wrong | |
| B3 | Gõ "70,5" (dấu phẩy) và eo 80: lưu, hiện "70,5 kg", dòng lịch sử "Cân nặng (kg): 70,5, Vòng eo (cm): 80"; dòng Nhật ký "Gần nhất 70,5 kg" | Đạt | 05-body-saved | |
| B4 | Ghi thêm bắp tay 35 cùng ngày: gộp vào một dòng | Đạt | 06-body-merged | |
| B5 | Tắt rồi mở lại app: số đo còn | Đạt | 07-after-restart-today | |
| B6 | Xóa: bấm "Xóa" thì chuyển "Bấm lần nữa", bấm lần hai thì mất, màn về trạng thái trống | Đạt | 21-delete-confirm, 22-deleted | |
| B7 | Khôi phục 40 lần cân (76 kg hôm nay, 79,9 kg sau 39 ngày): biểu đồ 90 ngày, "Mỗi tuần giảm khoảng 0,7 kg. Tốc độ này ổn để giảm mỡ.", khoảng ngày 06/11–15/12 | Đạt | 87-body-restored | |
| B8 | Lịch sử chỉ 30 dòng (dòng cuối 16/11/2026) | Đạt | 88-history-end | |
| B9 | Cân 72,4 kg lệch hồ sơ: nút "Tính lại mục tiêu ăn theo 72,4 kg"; bấm thì kcal/protein đổi đúng công thức (nữ 30t 170cm sedentary, Lean: 1.570 kcal, 145 g) rồi nút biến mất; Cài đặt đọc lại các ô. Ca thứ hai: nam 30t 175cm 76 kg, Giảm mỡ: 2.150 kcal, 152 g (đúng) | Đạt | 45-light-body, 46-retarget, 87-body-restored | |
| B10 | Ít hơn 3 lần cân: "Cân ít nhất 3 lần trong hơn 10 ngày thì app mới tính được tốc độ." | Đạt | 05-body-saved | |
| B11 | Câu nhận xét tốc độ cho Tăng cơ / Giữ cân (slow, fast, up, down) | Chưa kiểm thử (chỉ thấy Giảm mỡ "ổn") | - | |
| B12 | Sau khôi phục, dòng có cân nặng ngoài khoảng (700) vẫn tồn tại chỉ còn ngày (bộ đếm "41 lần đo" tính cả dòng này); chưa xem nó hiện thế nào trong lịch sử (nằm ngoài 30 dòng đầu) | Chưa kiểm thử | 83-confirm | |
| B13 | Bước chân 7 ngày: nhãn ngày | Không đạt (nhẹ): hiện "08/12/" thừa dấu `/` (xem L3) | 13-health-allowed | Có y như vậy (chạy: xem mã `Body.tsx:159` baseline, `.slice(0, 6)` giống hệt) |

## Health Connect

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| H1 | "Đồng bộ với ứng dụng Sức khỏe", màn giới thiệu Health Connect, "Go back": hiện "Chưa cho phép đọc dữ liệu sức khỏe. Bật trong phần cài đặt quyền của máy." | Đạt (cả hai bản) | 09-health-goback, 91-denied | |
| H2 | "Get started" rồi "Don't allow" ở màn quyền: cùng thông báo | Đạt (cả hai bản) | 11-health-denied | |
| H3 | "Allow all" rồi "Allow": hiện bước chân 7 ngày (đều 0 vì máy ảo không có dữ liệu), không có lỗi | Đạt | 13-health-allowed, 92-allowed | |
| H4 | Lưu cân nặng khi đã cấp quyền: Health Connect có bản ghi 156,5 lb (= 71 kg) do GymFood, mục "Recent access" ghi GymFood | Đạt (bản cũ) | 16-hc-weight | |
| H5 | Xóa dữ liệu app (mất quyền), cấp lại, đồng bộ: cân nặng 71 kg đọc từ Health Connect vào app, giữ số đã ghi trong app của cùng ngày | Đạt (bản cũ) | 20-imported | |
| H6 | Chỉ cấp quyền đọc Bước chân (thiếu Weight): hiện biểu đồ bước chân nhưng kèm lỗi sai "Không đọc được dữ liệu sức khỏe. Android cần cài Health Connect." (xem L1) | Không đạt | 18-partial-steps-only | Mã giống hệt baseline (so mã `health.android.ts`) |
| H7 | Chỉ cấp quyền đọc Weight (thiếu Steps): không có cân nặng nào được nhập, cùng lỗi sai như H6 | Không đạt | 19-partial-weight-only | Mã giống hệt baseline (so mã) |
| H8 | Bước chân với dữ liệu thật (khác 0), thanh bước chân theo ngày | Chưa kiểm thử (không tạo được dữ liệu bước chân trong Health Connect) | - | |
| H9 | Xong buổi tập thì ghi phiên tập vào Health Connect | Chưa kiểm thử (thuộc tay tester Lịch tập) | - | |
| H10 | Xóa dòng cân nặng trong app rồi đồng bộ: có bị nhập lại từ Health Connect không | Chưa kiểm thử | - | |

## Cài đặt

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| T1 | Đổi sang English rồi về Tiếng Việt: Cài đặt, Nhật ký, Chụp món, Quét nhãn, Lịch tập, Cân nặng đều đổi ngôn ngữ và số (1,800 / 1.800) | Đạt | 32-en-settings, 34-en-today, 35-en-snap, 39-en-body | |
| T2 | Giao diện Tối / Sáng: đổi ngay, màu chữ thanh trạng thái đổi theo | Đạt | 40-light-settings, 44-light-restart | |
| T3 | "Theo máy": đổi `cmd uimode night yes/no` khi app đang mở thì app đổi ngay | Đạt | 41-system-light, 42-system-dark, 43-system-light-again | |
| T4 | Ngôn ngữ và giao diện còn sau khi tắt mở lại app | Đạt | 38-en-restart, 44-light-restart | |
| T5 | Chọn Opus 5.5: yêu cầu gửi lên máy chủ có `model=claude-opus-5-5` (Sonnet khi mặc định) | Đạt (bản cũ) | log máy chủ tạm | |
| T6 | Tính mục tiêu: nam 30t 170cm 70kg, 3–5 buổi, Lean body = 2.310 kcal, 140 g (đúng Mifflin-St Jeor: 2.507 − 200) | Đạt | 26-calculated | |
| T7 | Dưới 18 tuổi (16): không thâm hụt, hiện "Bạn dưới 18 tuổi nên app không đặt thâm hụt calo.", 2.620 kcal | Đạt | 27-under18 | |
| T8 | BMI < 18,5 (nam 70t 150cm 40kg): "BMI dưới 18,5…" và "Đã nâng lên mức tối thiểu 1.500 kcal." | Đạt | 28-lowbmi-floor | |
| T9 | Nữ cùng số đo: mức tối thiểu 1.200 kcal | Đạt | 29-female-floor | |
| T10 | Tự gõ 1800 kcal / 120 g: nút "Lưu mục tiêu" hiện, lưu xong Nhật ký và Cài đặt cùng đổi, còn sau khi mở lại | Đạt | 31-manual-saved | |
| T11 | Xóa ô calo: nút "Lưu mục tiêu" tắt | Đạt | - | |
| T12 | Cân nặng hồ sơ 700 kg vẫn tính được: 9.100 kcal, 1.400 g protein (hồ sơ không có cận trên, khác màn Cân nặng chặn 350 kg) (xem L4) | Không đạt (nhẹ) | 30-weight700 | Có y như vậy (so mã: `Settings.tsx:45` baseline cùng điều kiện) |
| T13 | Địa chỉ `http://example.com`: "Địa chỉ máy chủ phải bắt đầu bằng https://" | Đạt | 51-bad-server | |
| T14 | `http://10.0.2.2:8787` (bản debug) lưu được, hiện "Đang dùng: …", xuất hiện ô mã truy cập; mã lưu xong còn sau khi mở lại, "Xóa mã" hiện ra; có máy chủ thì mất ô API key | Đạt | 52-server-saved, 53-code-saved | |
| T15 | API key: lưu hiện "Key đã lưu trong vùng bảo mật của máy.", mở lại vẫn còn, "Xóa key" thì nhắc "Chưa có Claude API key" quay lại ở Nhật ký | Đạt | 48-key-saved | |
| T16 | Đoạn "Nên lưu vào iCloud Drive" ở thẻ Sao lưu hiện cả trên Android | Không đạt (nhẹ) | 85-settings-after | Có y như vậy (so mã: `i18n.ts:357` baseline) |
| T17 | "Mục tiêu: …" ở Nhật ký mở Cài đặt | Đạt | - | |
| T18 | Ô địa chỉ ẩn khi build có `SERVER_URL` | Chưa kiểm thử (không có build đó) | - | |

## Sao lưu và khôi phục

| # | Ca | Kết quả | Bằng chứng | Baseline |
| --- | --- | --- | --- | --- |
| R1 | "Sao lưu ra file": mở bảng Chia sẻ với `gymfood-2026-12-15.json` | Đạt | 80-share-sheet | |
| R2 | Nội dung file: `app=gymfood`, `version=1`, bữa ăn, cài đặt, lịch tập, số đo; không có API key hay mã truy cập | Đạt | - | |
| R3 | Khôi phục file không phải JSON: "File này không phải bản sao lưu của GymFood." | Đạt | 82-bad-backup | |
| R4 | Khôi phục JSON của app khác (`{"hello":"world"}`): cùng thông báo | Đạt | 82-bad-backup | |
| R5 | File đúng: hiện "File có 1 bữa ăn, 0 buổi tập, 41 lần đo. Khôi phục sẽ thay toàn bộ dữ liệu đang có.", bấm "Thôi" thì dữ liệu cũ nguyên (2.200/130) | Đạt | 83-confirm | |
| R6 | "Thay dữ liệu hiện tại": hiện "Đã khôi phục xong."; mục tiêu 2.500/160, Giảm mỡ, hồ sơ 30t/175/80, Opus, giao diện Sáng, bữa ăn và 40 lần cân đều khôi phục, các ô Cài đặt đọc lại; địa chỉ máy chủ và mã giữ nguyên | Đạt | 84-restored, 85-settings-after, 86-today-restored | |
| R7 | Lưu file sang nơi thật (Drive, Files) rồi khôi phục chính file đó | Chưa kiểm thử (máy ảo chưa đăng nhập Google; khôi phục dùng file đẩy bằng adb) | - | |
| R8 | Số lượng "lần đo" trong hộp xác nhận tính cả dòng không còn số đo nào (xem B12) | Chưa kiểm thử | 83-confirm | |

## Lỗi

**L1. Chỉ cấp một phần quyền Health Connect thì báo sai và không nhập được cân nặng (Trung bình)**
- Cách tái hiện: Cân nặng và số đo, "Đồng bộ với ứng dụng Sức khỏe", ở màn quyền chỉ cho Bước chân (hoặc chỉ Weight), bấm Allow. Hoặc `adb shell pm revoke … READ_STEPS` rồi đồng bộ lại.
- Kết quả: hiện "Không đọc được dữ liệu sức khỏe. Android cần cài Health Connect." dù Health Connect đã cài. Thiếu Weight thì có bước chân nhưng không nhập cân; thiếu Steps thì không nhập cân nặng nào.
- Nghi ngờ: `src/infra/health/health.android.ts:19` (`connect()` chỉ kiểm tra `granted.length`, không kiểm tra đủ Steps và Weight) và `src/features/body/useHealthSync.ts:19` (mọi lỗi khác `health_denied` đều đổi thành `health_unavailable`; nên bắt riêng SecurityException, hoặc đọc từng loại dữ liệu độc lập).
- Baseline: cùng mã (so mã).

**L2. Dữ liệu lưu đúng JSON nhưng sai kiểu làm app lỗi mãi mãi (Thấp đến trung bình)**
- Cách tái hiện: `run-as … sqlite3 databases/RKStorage "update catalystLocalStorage set value='{\"a\":1}' where key='gymfood.body.v1'"`, mở app.
- Kết quả: "Render Error undefined is not a function" ở `TodayScreen` (`latest(body, …)` gọi `.find` trên object); mỗi lần mở lại đều lỗi, người dùng không có cách thoát ngoài xóa dữ liệu app. Chỉ `JSON.parse` lỗi mới được cứu (cất sang `.broken`).
- Nghi ngờ: `src/infra/storage/repository.ts:15` (`read` không kiểm kiểu: meals/body phải là mảng, settings/training là object). Cùng lỗi với `meals`, `training`.
- Baseline: có y như vậy (chạy, 97-baseline-wrongshape).

**L3. Nhãn ngày ở thẻ Bước chân thừa dấu gạch chéo: "08/12/" (Thấp)**
- Cách tái hiện: cấp quyền Health Connect, bấm đồng bộ.
- Nghi ngờ: `src/features/body/StepsCard.tsx:21` (`t.day(...).slice(0, 6)` lấy 6 ký tự của `dd/mm/yyyy`, nên cần `slice(0, 5)`).
- Baseline: có y như vậy (`src/screens/Body.tsx:159` ở bản trước dùng cùng biểu thức).

**L4. Hồ sơ không có cận trên cho tuổi, chiều cao, cân nặng (Thấp)**
- Cách tái hiện: Cài đặt, gõ cân nặng 700, "Tính mục tiêu": 9.100 kcal, 1.400 g protein, và được lưu.
- Nghi ngờ: `src/domain/settings/targets.ts:30` (`isProfileComplete` chỉ có cận dưới; màn Cân nặng có `RANGE` 25–350 kg).
- Baseline: có y như vậy (so mã).

**L5. Câu "Nên lưu vào iCloud Drive" hiện trên Android (Thấp)**
- Nghi ngờ: `src/i18n/vi.ts:346` (và bản `en.ts` tương ứng); nên chọn câu theo nền tảng.
- Baseline: có y như vậy.

**L6. Khởi động nguội: nền trắng, biểu tượng mặc định, thanh trạng thái bị cắt trong khung chuyển tiếp (Thấp)**
- Cách tái hiện: `am force-stop` rồi `am start`, chụp liên tiếp: ~1 giây nền trắng với biểu tượng xanh mặc định, rồi mờ dần sang giao diện tối; khung chuyển có biểu tượng thanh trạng thái bị cắt nửa trên. Màn Nhật ký ở trạng thái ổn định (3 lần mở lần đầu, bản mới và bản cũ) không bị cắt; ảnh "bị cắt" điều phối viên thấy là khung chuyển tiếp này.
- Nghi ngờ: `android/app/src/main/res/values/styles.xml:3` (theme `AppTheme` không đặt `android:windowBackground` tối, không có theme splash); người dùng chế độ tối thấy chớp trắng.
- Baseline: có y như vậy (`baseline/second.png`).

## Flow Maestro (`e2e/flows/shell/`)

`setup.yaml` (xóa dữ liệu, mở app), `back.yaml` (Back về Nhật ký), `body.yaml` (chặn số ngoài khoảng, gộp cùng ngày, tắt mở lại, xóa hai lần), `settings-profile.yaml` (ngôn ngữ, giao diện, tính mục tiêu 2.310/140), `health-denied.yaml` (từ chối Health Connect). Chạy bằng `JAVA_TOOL_OPTIONS=-Dfile.encoding=UTF-8` (nếu không, YAML tiếng Việt bị đọc sai bảng mã). Tình trạng: `back.yaml` chạy qua các bước Back của 4 tab (tới bước cuối thì Maestro mất kết nối thiết bị); `body.yaml` chạy qua bước chặn số ngoài khoảng; các lần chạy sau đó Maestro báo `DeviceServerDiedException`/"device offline" trên emulator-5560 (máy ảo chập chờn khi hai tester cùng chạy Maestro), nên chưa có lần chạy xanh trọn vẹn cho cả năm flow. Các ca trong bảng được xác nhận bằng adb + uiautomator chứ không dựa vào các flow này; `settings-profile.yaml` và `health-denied.yaml` chưa chạy qua Maestro.

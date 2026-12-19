# p03 - Đề xuất cải tiến từ u03 (Bác Hùng, 58 tuổi, mắt kém, mục tiêu giảm cân và đi bộ)

Người viết: p03 (kỹ sư sản phẩm). Nguồn: `docs/testing/round5/users/u03-hung.md`, các ảnh `D:/dev/ux5/shots/emulator-5558/200327-a1, 200336-a2, 200355-b3, 200403-b4, 200416-c2, 200423-d1, 200432-d2, 200453-e2, 200536-g1, 200553-g4, 200617-i1`, và mã trong `src/`. Không sửa mã, không dùng giả lập.

## 0. Tóm tắt

Nhận định chung: phần lớn phàn nàn của bác Hùng là thật và có nguyên nhân trong mã, nhưng 3 chỗ là do máy chủ giả (xem mục "Hiện tượng do môi trường test"). Điểm đáng lo nhất không phải chữ tây mà là: (1) màn đầu tiên đổ lỗi cho "API key" dù bản thật dùng mã truy cập; (2) app không bao giờ hỏi tuổi/chiều cao/cân nặng, nên người mới thấy mặc định 2.200 kcal (`DEFAULT_SETTINGS`, `src/domain/settings/settings.ts:30`), cao hơn mức hợp lý cho bác (ước tính theo Mifflin-St Jeor, nam 58 tuổi, 165 cm, 74 kg, ít vận động đến vừa phải, mục tiêu giảm nhẹ: khoảng 1.600 đến 1.850 kcal; dev kiểm lại bằng `suggestTargets`); (3) quyền Health Connect bị từ chối thì chỉ có câu chữ, không có nút làm theo.

Bảng phân loại từng vấn đề của báo cáo:

| ID | Phân loại | Xác minh | Đề xuất |
|---|---|---|---|
| u03-1 | Chữ + UX (thật) | `src/i18n/vi.ts:22-23`, `src/app/Notices.tsx:10-15`, `src/app/Shell.tsx:83`. Câu "Claude API key" hiện cho mọi build, kể cả khi `SERVER_URL` có sẵn (lúc đó ô nhập key bị ẩn hẳn ở `ConnectionCard.tsx:29-39`, nên bảo "Nhập key" là chỉ sai chỗ). | p03-1 |
| u03-2 | UX (thật) | `src/app/Shell.tsx:60` `onNoKey: () => nav.go('settings')` và `src/features/capture/useCaptureJob.ts:92`: chuyển tab im lặng. | p03-2 |
| u03-3 | Một phần do môi trường test, một phần thật | Ô "Địa chỉ máy chủ" bị ẩn trong bản thật (`ConnectionCard.tsx:16`). Phần thật: thẻ kết nối nằm sau Ngôn ngữ, Giao diện (`SettingsScreen.tsx:22-23`) và nút lưu mã không có xác nhận "Đã lưu" ngoài dòng phụ đổi chữ (`ConnectionCard.tsx:32`). Địa chỉ đã lưu có hiện ("Đang dùng: ...", `vi.ts:376`) nhưng nằm ngay trên ô nhập và bị cuộn khỏi màn hình trong ảnh `200453-e2`. | p03-1 (phần mã truy cập) |
| u03-4 | UX (thật, nhẹ hơn báo cáo) | Số cân vừa lưu có hiện ngay ở thẻ đầu "74 kg" (`BodyScreen.tsx:69-73`, ảnh `200355-b3`); thiếu là lời báo "Đã lưu" và danh sách "Đã ghi" bị đẩy xuống sau thẻ Bước chân (`BodyScreen.tsx:100-102`). | p03-4 |
| u03-5 | UX (thật) | `BodyScreen.tsx:90-94`: 5 ô cùng cỡ, chỉ cân nặng là thứ đa số cần. | p03-4 |
| u03-6 | Thiếu tính năng + chữ (thật). Màn "Get started with Health Connect" là của hệ thống, tiếng Anh vì giả lập đặt tiếng Anh (môi trường test). | `src/infra/health/health.android.ts:26-35`, `src/features/body/syncHealth.ts:11`, `vi.ts:419-420`, `StepsCard.tsx:30-33`. Thư viện đã có sẵn `openHealthConnectSettings()` (`node_modules/react-native-health-connect/src/index.tsx:85`) nhưng app không dùng. Số bước chỉ hiện sau khi bấm đồng bộ tay (`useHealthSync.ts:13-20`), không có ở màn Nhật ký. | p03-5 |
| u03-7 | UX/chữ (thật) | `TodayScreen.tsx:67-84`, `vi.ts:42,53-57`. Đồng hồ + Carb/Fat/Protein + "1 vạch", "1 ô" là thiết kế cho người tập gym. | p03-6 |
| u03-8 | Chữ (thật), số liệu đúng theo thiết kế | `AccuracyCard.tsx:19-26`, `src/domain/meals/learning.ts:41-45`. "100%" là đúng theo định nghĩa: `dishOutcome` chỉ so TÊN món với tên AI đoán, nên sửa số gram (×0,5) không làm tụt phần trăm. "96%" là vạch cứng ở `AccuracyCard.tsx:24` (`left: '96%'`), không phải mục tiêu của người dùng. | p03-7 |
| u03-9 | Do môi trường test (cả hai chữ) | `e2e/mock-server.mjs:10`: máy chủ giả trả `ingredients: ['nguyên liệu']` và `alternatives: ['Món khác A','Món khác B']`. Bản thật do Claude trả tên thật. Việc nên làm: ẩn nút gợi ý khi không có gợi ý (đã đúng trong mã, nếu `alternatives` rỗng thì không hiện). Không đề xuất sửa. | - |
| u03-10 | Thiếu tính năng + chữ (thật) | `src/domain/training/plan.ts:9-41`: chỉ có 4 mục tiêu (`cut/bulk/lean/maintain`), tối thiểu 3 buổi (`types.ts:7`), bài chủ yếu tạ đòn; "Ở nhà" (`Place = 'home'`) có sẵn nhưng không phải mặc định và vẫn dùng tiếng "set/rep". Cardio có (`CARDIO`, `WeekCard.tsx`) nhưng nằm dưới danh sách tạ và chỉ ghi tay +10/+20/+30 phút. | p03-8 |
| u03-11 | Nhỏ, nửa thật | `src/app/TabBar.tsx:41`: nhãn đã `adjustsFontSizeToFit`, `maxFontSizeMultiplier={1.2}`; trong ảnh `200423-d1` "Chụp món" và "Quét nhãn" cách nhau chỉ vài px (tab `flex:1`, `paddingHorizontal: 2`). "Bị thanh dưới che" không phải lỗi: thanh dưới là anh em của vùng cuộn, không chồng lên (`Shell.tsx:171`); nội dung cuối chỉ cần cuộn. | p03-9 |
| u03-12 | Giao diện, phần lớn do môi trường test | Ảnh `200327-a1` là màn trống trước khi JS chạy; bản debug phải tải bundle từ Metro. `Shell.tsx:99` đã có `ActivityIndicator` nhưng chỉ hiện sau khi JS khởi động. `docs/KNOWN_ISSUES.md:26` ghi splash hệ thống chưa kiểm trên máy. | p03-9 (phần logo splash, P3) |
| u03-13 | Chữ (thật) | `vi.ts:342` `removeConfirm: 'Bấm lần nữa'` trong khi chỗ khác dùng "Bấm lần nữa để xóa" (`vi.ts:201`). | p03-4 |
| u03-14 | UX (thật) và gốc là thiếu onboarding | `GoalCard.tsx:17-21`: ô cân nặng chỉ lấy từ `settings.profile`, không lấy từ số cân đã ghi; chưa có profile thì trống. Nút "Tính lại mục tiêu theo X kg" chỉ hiện khi đã có profile (`BodyScreen.tsx:40,85`). | p03-3 |

Các đề xuất, sắp theo giá trị:

---

## p03-1: Thông báo "chưa kết nối" nói tiếng người, kèm nút đến đúng chỗ

- **Liên quan**: u03-1, u03-3 (phần mã truy cập). **Ưu tiên P0** (đây là chỗ khiến người dùng mới bỏ app ở màn đầu). **Công sức S-M**. **Cần phòng IT quyết**: không.
- **Vấn đề**: khung vàng "Chưa có Claude API key nên chưa chụp được." + nút "Nhập key" (ảnh `200336-a2`). Bản phát hành có `SERVER_URL` (`src/config.ts:6`, `README.md:42`) ẩn ô key, nên người dùng bấm "Nhập key" sẽ thấy ô "Mã truy cập" và đoạn "Xin mã từ người quản lý máy chủ" (ảnh `200453-e2`): ba cách gọi khác nhau cho một việc.
- **Nguyên nhân gốc**: `Notices.tsx` và `vi.ts:22-23` viết cho kịch bản người dùng tự có API key (bản dev). Không biết build có `builtInServer` hay không (`credentials.builtInServer`, `src/services/ports.ts:38`) nên chữ không phân biệt.
- **Thay đổi đề xuất**:
  1. `Notices` nhận thêm `builtInServer: boolean` (Shell lấy từ `useServices().credentials.builtInServer`). Chữ:
     - Có `builtInServer` (bản phát hành): vi `Chưa kết nối nên chưa chụp được món. Nhờ người đã cài app cho bạn nhập "mã truy cập" ở Cài đặt.` nút `Nhập mã truy cập`. en `Not connected, so photos can't be analysed yet. Ask the person who set up the app for your access code and enter it in Settings.` nút `Enter access code`.
     - Không có (bản dev/riêng): vi `Chưa kết nối với Claude nên chưa chụp được món. Vào Cài đặt để nhập khóa hoặc mã.` nút `Mở Cài đặt`. en `Not connected to Claude yet. Open Settings to add a key or code.` nút `Open Settings`.
  2. Bấm nút thì đi Cài đặt và cuộn lên thẻ kết nối: đơn giản nhất là đưa `ConnectionCard` lên đầu `SettingsScreen` khi `!hasKey` (truyền `connected` vào `SettingsScreen`); khi đã kết nối thì giữ thứ tự cũ để không đổi thói quen.
  3. Đổi `codeHelp` (`vi.ts:386`) từ "Xin mã từ người quản lý máy chủ." thành: vi `Mã do người đã đưa app cho bạn cấp. Chưa có thì hỏi họ.` en `Your access code comes from whoever gave you the app. Ask them if you don't have it.` Đổi tiêu đề `serverTitle` thành "Địa chỉ máy chủ" chỉ ở bản dev; không đổi gì ở bản phát hành vì thẻ này bị ẩn.
  4. Sau khi lưu mã thành công: hiện `Notice` xanh ngay trong thẻ: vi `Đã lưu mã. Giờ bạn có thể chụp món.` en `Code saved. You can snap meals now.` (`useConnection.saveCode`, hiện chỉ đổi dòng phụ).
- **Phương án khác**: (a) bỏ hẳn khung vàng khi chưa kết nối rồi chỉ báo lúc chụp: loại vì người dùng không biết vì sao app "không chạy"; (b) màn "chào mừng" 3 bước: nằm trong p03-3, không nhồi vào đây.
- **File sẽ sửa**: `src/app/Notices.tsx`, `src/app/Shell.tsx`, `src/features/settings/SettingsScreen.tsx`, `ConnectionCard.tsx`, `useConnection.ts`, `src/i18n/vi.ts`, `en.ts`.
- **Rủi ro**: nhỏ; không đụng dữ liệu lưu, quyền hay native. Chỗ dễ hỏng: `useConnectionStatus` đọc lại theo `tab` (`Shell.tsx:36`), nên đừng đổi sang cơ chế khác.
- **Cách kiểm**: test đơn vị thêm cho hàm chọn câu (tách thành hàm thuần `connectNotice(builtInServer)` nếu cần, để test bằng node, theo `docs/CONVENTIONS.md`). Maestro cần sửa: `e2e/flows/meal/setup.yaml:11-12,33` (chữ "Chưa có Claude API key nên chưa chụp được." và nút "Nhập key"); kiểm `e2e/flows/label/setup.yaml` vẫn tìm thấy "Địa chỉ máy chủ" khi thẻ kết nối đưa lên đầu.

## p03-2: Chụp món khi chưa kết nối: nói rõ thay vì tự chuyển tab

- **Liên quan**: u03-2. **P1**. **Công sức S**. **Phòng IT quyết**: không.
- **Vấn đề**: bấm nút chụp mà chưa kết nối thì nhảy sang Cài đặt không một lời (ảnh `200432-d2` là điểm đến). Người dùng tưởng bấm nhầm.
- **Nguyên nhân gốc**: `useCaptureJob.ts:92` `if (!hasKey) return onNoKey()`, với `onNoKey: () => nav.go('settings')` (`Shell.tsx:60`). `CaptureScreen` không biết trạng thái kết nối.
- **Thay đổi đề xuất**: `CaptureScreen` nhận `connected`. Khi `!connected` và chưa có `job`: hiện `Notice` ở đầu (cùng chữ với p03-1) kèm nút `Mở Cài đặt`/`Open Settings`; nút chụp và Thư viện vẫn bấm được nhưng chỉ làm nút/notice nháy (haptics.warning) thay vì chuyển tab. Giữ `onNoKey` làm no-op hoặc bỏ.
- **Phương án khác**: hộp thoại `Alert` (người dùng yêu cầu "hộp thoại"): không chọn vì app chưa dùng `Alert` ở chỗ nào (cần kiểm) và Notice tại chỗ không bị che bởi hệ thống, vẫn đọc được với chữ lớn; nếu IT thích `Alert` thì cũng ổn, cùng chữ.
- **File sẽ sửa**: `src/features/capture/CaptureScreen.tsx`, `useCaptureJob.ts`, `src/app/Shell.tsx`, i18n.
- **Rủi ro**: thấp. Chỗ dễ hỏng: flow `e2e/flows/meal/setup.yaml` đang trông chờ việc chuyển sang Cài đặt khi bấm chụp (cần xem nội dung khi sửa).
- **Cách kiểm**: Maestro `meal/setup.yaml` sửa theo hành vi mới (thấy notice, nút "Mở Cài đặt" dẫn đến Cài đặt). Test đơn vị cho `useCaptureJob` nếu logic được tách thuần (hiện hook dùng React: chỉ test được phần quyết định `hasKey`).

## p03-3: Thiết lập lần đầu: hỏi tuổi, chiều cao, cân nặng, mục tiêu; điền sẵn từ số cân đã ghi

- **Liên quan**: u03-14, u03-7 (số "2.200"), u03-1 (cùng màn đầu). **P1**. **Công sức M**. **Phòng IT quyết**: không (chỉ dùng trường `profile` đã có, định dạng lưu không đổi).
- **Vấn đề**: người dùng mới thấy "2.200 kcal còn lại, Protein 130 g" (ảnh `200336-a2`, `200553-g4`) mà không hề nhập gì. Với bác Hùng (58 tuổi, 74 kg, muốn giảm cân) con số này quá cao, hợp với người tập tạ hơn. Trong Cài đặt, ô Tuổi/Chiều cao/Cân nặng trống (ảnh `200432-d2`, `200453-e2`), ngay cả sau khi bác đã ghi 74 kg.
- **Nguyên nhân gốc**: `DEFAULT_SETTINGS` cố định 2200/130 và `goal: 'lean'` (`settings.ts:30`); chưa có đường vào nào ngoài việc tự tìm thẻ "Mục tiêu" ở cuối Cài đặt; `GoalCard.tsx:17-21` chỉ đọc `settings.profile`.
- **Thay đổi đề xuất**:
  1. Khi `settings.profile === undefined`, đầu màn Nhật ký hiện một thẻ (dưới Notice kết nối): vi tiêu đề `Cho app biết đôi nét về bạn` + dòng `Để tính bạn nên ăn bao nhiêu mỗi ngày. Mất chừng một phút.` nút `Bắt đầu`/en `Tell us a bit about you` / `So we can work out how much to eat each day. Takes about a minute.` / `Start`. Bấm mở một màn đơn giản (một câu hỏi mỗi màn hoặc một trang 5 ô to): Nam/Nữ, Tuổi, Chiều cao (cm), Cân nặng (kg), Mức vận động (4 lựa chọn đã có `settings.activity`), Mục tiêu (chip, xem p03-7 để đổi nhãn). Cuối cùng gọi `suggestTargets` rồi `changeSettings` như `GoalCard.calculate`. Có nút `Để sau`/`Later` để người không muốn khai vẫn dùng được.
  2. Cân nặng điền sẵn bằng `latest(body, 'weightKg')` nếu có (cả trong thẻ mới lẫn `GoalCard`): truyền `body` xuống `SettingsScreen`, trong `GoalCard` đổi `useState(p ? String(p.weightKg) : '')` thành fallback sang số cân gần nhất.
  3. Sau khi lưu số cân ở màn Cân nặng mà chưa có profile: không bật thông báo; chỉ cần mục 1 đã nhắc ở màn Nhật ký.
- **Phương án khác**: đổi mặc định 2200 sang số khác: loại vì vẫn là số sai cho đa số; bắt buộc nhập trước khi vào app: loại vì cản trở người chỉ muốn thử (mục 1 có "Để sau").
- **File sẽ sửa**: mới `src/features/diary/SetupCard.tsx` (hoặc `features/settings`, theo luật phụ thuộc `test/architecture.test.mjs`: feature không import feature khác, nên nếu thẻ nằm trong `diary` mà dùng logic `settings` thì tách phần tính vào `src/domain/settings/targets.ts`, đã có sẵn), `TodayScreen.tsx`, `GoalCard.tsx`, `SettingsScreen.tsx`, `Shell.tsx`, i18n.
- **Rủi ro**: nhập số tuổi/chiều cao/cân nặng đã có kiểm hợp lệ (`profileFromForm`, `isProfileComplete`), dùng lại. Chỗ dễ hỏng: `Shell.tsx` đổi `key` của `SettingsScreen` khi `retargets` đổi để ô nhập đọc lại (`Shell.tsx:153`); phải đi qua `app.retarget` hoặc `changeSettings` giống cũ. Nhắc an toàn: đã có `notes` (dưới 18 tuổi, BMI thấp, sàn kcal); thẻ mới phải hiện các `notes` này, không bỏ qua.
- **Cách kiểm**: test đơn vị: hàm chọn cân nặng mặc định (cân gần nhất, rơi về profile); `suggestTargets` với ca nam 58 tuổi 165 cm 74 kg phải ra số trong khoảng hợp lý (bổ sung vào test hiện có của targets). Maestro: flow mới `shell/first-run-setup.yaml`; `shell/settings-profile.yaml` giữ nguyên nhưng kiểm lại vì ô cân nặng có thể điền sẵn.

## p03-4: Màn Cân nặng: báo "Đã lưu", danh sách lên gần đầu, số đo phụ thu gọn, xóa nói rõ xóa gì

- **Liên quan**: u03-4, u03-5, u03-13. **P1**. **Công sức S-M**. **Phòng IT quyết**: không.
- **Vấn đề**: lưu xong ô tự trống và nút xám, không có lời nào (ảnh `200355-b3`); "Đã ghi" nằm sau thẻ Bước chân (ảnh `200403-b4`); 5 ô cùng lúc; nút xóa đổi thành "Bấm lần nữa" không nói xóa gì.
- **Nguyên nhân gốc**: `BodyScreen.save` (`BodyScreen.tsx:42-52`) chỉ rung (`haptics.success`) và xóa draft; thứ tự thẻ ở `BodyScreen.tsx:68-102`; `vi.ts:342`.
- **Thay đổi đề xuất**:
  1. Sau `save()` đặt state `saved` (bản tóm tắt vừa lưu, ví dụ `74 kg`) và hiện `Notice` xanh trên nút lưu 4 giây: vi `Đã lưu: cân nặng 74 kg` / en `Saved: weight 74 kg`. Dùng lại cơ chế `useToastTimeout` hoặc `setTimeout` có dọn trong effect.
  2. Đổi thứ tự thẻ: thẻ đầu (số + biểu đồ) -> `Số đo hôm nay` -> `Đã ghi` -> `Bước chân` (bước chân đã là thông tin phụ cho người không có đồng hồ).
  3. Thẻ `Số đo hôm nay`: chỉ hiện ô Cân nặng to; bốn ô còn lại gói dưới nút `Thêm số đo khác (tùy chọn)` / `More measurements (optional)`; tự mở nếu người đó đã từng ghi các số này (`entries.some(e => e.waistCm ...)`). Đặt `placeholder` kèm đơn vị: `Ví dụ 74` / `e.g. 74` cho ô cân nặng.
  4. `removeConfirm` đổi thành vi `Bấm lần nữa để xóa số đo này` / en `Tap again to delete this entry`; để khỏi tràn dòng ở chữ 1,3, nút `link` được phép xuống dòng (kiểm ở `ui/components`).
  5. Giữ nguyên dòng giải thích biểu đồ "Có 2 lần cân trở lên thì hiện biểu đồ" (đã đúng).
- **Phương án khác**: dùng Toast chung của Shell: loại vì Toast hiện ở đáy, có thể không thấy khi bàn phím đang mở; Notice tại chỗ chắc hơn.
- **File sẽ sửa**: `src/features/body/BodyScreen.tsx`, `BodyHistory.tsx`, i18n (`vi.ts:331-343`, `en.ts` tương ứng).
- **Rủi ro**: thấp. Không đụng định dạng lưu hay sao lưu. Chỗ dễ hỏng: thu gọn ô phụ làm đổi vị trí ô trong `settings-keyboard`/`body` flows; `automaticallyAdjustKeyboardInsets` giữ nguyên.
- **Cách kiểm**: test đơn vị cho hàm tạo câu tóm tắt "đã lưu" (thuần, đặt cạnh `body.ts` nếu cần). Maestro: `e2e/flows/shell/body.yaml:47-49` (đổi "Bấm lần nữa" thành chữ mới), `body-range-message.yaml` (ô phụ phải mở được trước khi gõ), thêm `assertVisible: "Đã lưu: cân nặng 74 kg"` vào `body.yaml`.

## p03-5: Sức khỏe / Bước chân: dẫn từng bước, có nút mở cài đặt, tự hiện số bước khi đã cấp quyền

- **Liên quan**: u03-6. **P1**. **Công sức M**. **Phòng IT quyết**: có, một mục nhỏ (xem "Câu hỏi cho phòng IT" #1, #2).
- **Vấn đề**: bấm "Đồng bộ với ứng dụng Sức khỏe" chuyển ra màn hệ thống; quay lại thì app báo "Chưa cho phép đọc dữ liệu sức khỏe. Bật trong phần cài đặt quyền của máy." (ảnh `200416-c2`) không có nút. Người dùng không xem được số bước. Mục tiêu chính của bác là đi bộ.
- **Nguyên nhân gốc**: (a) `health_denied` chỉ là câu chữ (`vi.ts:420`); (b) port `Health` không có hàm mở cài đặt, dù thư viện có `openHealthConnectSettings` (đã dùng `react-native-health-connect`, không cần thư viện mới); (c) số bước chỉ lấy khi bấm đồng bộ tay (`useHealthSync.ts`); (d) nhãn "Đồng bộ với ứng dụng Sức khỏe" và `stepsNote` nhắc "Apple Health / Health Connect" cho người chỉ có một trong hai.
- **Thay đổi đề xuất**:
  1. Thêm vào `Health` (`src/services/ports.ts`) hàm `openSettings(): Promise<void>`: Android gọi `openHealthConnectSettings()`; iOS dùng `Linking.openSettings()` (HealthKit không có màn riêng). Triển khai ở `health.android.ts` / `health.ios.ts`; bản giả trong `src/testing` cũng thêm.
  2. `StepsCard`: khi lỗi là `health_denied`, hiện `Notice` kèm nút `Mở cài đặt`/`Open settings` và ba bước. Chữ vi: `Chưa cho phép đọc bước chân.` / `1. Bấm "Mở cài đặt".` / `2. Chọn GymFood.` / `3. Bật "Bước chân" và "Cân nặng", rồi quay lại bấm "Lấy số bước chân" lần nữa.` en: `Step access isn't allowed yet.` / `1. Tap "Open settings".` / `2. Choose GymFood.` / `3. Turn on "Steps" and "Weight", then come back and tap "Get my steps" again.` Với `health_unavailable` (Android chưa có Health Connect): vi `Máy này chưa có Health Connect. Cài từ cửa hàng Google Play rồi thử lại.` kèm nút `Mở Google Play` (`Linking.openURL('market://details?id=com.google.android.apps.healthdata')`; Android 14+ đã có sẵn trong hệ thống nên thường không gặp).
  2b. Đổi nhãn nút: vi `Lấy số bước chân` (hoặc `Xem số bước chân`), en `Get my steps`. Đổi `stepsNote` theo nền tảng: Android `Lấy từ Health Connect. Lần đầu máy sẽ hỏi quyền, bấm "Cho phép".`, iOS `Lấy từ Apple Health. Lần đầu máy sẽ hỏi quyền, bấm "Cho phép".` (chọn bằng `Platform.OS`).
  3. Khi mở màn Cân nặng (và sau đó là Nhật ký), nếu quyền đọc đã được cấp từ trước (`getGrantedPermissions` đã có trong `grants.ts`), tự gọi đọc bước chân không bật hộp thoại quyền, để số bước hiện ngay không cần bấm. Thêm `Health.hasReadAccess()` không gây hộp thoại. Không tự xin quyền lúc mở màn.
  4. (Tùy chọn, P2) Dòng "Hôm nay đã đi N bước" nhỏ trên màn Nhật ký khi có dữ liệu.
- **Phương án khác**: đổi `health_denied` thành thông báo bằng lời dài hơn mà không có nút: loại vì người dùng lớn tuổi không tự mở được cài đặt hệ thống.
- **File sẽ sửa**: `src/services/ports.ts`, `src/infra/health/health.android.ts`, `health.ios.ts`, `health.d.ts`, `src/testing/*` (bản giả), `src/features/body/StepsCard.tsx`, `useHealthSync.ts`, `syncHealth.ts`, i18n.
- **Rủi ro**: cao hơn các đề xuất khác: đụng native (Health Connect), phụ thuộc hành vi từng phiên bản Android; không thể kiểm hết bằng giả lập (`docs/CONTEXT.md:128` ghi "đồng bộ sức khỏe trên máy thật" còn chưa kiểm). Không đụng định dạng lưu. Màn "Get started with Health Connect" là của hệ thống/Google, đổi theo ngôn ngữ máy: app không sửa được.
- **Cách kiểm**: test đơn vị `syncHealth` (đã có) thêm ca: quyền đã cấp -> đọc không gọi `connect`; `openSettings` được gọi (qua bản giả). Maestro: sửa `e2e/flows/shell/health-denied.yaml:14-17` (nút và câu mới, thêm `assertVisible: "Mở cài đặt"`). Cần thêm lượt kiểm tay trên máy thật có Health Connect.

## p03-6: "Chế độ đơn giản" cho Nhật ký (người lớn tuổi, người mới)

- **Liên quan**: u03-7, u03-8 (một phần), mong muốn #3 của bác Hùng. **P2** (giá trị cao với nhóm người dùng lớn tuổi/không quen gym; ít người cần hơn p03-1..5). **Công sức M**. **Phòng IT quyết**: có, vì thêm trường vào `Settings` (định dạng đóng băng, chỉ được thêm trường tùy chọn) và vào kiểm tra khi khôi phục sao lưu.
- **Vấn đề**: màn Nhật ký có đồng hồ tròn 60+ vạch, "1 vạch = 28 kcal", "1 ô = 5 g", Carb/Fat/Protein, thẻ phần trăm (ảnh `200553-g4`). Bác Hùng muốn đúng một câu: "Hôm nay bác còn ăn được 1.750 kcal".
- **Nguyên nhân gốc**: `TodayScreen.tsx` và `DayDial` được thiết kế cho người theo dõi macro; không có cấp độ nào thấp hơn.
- **Thay đổi đề xuất**:
  1. Thêm `simple?: boolean` vào `Settings` (`src/domain/settings/settings.ts`); mặc định `undefined` = như hiện tại. Công tắc ở Cài đặt, thẻ Giao diện: chip `Đầy đủ` / `Đơn giản`, kèm một dòng giải thích `Đơn giản: bớt số liệu, chữ dễ hiểu hơn.` / `Simple: fewer numbers, plainer words.`
  2. Khi bật: màn Nhật ký hiện một khối lớn `Hôm nay còn ăn được` + số lớn + `calo` (vi) / `Eat up to` ... `kcal left` (en) thay cho đồng hồ; nếu ăn dư: `Hôm nay đã ăn dư 120 calo`. Ẩn "1 vạch = ...", "1 ô = 5 g", Carb/Fat. Protein còn một dòng: `Đạm: đã ăn 31 / 130 g` (bản đơn giản dùng "đạm"; lưu ý `prompts.ts:7` cố ý bắt AI viết "protein" ở chữ AI trả về, nên chỉ đổi chữ giao diện, không đổi lời nhắc).
  3. Ẩn thẻ độ chính xác ở chế độ đơn giản (xem thêm p03-7).
  4. Ở các màn khác chỉ đổi chữ không đổi bố cục: "set/rep" -> `hiệp`/`lần` trong Lịch tập (xem p03-8).
- **Phương án khác**: (a) đổi thẳng cho mọi người: loại vì người tập gym thích đồng hồ (ảnh được thiết kế có chủ ý, `docs/FEATURES.md`); (b) màn riêng "Bác" cho người lớn tuổi: loại vì nhân đôi màn hình, tốn công bảo trì.
- **File sẽ sửa**: `src/domain/settings/settings.ts`, `src/domain/backup/*` (kiểm trường khi khôi phục; "trường lạ bị bỏ", `docs/PERSISTENCE.md:45`, nên phải thêm `simple` vào danh sách trường hợp lệ, nếu không sẽ bị bỏ mất khi khôi phục), `src/features/diary/TodayScreen.tsx`, `DayDial.tsx`, `src/features/settings/AppearanceCard.tsx`, i18n, `docs/PERSISTENCE.md`.
- **Rủi ro**: trung bình, do định dạng lưu và sao lưu: trường mới phải tùy chọn, bản cũ không có thì coi như `false`; kiểm tra khôi phục (`test/*backup*`) phải cho qua trường mới và vẫn loại trường lạ khác. Không đụng native. Mỗi nhánh giao diện thêm chữ phải có cả vi và en.
- **Cách kiểm**: test đơn vị: backup round-trip có và không có `simple`; chữ câu chính theo từng ngôn ngữ (hàm thuần tạo câu). Maestro: flow mới `shell/simple-mode.yaml`; các flow Nhật ký hiện có chạy với mặc định đầy đủ nên không đổi.

## p03-7: Thẻ "App đoán đúng" và các nhãn gây hiểu lầm: viết lại bằng lời thường, bỏ vạch 96%

- **Liên quan**: u03-8, mong muốn #3. **P2**. **Công sức S**. **Phòng IT quyết**: không.
- **Vấn đề**: "App đoán đúng 100%" cùng "Mục tiêu 96%" (ảnh `200553-g4`), ngay sau khi người dùng sửa phần cơm; "Mục tiêu 96%" dễ lẫn với mục tiêu ăn uống. Nhãn "Lean body" ở chip Mục tiêu, tiêu đề Lịch tập, `Cài đặt` (ảnh `200336-a2`, `200453-e2`, `200617-i1`).
- **Nguyên nhân gốc**: `AccuracyCard.tsx:19-26` (số "mục tiêu 96%" là hằng cứng của nhà phát triển); `vi.ts:19` `lean: 'Lean body'`. Phần trăm đúng theo định nghĩa (so tên), không phải lỗi tính toán (`learning.ts:41-45`), nhưng người dùng sửa gram nên thấy lạ.
- **Thay đổi đề xuất**:
  1. `AccuracyCard`: bỏ vạch xanh 96% và chữ `accuracyGoal`. Thay `accuracy(percent)` bằng câu đếm: vi `App nhận đúng 2/2 món gần đây` / en `App got 2 of the last 2 dishes right`; dòng phụ (`accuracyDetail`): vi `Món nào app nhận sai, bạn sửa tên thì app nhớ cho lần sau.` / en `When the app gets a dish wrong, rename it and it remembers next time.` Chỉ hiện thẻ khi `total >= 5` (dưới đó con số vô nghĩa); bên dưới ngưỡng không hiện gì (bỏ `accuracyEmpty` ở đầu màn).
  2. Đổi nhãn `goal.lean` vi từ `Lean body` thành `Giảm nhẹ, giữ cơ` (chip) và rút gọn `Giảm nhẹ` ở chỗ hẹp (chip trong Nhật ký `Mục tiêu: Giảm nhẹ`). en giữ `Lean body`. Đây chỉ là nhãn; khóa `'lean'` trong dữ liệu không đổi.
  3. Tránh "Máy chủ trung gian" ở bản dev: đổi thành `Địa chỉ máy chủ` (chỉ nhìn thấy ở bản dev).
  4. `meal.about` "Nấu, khoảng 200 g": không đổi (hợp lệ); "Nguyên liệu:" không đổi (chữ thường dùng, vấn đề trong ảnh là do mock).
- **Phương án khác**: giải thích "Mục tiêu 96%" bằng một dòng: loại vì vẫn là con số nhà phát triển, người dùng không có "mục tiêu" nào ở đây.
- **File sẽ sửa**: `src/features/diary/AccuracyCard.tsx`, `src/i18n/vi.ts` (dòng 19, 43-46, 376-377), `en.ts`.
- **Rủi ro**: thấp. Không đụng dữ liệu. Đổi nhãn `lean` phải sửa 4 flow Maestro đang tìm "Lean body".
- **Cách kiểm**: test đơn vị cho hàm quyết định hiện/ẩn thẻ (`total >= 5`). Maestro cần sửa: `e2e/flows/training/setup.yaml:12` ("Lean body, 3 buổi một tuần"), `training/plan-editor.yaml:18` ("Phần ăn uống đang tính theo mục tiêu Lean body.*"), `shell/settings-profile.yaml:1` (chú thích) và bước chọn chip nếu có.

## p03-8: Lịch tập "Đi bộ và bài nhẹ" cho người lớn tuổi / mới bắt đầu

- **Liên quan**: u03-10, mong muốn #3. **P2**. **Công sức L**. **Phòng IT quyết**: có (thêm trường vào `Training`, định dạng lưu đóng băng; thêm bài tập mới; có thể cần ý kiến về mặt y tế).
- **Vấn đề**: mở Lịch tập thấy "Squat tạ đòn", "Romanian deadlift", "Plank", "3 set × 8-12 rep" (ảnh `200617-i1`). Với người 58 tuổi muốn giảm cân bằng đi bộ, đây là bài không dám tập và không có lựa chọn "đi bộ" làm trọng tâm.
- **Nguyên nhân gốc**: `plan.ts` chỉ có 4 mục tiêu và các mẫu tạ (`TEMPLATES`); cardio chỉ là thẻ phụ dưới danh sách (`WeekCard.tsx`) với 3 nút +10/+20/+30; `CARDIO` mục tiêu `lean` là 90 phút (đủ cho bác nhưng nằm sau 6 bài tạ).
- **Thay đổi đề xuất** (làm theo hai giai đoạn, giai đoạn A độc lập, rẻ, nên làm trước):
  - **A (S-M, P2)**: Trong Lịch tập, thêm lựa chọn `Kiểu lịch` ở `PlanEditor`: `Đi bộ là chính` / `Tạ và máy`. Chọn `Đi bộ là chính` thì: thẻ `Tuần này` (cardio) lên đầu trang; nút nhanh cardio `+15`, `+30`, `+45` phút; mục tiêu mặc định 150 phút/tuần; ẩn thẻ "Buổi tiếp theo" tạ (vẫn xem được ở `Các buổi khác`). Chữ: vi `Đi bộ là chính` / en `Walking first`.
  - **B (L, P3)**: Bổ sung nhóm bài nhẹ tại chỗ vào `src/domain/training/exercises.ts` với `places: ['home']`, `kind: 'body'`: ví dụ vi `Ngồi xuống đứng lên ghế` (en `Chair squat`), `Chống đẩy vào tường` (`Wall push-up`), `Nhón gót` (`Calf raise`), `Nâng chân sang bên` (`Side leg raise`), `Đứng một chân giữ thăng bằng` (`Single-leg balance`, `kind: 'time'`). Kiểu lịch `Đi bộ là chính` dùng 2 buổi bài nhẹ x 5 bài, nghỉ 60 giây. Cần người có chuyên môn (huấn luyện/y tế) duyệt danh sách bài và cảnh báo "có bệnh nền thì hỏi bác sĩ" (đã có ở `vi.ts:formula` cho mục tiêu, nhưng chưa có ở lịch tập).
  - **Thuật ngữ (S, có thể làm riêng, P2)**: `3 set × 8-12 rep` đổi thành vi `3 hiệp × 8-12 lần` / en giữ `3 sets × 8-12 reps`; đổi nhãn bài vi `Squat tạ đòn` thành `Gánh tạ ngồi xuống (squat)`: không nên, người tập gym quen "squat"; chỉ làm bản chữ giản lược khi `simple` (p03-6) bật.
  - **Đồng bộ bước chân vào cardio (P3)**: tự cộng số phút đi bộ từ Health Connect: loại khỏi đề xuất này, vì phụ thuộc quyền và độ chính xác; chỉ ghi vào danh sách câu hỏi.
- **Phương án khác**: thêm mục tiêu thứ 5 `walk` vào `Goal`: loại vì `Goal` đi vào Settings, thang kcal, và nhiều test; thay đổi lớn hơn mà người dùng không thấy khác nhiều.
- **File sẽ sửa** (A): `src/domain/training/types.ts` (thêm `style?: 'walk' | 'strength'` vào `Training`, tùy chọn), `src/domain/training/log.ts`/`plan.ts`, `src/features/training/TrainScreen.tsx`, `PlanEditor.tsx`, `WeekCard.tsx`, `src/domain/backup/*`, `docs/PERSISTENCE.md`, i18n.
- **Rủi ro**: A đụng định dạng lưu và sao lưu như p03-6 (trường tùy chọn, bản cũ coi như `strength`). B thêm id bài mới: id đã lưu trong buổi tập cũ không đổi nên an toàn, nhưng phải thêm vào cả hai ngôn ngữ (`vi.ts`/`en.ts` tên bài) và kiểm tra `exercises` không có id trùng.
- **Cách kiểm**: test đơn vị: backup round-trip; `buildPlan` với bài ở nhà không trùng id; `weekSummary` không đổi. Maestro: `training/cardio.yaml` (thêm nút +15/+45 nếu đổi), `training/setup.yaml` (thứ tự thẻ nếu chọn `Đi bộ là chính`), thêm flow `training/walking-style.yaml`.

## p03-9: Chữ lớn (1,3): khoảng cách thanh dưới, nút xuống dòng; màn khởi động có chữ

- **Liên quan**: u03-11, u03-12. **P3**. **Công sức S**. **Phòng IT quyết**: không.
- **Vấn đề**: "Chụp món" và "Quét nhãn" gần chạm nhau ở cỡ chữ 1,3 (ảnh `200423-d1`). Màn trống 2-3 giây khi mở (ảnh `200327-a1`).
- **Nguyên nhân gốc**: `TabBar.tsx:41,52`: `maxFontSizeMultiplier={1.2}` + `adjustsFontSizeToFit` giữ nhãn một dòng nhưng `paddingHorizontal: 2` chỉ có 2 px giữa các tab; tên tab dài ("Chụp món", "Quét nhãn", "Lịch tập") ngang nhau. Màn trống: bản debug tải bundle; bản release chạy bytecode Hermes nhanh hơn (cần đo); khung splash hệ thống chỉ có nền (`KNOWN_ISSUES.md:26`).
- **Thay đổi đề xuất**: (1) `paddingHorizontal: 6` ở `styles.tab`, nhãn `Quét nhãn` giữ nguyên; kiểm ở cỡ 1,3 và 1,5 (đặt `maxFontSizeMultiplier={1.15}` nếu vẫn sát). (2) Khung splash Android: thêm biểu tượng ứng dụng vào `values-v31/styles.xml` (`windowSplashScreenAnimatedIcon`), để lúc chờ có hình thay vì trống; không thêm thư viện. Đo thời gian khởi động bản release trước khi làm việc này: nếu < 1 giây thì bỏ. (3) Nút `Thêm món` (xuống 2 dòng trong nút nhỏ, `MealScreen`): cho nút `minHeight` thay vì `height` cố định; kiểm `ui/components` xem `Button` có hỗ trợ xuống dòng.
- **Phương án khác**: tăng chiều cao thanh dưới: loại vì giảm chỗ nội dung ở màn nhỏ.
- **File sẽ sửa**: `src/app/TabBar.tsx`, `android/app/src/main/res/values-v31/styles.xml` (thư mục `res/drawable-mdpi/` và `res/raw/` đang chưa theo dõi trong git, hỏi chủ của các tệp đó trước khi đụng), `src/features/diary/MealHeader.tsx`/`MealScreen.tsx`.
- **Rủi ro**: splash là native Android, chỉ kiểm được trên máy/giả lập Android 12+; làm sai thì ảnh nhấp nháy lúc khởi động. Layout: thấp.
- **Cách kiểm**: chụp màn hình ở cỡ chữ 1,0/1,3/1,5 trên giả lập (ghi tay, theo `docs/TESTING.md`); Maestro không cần sửa nếu không đổi chữ.

## p03-10: Giữ ổn định: không làm gì (đã đúng)

Ghi lại để phòng IT khỏi tranh luận lại những gì bác Hùng khen và đã đúng trong mã: nút Back không mất bữa ăn (`useAndroidBack.ts`, `Shell.tsx:103-122`), buổi tập dở có "Tập tiếp buổi đang dở", xóa cân nặng phải bấm hai lần, màn "Sửa món" có `× 0,5` và ±10 gram, tương phản chữ. Mọi đề xuất trên không được làm hỏng những điểm này; đặc biệt p03-4 (cấu trúc lại màn Cân nặng) phải giữ cơ chế xóa hai lần.

---

## Hiện tượng do môi trường test (không đề xuất sửa)

- **u03-9, "Món khác A / Món khác B"**: do `e2e/mock-server.mjs:10` (`alternatives: ['Món khác A', 'Món khác B']`). Bản thật Claude trả tên món. Nếu `alternatives` rỗng thì mã không hiện nút.
- **u03-9, "Nấu, khoảng 200 g: nguyên liệu"**: cũng từ mock (`ingredients: ['nguyên liệu']`). Chữ "Nguyên liệu:" ở `vi.ts:100` là chữ thường dùng. Lưu ý duy nhất: mock server làm bác Hùng đọc nhầm hai chữ giữ chỗ là lỗi của app; đề xuất người phụ trách test đổi dữ liệu giả sang tên món thật ("Cơm gạo lứt", "Cháo") để vòng sau không lặp lại hiểu lầm này.
- **Ảnh nào cũng ra "Cơm trắng + Sườn nướng", 580 kcal, `App đoán đúng 100%`**: mock không phản ánh độ chính xác thật.
- **u03-3, ô "Địa chỉ máy chủ"** và dòng "Xin mã từ người quản lý máy chủ": ô địa chỉ bị ẩn trong bản có `SERVER_URL` (`ConnectionCard.tsx:16`). Chữ "Mã truy cập" thì vẫn thật (p03-1 xử lý).
- **u03-6, màn "Get started with Health Connect", nút "Go back"**: màn hệ thống/Google, chữ theo ngôn ngữ máy; giả lập đặt tiếng Anh. Trên máy tiếng Việt sẽ hiện tiếng Việt. Giả lập cũng có thể chưa có Health Connect hoặc đã xóa quyền; việc app không có nút dẫn là thật (p03-5).
- **u03-12, màn trống 2-3 giây**: bản debug tải JS bundle từ Metro; bản release nhanh hơn (cần đo thật, chưa có số). Chỉ khung splash hệ thống là phần thật nhỏ (p03-9).
- **Cỡ chữ 1,3 trên giả lập**: kích thước và mật độ pixel của giả lập khác máy thật; "Thêm món xuống 2 dòng" có thể khác trên máy khác.

## Câu hỏi cho phòng IT

1. **Health Connect (p03-5)**: manifest đã khai quyền `READ/WRITE` `Steps`/`Weight`/`ExerciseSession` và có activity giải thích quyền (privacy policy) mà Health Connect yêu cầu chưa? Nếu chưa, màn quyền sẽ không hiện GymFood trong danh sách "Mở cài đặt" và hướng dẫn 3 bước của p03-5 sẽ vô nghĩa. Tôi chưa kiểm `AndroidManifest.xml`.
2. **iOS (p03-5)**: HealthKit không có hàm mở màn quyền riêng; dùng `Linking.openSettings()` (mở Cài đặt chung của app) có chấp nhận được không? Cũng cần kiểm HealthKit với Apple ID miễn phí (`docs/CONTEXT.md:124`).
3. **Định dạng lưu (p03-6, p03-8)**: thêm `Settings.simple?` và `Training.style?` (cả hai tùy chọn, chỉ thêm) có cần ADR mới theo `docs/adr/0004-dinh-dang-dong-bang.md` không? Cần xác nhận bộ kiểm tra khôi phục (`src/domain/backup`) cho qua trường mới.
4. **Giá trị mặc định kcal/protein (p03-3)**: phòng IT có đồng ý bỏ nghĩa "2.200/130 là mặc định" và coi người chưa khai hồ sơ là trạng thái "chưa thiết lập" (hiện thẻ nhắc) không? Hay giữ mặc định nhưng hiện chú thích "số tạm, chưa tính cho bạn"? Phần này liên quan trách nhiệm sức khỏe: dưới 18 tuổi và BMI thấp đã có `notes`, nhưng người dùng không khai hồ sơ vẫn nhận 2.200 kcal.
5. **Nhãn Lean body (p03-7)**: đổi nhãn tiếng Việt có ảnh hưởng đến tài liệu/ảnh store hiện có (screenshot cửa hàng) không? Có muốn giữ `Lean body` ở en?
6. **Bài tập nhẹ (p03-8 B)**: ai duyệt danh sách bài và câu cảnh báo y tế? Nếu không có người duyệt, đề nghị chỉ làm phần A.
7. **Splash (p03-9)**: có số đo thời gian khởi động bản release trên máy thật tầm trung chưa? Nếu < 1 giây thì bỏ phần splash.
8. **Alert hay Notice (p03-2)**: phòng IT thích thông báo chặn bằng hộp thoại hệ thống hay thông báo tại chỗ? Mặc định đề xuất Notice tại chỗ.

# Kiến trúc

## 1. Ý chính

Ba vòng, phụ thuộc chỉ đi **vào trong**:

1. **Nghiệp vụ thuần** (`src/domain`): tính toán, quy tắc, đọc dữ liệu không tin được. Không React, không thư viện.
2. **Cổng và bản cắm** (`src/services`, `src/infra`): app cần gì ở thế giới ngoài thì khai thành kiểu trong `ports.ts`; `infra` hiện thực bằng thư viện thật.
3. **Giao diện** (`src/features`, `src/ui`, `src/app`): màn hình theo tính năng, lấy cổng qua `useServices()`.

```
                 src/app  (khung app, composition root)
        ┌───────────┼────────────────────────────┐
        ▼           ▼                            ▼
   features/*     ui/                        infra/*  ← chỉ createServices.ts import
        │           │                            │
        ├───────────┴──► services/ports.ts ◄─────┘
        │                      │
        └──────► i18n/ ──► domain/  (không phụ thuộc gì)
```

## 2. Thư mục

| Thư mục | Chứa gì |
| --- | --- |
| `src/domain/` | `shared`, `settings`, `meals`, `label`, `training`, `body`, `backup` |
| `src/i18n/` | `vi.ts` (bản gốc), `en.ts`, `format.ts`, `index.ts` (không React), `LangContext.tsx` |
| `src/services/` | `ports.ts` (kiểu), `ServicesContext.tsx` (tiêm phụ thuộc), `serverRules.ts` |
| `src/infra/` | `ai`, `storage`, `secrets`, `camera`, `barcode`, `health`, `files`, `feedback` |
| `src/ui/` | `theme`, `icons`, `art`, `components/`, `Segments`, `format`, `hooks/useNow` |
| `src/features/` | `diary`, `capture`, `label`, `training`, `body`, `settings` |
| `src/app/` | `App`, `Shell`, `createServices`, `TabBar`, `Toast`, `Notices`, `useAppData`, `useNavigation`, `useAppearance` |
| `src/testing/` | Bản giả của các cổng cho test |
| `src/config.ts` | `SERVER_URL` điền lúc build |

`App.tsx` ở gốc chỉ export `src/app/App`.

## 3. Luật phụ thuộc

`test/architecture.test.mjs` kiểm tra; vi phạm thì `npm test` đỏ.

| Lớp | Được import |
| --- | --- |
| `domain` | chỉ `domain` |
| `i18n` | `domain` |
| `services` | `domain` |
| `ui` | `domain`, `services`, `i18n` |
| `infra` | `domain`, `services`, `i18n` |
| `features/x` | `domain`, `services`, `ui`, `i18n`, chính `features/x` |
| `app` | tất cả, nhưng gọi feature qua `index.ts` |
| `testing` | `domain`, `services` |

Thêm ba luật:

- Chỉ `app/createServices.ts` được import `infra`.
- `domain` và phần `.ts` của `i18n` không import thư viện nào.
- File `.ts` mà node nạp (trong `domain`, `i18n`, `infra`, `testing`) phải ghi đuôi `.ts` khi import. Lý do: ADR-0003.

## 4. SOLID được áp dụng thế nào

- **Một trách nhiệm**: mỗi file một việc. Ví dụ việc gọi Claude tách thành `contract` (hằng số chung), `claudeTransport` (xin mã, HTTP, mã lỗi), `nutritionAi` (đổi yêu cầu của app thành việc và đọc kết quả); còn `tasks`, `prompts`, `schemas` là phần máy chủ dùng để kiểm tra việc và dựng câu dặn.
- **Mở để mở rộng**: đổi nhà cung cấp hay kho lưu là viết adapter mới và đổi một dòng ở `createServices.ts`.
- **Thay thế được**: bản giả trong `src/testing` dùng đúng kiểu cổng như bản thật.
- **Giao diện nhỏ**: `AiTransport`, `NutritionAi`, `PhotoSource`, `ProductLookup`, `Health`, `FileExchange`, `Haptics`, `WorkoutDevice`, `AppRepository`, `Credentials`, `SecretStore`, `KeyValueStore` — ai cần gì lấy nấy.
- **Đảo phụ thuộc**: màn hình và nghiệp vụ phụ thuộc vào `ports.ts`, không phụ thuộc thư viện.

Ngoại lệ còn lại: các màn hình vẫn dùng thẳng thư viện **giao diện** (`react-native-svg`, `linear-gradient`, `safe-area-context`) và `react-native-vision-camera` trong `BarcodeScanner` (camera xem trước là một component, không tách thành cổng).

## 5. Luồng dữ liệu

### Chụp món → bữa ăn

```
CaptureScreen ─ onPick ─► useCaptureJob
  photos.take(nguồn)                        (infra/camera: xin quyền, thu nhỏ 1568px + ảnh nhỏ 560px)
  ai.analyzeMeal(ảnh, bữa cũ, cài đặt)      (infra/ai/nutritionAi)
      buildHints → tối đa 3 ảnh tham chiếu  (domain/meals/learning)
      transport.askJson → máy chủ (server/) → Claude
      parseDishes                           (domain/meals/parse)
  createMeal → onMeal → useAppData.setMeals → tự lưu
  Shell: đang ở màn chụp thì mở kết quả, không thì hiện toast
```

Mỗi lượt có một `id`. Hủy hoặc chụp ảnh khác thì `id` đổi và kết quả cũ bị bỏ.

### Sửa món

```
MealScreen / DishEditor ─► buildEditedDish (domain) ─► useMealEditing.saveDish
   đổi tên hoặc cách nấu → món đánh dấu stale → ai.estimateDish
   → applyEstimate: bỏ kết quả nếu món đã đổi lần nữa; giữ số người dùng tự gõ; co theo gram hiện tại
```

### Nhãn và mã vạch

```
ảnh:    useLabelAnalysis → ai.analyzeLabel → parseLabel ─┐
mã vạch: BarcodeScanner → products.lookup (Open Food Facts) → ai.analyzeProduct ─┤
                                                          ▼
             LabelResultView + AddToDiarySheet → mealFromLabel → bữa mới
```

Với mã vạch, số trên 100 g lấy thẳng từ Open Food Facts; Claude chỉ nhận xét.

### Vòng đời lưu trữ

```
mở app → repository.load* (cả 4) ─ lỗi ─► màn "không đọc được", nút Thử lại, KHÔNG ghi gì
                                 └ được ─► ready = true
ready && dữ liệu đổi → save* ─ false ─► cảnh báo "không lưu được"
```

Cài đặt chỉ được ghi khi người dùng đổi (`changeSettings`). Định dạng: [PERSISTENCE.md](PERSISTENCE.md).

### Khôi phục

`BackupCard` → `files.pick` → `parseBackup` → người dùng xác nhận → `useAppData.restore` → tăng `restores` (đổi `key` của màn Lịch tập và Cài đặt để đọc lại state).

## 6. Vài điểm dễ làm sai trong `Shell`

- Các tab **luôn được mount**, chỉ ẩn bằng `display: 'none'`, để ảnh nhãn đang làm dở không mất.
- `key={restores}` cho Lịch tập, `key={restores-retargets}` cho Cài đặt.
- `latest` (ref) giữ `meals`, `settings`, `tab`, `openId` mới nhất cho việc bất đồng bộ.
- Khi đang mở một bữa, `SafeAreaView` bỏ cạnh trên để ảnh tràn lên thanh trạng thái.

## 7. Cách thêm

### Một tính năng

1. Quy tắc vào `src/domain/<tên>/`, viết test trước.
2. Chữ vào `vi.ts` rồi `en.ts`.
3. Màn hình vào `src/features/<tên>/`, export qua `index.ts`.
4. Ghép vào `Shell.tsx`. Cần tab mới thì thêm ở `useNavigation.ts` và `TabBar.tsx`.

### Một cổng và adapter

1. Khai kiểu trong `src/services/ports.ts`, thêm vào `Services`.
2. Viết adapter trong `src/infra/<nhóm>/`. Muốn test bằng node thì nhận thư viện hoặc `fetch` qua tham số (xem `keychainStore.ts`, `openFoodFacts.ts`).
3. Cắm ở `src/app/createServices.ts`.
4. Trong màn hình: `const { tênCổng } = useServices();`.

### Một mã lỗi

Thêm vào `domain/shared/errors.ts`, `vi.errors`, `en.errors`; ném bằng `new Error('mã')`.

### Một model

`MODELS` trong `domain/settings/settings.ts`, `MODELS` trong `server/src/handler.ts`, chip trong `ModelCard.tsx`, chữ trong i18n. `server/test/contract.test.mjs` bắt hai danh sách phải khớp.

## 8. Chiến lược test

| Loại | Ở đâu | Phủ |
| --- | --- | --- |
| Nghiệp vụ | `meals`, `rules`, `training`, `body`, `dates`, `label`, `suggest`, `backup` | `domain` |
| Định dạng đóng băng | `backup.golden`, `prompts` (so với `test/fixtures/`) | file sao lưu, câu dặn và schema |
| Adapter | `claudeTransport`, `storage`, `adapters` | `infra` với `fetch`/kho giả |
| Ranh giới | `architecture` | luật import |
| Hợp đồng | `server/test/contract` | app và máy chủ khớp nhau |
| Đóng gói | `npm run check:bundle` | Metro Android và iOS |
| Thiết bị | chưa tự động; `e2e/mock-server.mjs` hỗ trợ test tay hoặc Maestro | |

Component và hook React **chưa có test tự động**.

Đổi câu dặn hoặc schema **có chủ ý** thì tạo lại mẫu: `UPDATE_GOLDEN=1 node --experimental-strip-types --test test/prompts.test.mjs`, rồi đọc diff.

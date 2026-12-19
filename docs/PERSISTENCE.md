# Định dạng lưu trữ và giao tiếp

Đây là các định dạng **đóng băng**: đổi mà không có bước chuyển đổi là người dùng mất dữ liệu hoặc app và máy chủ lệch nhau. Chỉ được thêm trường tùy chọn.

## 1. AsyncStorage

Code: `src/infra/storage/` (khóa ở `keys.ts`).

| Khóa | Nội dung | Mặc định |
| --- | --- | --- |
| `gymfood.meals.v1` | `Meal[]`, mới nhất trước | `[]` |
| `gymfood.settings.v1` | `Settings` | gộp lên `DEFAULT_SETTINGS` |
| `gymfood.training.v1` | `Training` | gộp lên `EMPTY_TRAINING` |
| `gymfood.body.v1` | `BodyEntry[]`, mới nhất trước | `[]` |

Kiểu nằm ở `src/domain/meals/types.ts`, `settings/settings.ts`, `training/types.ts`, `body/body.ts`.

Quy tắc:

- **Đọc lỗi** (kho không đọc được): ném lỗi, app không ghi gì.
- **JSON hỏng**: chép nguyên bản sang `<khóa>.broken`, trả mặc định.
- **Bữa ăn**: chỉ 60 bữa đầu giữ `thumb`. Ghi thất bại thì thử lại một lần, bỏ hết `thumb`.
- **Buổi tập**: giữ 500 buổi đầu; buổi đang dở (`active`) cũng được lưu.
- Giá trị `method` của món là chuỗi tiếng Việt (`chiên`, `xào`, …, `khác`), là khóa dữ liệu; chữ hiển thị nằm trong i18n.

## 2. Keychain / Keystore

Code: `src/infra/secrets/`.

| Tên | Nội dung |
| --- | --- |
| `device_token` | Mã ẩn danh máy chủ cấp cho máy này (`<uuid>.<chữ ký>`). Mất thì app tự xin mã mới |
| `server_url` | Chỉ bản debug: địa chỉ máy chủ khác (đã bỏ `/` cuối) |
| `api_key`, `access_code` | Của bản cũ. App xóa khi nhận được `device_token` |

`service = gymfood.<tên>`, `username = <tên>`, `accessible = WHEN_UNLOCKED_THIS_DEVICE_ONLY`. Lưu chuỗi rỗng là xóa. Bản phát hành luôn dùng `SERVER_URL` trong `src/config.ts`.

Máy chủ (Durable Object `Quota`) chỉ lưu số lượt theo ngày: khóa `device:<mã>`, `ip:<địa chỉ đã băm>`, `total`. Không lưu ảnh, tên món hay địa chỉ mạng thật.

## 3. File sao lưu

Code: `src/domain/backup/backup.ts`. Mẫu: `test/fixtures/backup.golden.json`.

- Tên: `gymfood-YYYY-MM-DD.json` (ngày theo UTC), kiểu `application/json`.
- Nội dung: `{ app: 'gymfood', version: 1, exportedAt, meals, settings, training, body }`.
- `training.active` **không** được sao lưu. Khóa bí mật **không** bao giờ nằm trong file.
- Khi khôi phục: mọi trường được kiểm tra lại từ đầu; `thumb` không phải `data:image/` bị bỏ; trường lạ bị bỏ; `app` hoặc `version` sai thì `bad_backup`.

## 4. Giao tiếp mạng

Hằng số ở `src/infra/ai/contract.ts`.

**Qua máy chủ trung gian**: `POST {server}/v1/analyze`, header `authorization: Bearer <mã>`, thân `{ prompt, images, schema, model }`. Ảnh là JPEG base64 không có tiền tố `data:`. Trả về nguyên message của Claude, hoặc `{ error: { message } }`.

**Gọi thẳng**: `POST https://api.anthropic.com/v1/messages`, header `x-api-key`, `anthropic-version: 2026-10-21`; `max_tokens: 16000`, `output_config: { effort: 'medium', format: json_schema }`.

Máy chủ chỉ nhận hai model của app, tối đa 4 ảnh, thân tối đa 12 MB, câu dặn tối đa 20 000 ký tự.

**Open Food Facts**: `GET https://world.openfoodfacts.org/api/v2/product/<mã>.json?fields=product_name,brands,ingredients_text,allergens_tags,nutriments`, `User-Agent: GymFood/1.0 (personal use)`, chờ tối đa 20 giây.

## 5. Mã lỗi

Danh sách ở `src/domain/shared/errors.ts`, chữ ở `errors` trong `src/i18n/`. Lỗi trong app là `new Error(mã)`. Lỗi lạ từ API giữ nguyên câu của API.

## 6. Thông báo

Thông báo hết giờ nghỉ: id và channel đều là `rest`, tên channel `Rest timer`.

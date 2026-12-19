# Quy ước viết code

## Ngôn ngữ

- Tên biến, hàm, file: tiếng Anh. Chú thích và tên test: tiếng Việt.
- Chú thích giải thích **vì sao**, không lặp lại code.
- Mọi chữ người dùng đọc được nằm trong `src/i18n/`. Thêm khóa ở `vi.ts` trước; TypeScript bắt `en.ts` phải có theo.

## TypeScript

- `strict`, `erasableSyntaxOnly`: không dùng `enum`, `namespace`, tham số thuộc tính trong constructor.
- Trong `domain`, `i18n`, `infra`, `testing`: import tương đối ghi đuôi `.ts`; import chỉ kiểu dùng `import type`.
- File `.tsx` không chạy được bằng node, nên đừng để code cần test trong `.tsx`.

## Đặt file

| Loại | Chỗ | Tên |
| --- | --- | --- |
| Quy tắc, tính toán | `domain/<chủ đề>/` | `camelCase.ts` |
| Adapter | `infra/<nhóm>/` | `camelCase.ts`, hàm tạo `createX(...)` |
| Component | `features/<tên>/` hoặc `ui/components/` | `PascalCase.tsx`, màn hình đuôi `Screen` |
| Hook | cạnh feature dùng nó | `useX.ts` |
| Test | `test/` | `<chủ đề>.test.mjs` |

## Quy tắc

- Màn hình không tính toán nghiệp vụ: đưa vào `domain` và test.
- Màn hình không import thư viện "có tác dụng phụ" (mạng, lưu trữ, file, rung, thông báo, sức khỏe): đi qua cổng.
- Cập nhật state phụ thuộc giá trị cũ thì dùng dạng hàm `setX((cũ) => …)`.
- Không sửa mảng/đối tượng tại chỗ.
- Không tin dữ liệu từ Claude, mạng hay file: luôn đọc qua hàm `parse*`.
- Lỗi là mã (`new Error('bad_key')`), không phải câu tiếng Anh.
- Không ghi API key vào mã nguồn. Không thêm bước nào bắt người dùng nhập khóa, mã hay địa chỉ (ADR-0007).

## Trước khi giao

```sh
npm run verify
cd server && npm test && npm run typecheck   # nếu đụng server, src/infra/ai hoặc settings.ts
```

Đụng giao diện, native hoặc adapter thiết bị thì chạy thử trên máy ảo hoặc máy thật.

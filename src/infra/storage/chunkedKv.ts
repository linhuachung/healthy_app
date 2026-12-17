// Android (SQLite của AsyncStorage) không đọc lại được một dòng quá ~2 MB dù ghi vẫn được.
// Giá trị lớn vì vậy được cắt thành nhiều mảnh; giá trị nhỏ vẫn lưu nguyên như cũ.
import type { KeyValueStore } from '../../services/ports.ts';

export type RawStore = KeyValueStore & { removeItem(key: string): Promise<void> };

/** Số ký tự mỗi mảnh: tối đa khoảng 1,2 MB UTF-8, dưới giới hạn một dòng. */
export const CHUNK_CHARS = 400_000;
const MARK = '\u0001chunks:';

export function chunkedKv(raw: RawStore, size = CHUNK_CHARS): KeyValueStore {
  // Các thao tác trên cùng một khóa chạy lần lượt, không thì hai lần lưu xen nhau làm lẫn mảnh.
  const queue = new Map<string, Promise<unknown>>();
  const inOrder = <T>(key: string, job: () => Promise<T>): Promise<T> => {
    const next = (queue.get(key) ?? Promise.resolve()).then(job, job);
    queue.set(key, next.catch(() => {}));
    return next;
  };

  const chunkKeys = (key: string, head: string | null) => {
    if (!head?.startsWith(MARK)) return [];
    const [gen, count] = head.slice(MARK.length).split(':').map(Number);
    return Array.from({ length: count }, (_, i) => `${key}#${gen}.${i}`);
  };
  const drop = (keys: string[]) => Promise.all(keys.map((k) => raw.removeItem(k).catch(() => {})));

  return {
    getItem: (key) =>
      inOrder(key, async () => {
        const head = await raw.getItem(key);
        if (!head?.startsWith(MARK)) return head;
        const parts = await Promise.all(chunkKeys(key, head).map((k) => raw.getItem(k)));
        // Thiếu mảnh thì báo lỗi đọc: coi như trống rồi lưu đè sẽ mất dữ liệu.
        if (parts.some((p) => p === null)) throw new Error('storage_chunk_missing');
        return parts.join('');
      }),
    setItem: (key, value) =>
      inOrder(key, async () => {
        // Đọc dòng đầu cũ để dọn mảnh; không đọc được thì vẫn phải lưu được.
        const old = await raw.getItem(key).catch(() => null);
        if (value.length <= size) {
          await raw.setItem(key, value);
        } else {
          // Mảnh mới mang số hiệu khác: ghi đủ rồi mới đổi dòng đầu, đứt giữa chừng vẫn còn bản cũ.
          const gen = old?.startsWith(MARK) ? Number(old.slice(MARK.length).split(':')[0]) + 1 : 1;
          const count = Math.ceil(value.length / size);
          const head = `${MARK}${gen}:${count}`;
          const keys = chunkKeys(key, head);
          try {
            for (let i = 0; i < count; i++) await raw.setItem(keys[i], value.slice(i * size, (i + 1) * size));
            await raw.setItem(key, head);
          } catch (e) {
            await drop(keys);
            throw e;
          }
        }
        await drop(chunkKeys(key, old));
      }),
  };
}

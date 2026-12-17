// Đọc ghi dữ liệu app trên một kho khóa-giá trị bất kỳ.
import type { BodyEntry } from '../../domain/body/body.ts';
import type { Meal } from '../../domain/meals/types.ts';
import { parseSettings } from '../../domain/settings/parseSettings.ts';
import { DEFAULT_SETTINGS, type Settings } from '../../domain/settings/settings.ts';
import { sanitizeActive } from '../../domain/training/session.ts';
import { EMPTY_TRAINING, type Training } from '../../domain/training/types.ts';
import type { AppRepository, KeyValueStore } from '../../services/ports.ts';
import { SESSIONS_KEPT, STORAGE_KEYS, THUMBS_KEPT } from './keys.ts';

/** Bản nháp buổi tập sai dạng thì để nguyên (màn hình tự xử lý); đúng dạng thì xóa ô rác. */
const cleanTraining = <T extends Partial<Training>>(t: T): T => {
  const ok = t.active && Array.isArray(t.active.exercises) && t.active.exercises.every((e) => e && Array.isArray(e.sets) && e.sets.every((s) => s && typeof s.kg === 'string' && typeof s.reps === 'string'));
  return ok ? { ...t, active: sanitizeActive(t.active as NonNullable<Training['active']>) } : t;
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Mảng mà mọi phần tử đều là đối tượng: phần tử lạ làm màn hình lỗi khi đọc `.dishes` hay `.at`. */
const isObjectList = (v: unknown) => Array.isArray(v) && v.every(isObject);

export function createAppRepository(store: KeyValueStore): AppRepository {
  async function read<T>(key: string, fallback: T, valid: (value: unknown) => boolean): Promise<T> {
    // Đọc lỗi thì ném ra ngoài: coi như trống rồi lưu lại sẽ xóa mất dữ liệu thật.
    const raw = await store.getItem(key);
    if (!raw) return fallback;
    try {
      const value: unknown = JSON.parse(raw);
      if (valid(value)) return value as T;
    } catch {}
    // Dữ liệu hỏng hoặc sai dạng (JSON hợp lệ nhưng không phải thứ app ghi): cất bản gốc sang chỗ khác trước khi app ghi đè.
    // Cất không được (đầy bộ nhớ) cũng không được làm app không mở nổi.
    await store.setItem(`${key}.broken`, raw).catch(() => {});
    return fallback;
  }

  async function write(key: string, value: unknown): Promise<boolean> {
    try {
      await store.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  return {
    loadMeals: () => read<Meal[]>(STORAGE_KEYS.meals, [], isObjectList),
    /** meals xếp mới nhất trước. Ảnh nhỏ chỉ giữ cho các bữa gần đây để khỏi đầy bộ nhớ. */
    async saveMeals(meals) {
      const trimmed = meals.map((m, i) => (i < THUMBS_KEPT ? m : { ...m, thumb: undefined }));
      // Vẫn không ghi được thì thử lại lần nữa, bỏ hết ảnh.
      return (await write(STORAGE_KEYS.meals, trimmed)) || write(STORAGE_KEYS.meals, meals.map((m) => ({ ...m, thumb: undefined })));
    },
    loadSettings: async () => parseSettings(await read<Partial<Settings>>(STORAGE_KEYS.settings, {}, isObject), DEFAULT_SETTINGS),
    saveSettings: (settings) => write(STORAGE_KEYS.settings, settings),
    loadTraining: async () => cleanTraining({ ...EMPTY_TRAINING, ...(await read<Partial<Training>>(STORAGE_KEYS.training, {}, (v) => isObject(v) && (v.sessions === undefined || Array.isArray(v.sessions)))) }),
    saveTraining: (training) => write(STORAGE_KEYS.training, { ...cleanTraining(training), sessions: training.sessions.slice(0, SESSIONS_KEPT) }),
    loadBody: () => read<BodyEntry[]>(STORAGE_KEYS.body, [], isObjectList),
    saveBody: (body) => write(STORAGE_KEYS.body, body),
  };
}

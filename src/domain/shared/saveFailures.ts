// Theo dõi việc lưu thất bại riêng cho từng loại dữ liệu: lưu loại này thành công không được xóa cảnh báo của loại khác.
export type StoredKind = 'meals' | 'settings' | 'training' | 'body';
export type SaveFailures = Record<StoredKind, boolean>;

export const NO_FAILURES: SaveFailures = { meals: false, settings: false, training: false, body: false };

/** Ghi kết quả lần lưu gần nhất của một loại. */
export const withSaveResult = (all: SaveFailures, kind: StoredKind, ok: boolean): SaveFailures => (all[kind] === !ok ? all : { ...all, [kind]: !ok });

export const anySaveFailed = (all: SaveFailures): boolean => Object.values(all).some(Boolean);

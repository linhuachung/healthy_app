// Khóa lưu trên máy. ĐÓNG BĂNG: đổi là người dùng mất dữ liệu.
export const STORAGE_KEYS = {
  meals: 'gymfood.meals.v1',
  settings: 'gymfood.settings.v1',
  training: 'gymfood.training.v1',
  body: 'gymfood.body.v1',
} as const;

export const THUMBS_KEPT = 60;
export const SESSIONS_KEPT = 500;

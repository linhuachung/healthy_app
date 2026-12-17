// Bữa ăn và món. Định dạng này được lưu vào máy và file sao lưu: chỉ thêm trường, không đổi tên.
export interface Nutrition {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Dish extends Nutrition {
  id: string;
  name: string;
  method: string;
  grams: number;
  ingredients: string[];
  /** Tên app nhận ra ban đầu. Không có nghĩa là món do người dùng thêm. */
  aiName?: string;
  /** Món thêm tay có nằm trong ảnh không (nếu có thì tính là app bỏ sót). */
  missedByApp?: boolean;
  removed?: 'wrong' | 'notEaten';
  unsure?: boolean;
  /** Tên khác app từng cân nhắc, dùng làm nút sửa nhanh. */
  alternatives?: string[];
  /** Đang chờ tính lại dinh dưỡng theo tên mới. */
  stale?: boolean;
  /** Số người dùng tự gõ, giữ nguyên khi tính lại. */
  manual?: Partial<Nutrition>;
  /** Khẩu phần app ước lượng lúc đầu, làm gốc cho ×0,5 … ×2. */
  baseGrams?: number;
}

export interface Meal {
  id: string;
  createdAt: number;
  thumb?: string;
  dishes: Dish[];
}

export type Estimate = Nutrition & { ingredients: string[] };

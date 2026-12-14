export type Goal = 'cut' | 'bulk' | 'lean' | 'maintain';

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

export interface Profile {
  sex: 'male' | 'female';
  age: number;
  heightCm: number;
  weightKg: number;
  activity: number;
}

export interface Settings {
  goal: Goal;
  kcalTarget: number;
  proteinTarget: number;
  model: 'claude-sonnet-5-5' | 'claude-opus-5-5';
  profile?: Profile;
  theme?: 'dark' | 'light' | 'system';
  lang?: 'vi' | 'en';
}

export interface LabelResult {
  readable: boolean;
  product: string;
  rating: 'good' | 'ok' | 'limit';
  summary: string;
  reasons: string[];
  ingredients: string[];
  flags: string[];
  /** Trên 100 g hoặc 100 ml; -1 nghĩa là nhãn không ghi. */
  per100: { kcal: number; protein: number; carbs: number; sugar: number; fat: number; satFat: number; sodiumMg: number };
}

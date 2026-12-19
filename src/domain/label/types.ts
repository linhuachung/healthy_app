// Kết quả đọc nhãn hoặc tra mã vạch.
export interface LabelResult {
  readable: boolean;
  product: string;
  rating: 'good' | 'ok' | 'limit';
  summary: string;
  reasons: string[];
  ingredients: string[];
  flags: string[];
  /** Đồ uống: so với mốc của đồ uống. Không rõ thì bỏ trống. */
  liquid?: boolean;
  /** Chỉ có khi quét mã vạch: nhóm gây dị ứng theo Open Food Facts; mảng trống nghĩa là họ không ghi. */
  allergens?: string[];
  /** Chỉ có khi quét mã vạch: chữ thành phần nguyên văn của Open Food Facts, chưa qua AI. */
  rawIngredients?: string;
  /** Trên 100 g hoặc 100 ml; -1 nghĩa là nhãn không ghi. */
  per100: { kcal: number; protein: number; carbs: number; sugar: number; fat: number; satFat: number; sodiumMg: number };
}

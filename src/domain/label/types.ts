// Kết quả đọc nhãn hoặc tra mã vạch.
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

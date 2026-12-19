// Đọc kết quả tra mã vạch của Open Food Facts.
import type { LabelResult } from './types.ts';

export interface Product {
  name: string;
  ingredients: string;
  allergens: string[];
  /** true khi Open Food Facts xếp vào đồ uống; không rõ thì bỏ trống. */
  liquid?: boolean;
  per100: LabelResult['per100'];
}

export const cleanCode = (code: string) => code.replace(/\D/g, '');
export const validCode = (code: string) => /^\d{8,14}$/.test(code);

/** "Nutella" của "Ferrero,Nutella" thành "Nutella (Ferrero)": bỏ thương hiệu đã nằm trong tên, chỉ giữ thương hiệu đầu còn lại. */
export function productTitle(name: string, brands: string): string {
  const key = (s: string) => s.normalize('NFC').toLowerCase();
  const brand = brands.split(',').map((b) => b.trim()).filter((b) => b && !key(name).includes(key(b)))[0];
  return name && brand ? `${name} (${brand})` : name || brand || '';
}

/** Trả về null khi không có sản phẩm hoặc không có gì để đánh giá. */
export function parseProduct(raw: unknown): Product | null {
  const x = raw as any;
  const p = x?.product;
  if (!p || x.status === 0 || x.status === 'failure') return null;
  const n = p.nutriments ?? {};
  const value = (key: string, factor = 1) => {
    const v = Number(n[key]);
    return n[key] !== undefined && n[key] !== '' && Number.isFinite(v) && v >= 0 ? Math.round(v * factor * 10) / 10 : -1;
  };
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const product: Product = {
    name: productTitle(text(p.product_name, 80), text(p.brands, 40)),
    ingredients: text(p.ingredients_text, 2000),
    allergens: Array.isArray(p.allergens_tags) ? p.allergens_tags.filter((a: unknown) => typeof a === 'string').map((a: string) => a.replace(/^\w\w:/, '')).slice(0, 20) : [],
    ...(Array.isArray(p.categories_tags) && p.categories_tags.includes('en:beverages') ? { liquid: true } : {}),
    per100: {
      kcal: value('energy-kcal_100g'),
      protein: value('proteins_100g'),
      carbs: value('carbohydrates_100g'),
      sugar: value('sugars_100g'),
      fat: value('fat_100g'),
      satFat: value('saturated-fat_100g'),
      sodiumMg: value('sodium_100g', 1000),
    },
  };
  return product.ingredients || Object.values(product.per100).some((v) => v >= 0) ? product : null;
}

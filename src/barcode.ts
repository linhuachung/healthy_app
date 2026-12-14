// Đọc kết quả tra mã vạch của Open Food Facts.
import type { LabelResult } from './types';

export interface Product {
  name: string;
  ingredients: string;
  allergens: string[];
  per100: LabelResult['per100'];
}

export const cleanCode = (code: string) => code.replace(/\D/g, '');
export const validCode = (code: string) => /^\d{8,14}$/.test(code);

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
    name: [text(p.product_name, 80), text(p.brands, 40)].filter(Boolean).join(', '),
    ingredients: text(p.ingredients_text, 2000),
    allergens: Array.isArray(p.allergens_tags) ? p.allergens_tags.filter((a: unknown) => typeof a === 'string').map((a: string) => a.replace(/^\w\w:/, '')).slice(0, 20) : [],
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

export async function lookup(code: string): Promise<Product> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  let response: Response;
  try {
    const fields = 'product_name,brands,ingredients_text,allergens_tags,nutriments';
    response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${cleanCode(code)}.json?fields=${fields}`, {
      signal: controller.signal,
      headers: { 'User-Agent': 'GymFood/1.0 (personal use)' },
    });
  } catch {
    throw new Error(controller.signal.aborted ? 'timeout' : 'network');
  } finally {
    clearTimeout(timer);
  }
  if (response.status === 429) throw new Error('barcode_busy');
  if (response.status === 404) throw new Error('barcode_missing');
  const product = parseProduct(await response.json().catch(() => null));
  if (!product) throw new Error('barcode_missing');
  return product;
}

import { askJson, maxImages } from './ai/provider';
import { DISHES_SCHEMA, ESTIMATE_SCHEMA, LABEL_SCHEMA, barcodePrompt, dishesPrompt, estimatePrompt, labelPrompt } from './ai/prompts';
import { buildHints, parseDishes, parseEstimate, parseLabel } from './logic';
import type { Photo } from './image';
import type { Product } from './barcode';
import type { LabelResult, Meal, Settings } from './types';

export async function analyzeMeal(photo: Photo, meals: Meal[], settings: Settings) {
  const limit = await maxImages();
  const hints = buildHints(meals, Math.min(3, Math.max(0, limit - 1)));
  const refs = hints.refs.map((r) => r.thumb.slice(r.thumb.indexOf(',') + 1));
  const raw = await askJson({
    prompt: dishesPrompt(hints, refs.length, settings.lang),
    images: [...refs, photo.base64],
    schema: DISHES_SCHEMA,
    model: settings.model,
  });
  return parseDishes(raw);
}

export async function estimateDish(name: string, method: string, grams: number, settings: Settings) {
  const raw = await askJson({ prompt: estimatePrompt(name, method, grams, settings.lang), images: [], schema: ESTIMATE_SCHEMA, model: settings.model });
  return parseEstimate(raw);
}

export async function analyzeLabel(photos: Photo[], settings: Settings) {
  const limit = await maxImages();
  const raw = await askJson({
    prompt: labelPrompt(settings.goal, settings.lang),
    images: photos.slice(0, limit).map((p) => p.base64),
    schema: LABEL_SCHEMA,
    model: settings.model,
  });
  return parseLabel(raw);
}

/** Claude chỉ nhận xét; số trên 100 g lấy thẳng từ dữ liệu tra được, không qua Claude. */
export async function analyzeProduct(product: Product, settings: Settings): Promise<LabelResult> {
  const raw = await askJson({ prompt: barcodePrompt(product, settings.goal, settings.lang), images: [], schema: LABEL_SCHEMA, model: settings.model });
  const label = parseLabel(raw);
  return { ...label, readable: true, product: product.name || label.product, per100: product.per100 };
}

// Ghép câu dặn, schema, ảnh tham chiếu và phần đọc kết quả thành các việc app cần.
import { parseLabel } from '../../domain/label/parse.ts';
import { buildHints } from '../../domain/meals/learning.ts';
import { parseDishes, parseEstimate } from '../../domain/meals/parse.ts';
import type { AiTransport, NutritionAi } from '../../services/ports.ts';
import { barcodePrompt, dishesPrompt, estimatePrompt, labelPrompt } from './prompts.ts';
import { DISHES_SCHEMA, ESTIMATE_SCHEMA, LABEL_SCHEMA } from './schemas.ts';

export function createNutritionAi(transport: AiTransport): NutritionAi {
  return {
    async analyzeMeal(photo, meals, settings) {
      const limit = await transport.maxImages();
      const hints = buildHints(meals, Math.min(3, Math.max(0, limit - 1)));
      const refs = hints.refs.map((r) => r.thumb.slice(r.thumb.indexOf(',') + 1));
      const raw = await transport.askJson({
        prompt: dishesPrompt(hints, refs.length, settings.lang),
        images: [...refs, photo.base64],
        schema: DISHES_SCHEMA,
        model: settings.model,
      });
      return parseDishes(raw);
    },
    async estimateDish(name, method, grams, settings) {
      const raw = await transport.askJson({ prompt: estimatePrompt(name, method, grams, settings.lang), images: [], schema: ESTIMATE_SCHEMA, model: settings.model });
      return parseEstimate(raw);
    },
    async analyzeLabel(photos, settings) {
      const limit = await transport.maxImages();
      const raw = await transport.askJson({
        prompt: labelPrompt(settings.goal, settings.lang),
        images: photos.slice(0, limit).map((p) => p.base64),
        schema: LABEL_SCHEMA,
        model: settings.model,
      });
      return { label: parseLabel(raw), skipped: Math.max(0, photos.length - limit) };
    },
    /** Claude chỉ nhận xét; số trên 100 g lấy thẳng từ dữ liệu tra được, không qua Claude. */
    async analyzeProduct(product, settings) {
      const raw = await transport.askJson({ prompt: barcodePrompt(product, settings.goal, settings.lang), images: [], schema: LABEL_SCHEMA, model: settings.model });
      const label = parseLabel(raw);
      return { ...label, readable: true, product: product.name || label.product, per100: product.per100 };
    },
  };
}

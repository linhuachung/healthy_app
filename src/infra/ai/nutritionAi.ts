// Ghép việc cần làm, ảnh tham chiếu và phần đọc kết quả thành các việc app cần. Câu dặn và schema do máy chủ dựng từ tasks.ts.
import { parseLabel } from '../../domain/label/parse.ts';
import { buildHints } from '../../domain/meals/learning.ts';
import { parseDishes, parseEstimate } from '../../domain/meals/parse.ts';
import type { AiTransport, NutritionAi } from '../../services/ports.ts';

export function createNutritionAi(transport: AiTransport): NutritionAi {
  return {
    connect: () => transport.connect(),
    async analyzeMeal(photo, meals, { lang = 'vi', model }) {
      const limit = await transport.maxImages();
      const { refs, corrections, frequent } = buildHints(meals, Math.min(3, Math.max(0, limit - 1)));
      const raw = await transport.askJson({
        task: { kind: 'meal', lang, refs: refs.map((r) => r.names), corrections, frequent },
        images: [...refs.map((r) => r.thumb.slice(r.thumb.indexOf(',') + 1)), photo.base64],
        model,
      });
      return parseDishes(raw);
    },
    async estimateDish(name, method, grams, { lang = 'vi', model }) {
      return parseEstimate(await transport.askJson({ task: { kind: 'estimate', lang, name, method, grams }, images: [], model }));
    },
    async analyzeLabel(photos, { goal, lang = 'vi', model }) {
      const limit = await transport.maxImages();
      const raw = await transport.askJson({ task: { kind: 'label', lang, goal }, images: photos.slice(0, limit).map((p) => p.base64), model });
      return { label: parseLabel(raw), skipped: Math.max(0, photos.length - limit) };
    },
    /** Claude chỉ nhận xét; số trên 100 g, chất gây dị ứng và thành phần gốc lấy thẳng từ dữ liệu tra được, không qua Claude. */
    async analyzeProduct(product, { goal, lang = 'vi', model }) {
      const label = parseLabel(await transport.askJson({ task: { kind: 'barcode', lang, goal, product }, images: [], model }));
      return { ...label, readable: true, product: product.name || label.product, per100: product.per100, liquid: product.liquid ?? label.liquid, allergens: product.allergens, rawIngredients: product.ingredients };
    },
  };
}

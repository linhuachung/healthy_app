// JSON schema ép Claude trả đúng khuôn.
import { COOKING_METHODS } from '../../domain/meals/cooking.ts';
const object = (properties: Record<string, unknown>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const s = { type: 'string' };
const n = { type: 'number' };
const b = { type: 'boolean' };
const arr = (items: unknown) => ({ type: 'array', items });

export const DISHES_SCHEMA = object({
  dishes: arr(
    object({
      name: s,
      method: { type: 'string', enum: COOKING_METHODS },
      grams: n,
      kcal: n,
      protein: n,
      carbs: n,
      fat: n,
      ingredients: arr(s),
      unsure: b,
      alternatives: arr(s),
    }),
  ),
});

export const ESTIMATE_SCHEMA = object({ kcal: n, protein: n, carbs: n, fat: n, ingredients: arr(s) });

export const LABEL_SCHEMA = object({
  readable: b,
  product: s,
  rating: { type: 'string', enum: ['good', 'ok', 'limit'] },
  summary: s,
  reasons: arr(s),
  ingredients: arr(s),
  flags: arr(s),
  liquid: b,
  per100: object({ kcal: n, protein: n, carbs: n, sugar: n, fat: n, satFat: n, sodiumMg: n }),
});

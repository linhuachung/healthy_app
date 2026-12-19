// Các việc app nhờ AI làm. App chỉ gửi việc; máy chủ (server/) kiểm tra rồi tự dựng câu dặn và schema,
// nên không ai dùng máy chủ để hỏi Claude chuyện khác được. Dùng chung cho app và máy chủ: không import React Native.
import { GOALS, type Goal } from '../../domain/shared/goal.ts';
import type { Lang } from '../../i18n/index.ts';
import type { AiTask } from '../../services/ports.ts';
import { MAX_IMAGES } from './contract.ts';
import { barcodePrompt, dishesPrompt, estimatePrompt, labelPrompt } from './prompts.ts';
import { DISHES_SCHEMA, ESTIMATE_SCHEMA, LABEL_SCHEMA } from './schemas.ts';

export function buildTask(task: AiTask): { prompt: string; schema: object } {
  switch (task.kind) {
    case 'meal': {
      const hints = { refs: task.refs.map((names) => ({ names, thumb: '' })), corrections: task.corrections, frequent: task.frequent };
      return { prompt: dishesPrompt(hints, task.refs.length, task.lang), schema: DISHES_SCHEMA };
    }
    case 'estimate':
      return { prompt: estimatePrompt(task.name, task.method, task.grams, task.lang), schema: ESTIMATE_SCHEMA };
    case 'label':
      return { prompt: labelPrompt(task.goal, task.lang), schema: LABEL_SCHEMA };
    case 'barcode':
      return { prompt: barcodePrompt(task.product, task.goal, task.lang), schema: LABEL_SCHEMA };
  }
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const list = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : []);
const names = (v: unknown, max: number) => list(v, max).map((x) => text(x, 80)).filter(Boolean);
/** -1 nghĩa là không có số, giống Product. */
const amount = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e6 ? v : -1);

/** Đọc việc do máy khách gửi lên: dựng lại từng trường, cắt chữ dài, bỏ trường lạ. Không hợp lệ thì trả null. */
export function readTask(raw: unknown, imageCount: number): AiTask | null {
  const x = (raw ?? {}) as any;
  const lang: Lang = x.lang === 'en' ? 'en' : 'vi';
  const goal: Goal | undefined = GOALS.find((g) => g === x.goal);
  if (imageCount > MAX_IMAGES) return null;
  switch (x.kind) {
    case 'meal': {
      const refs = list(x.refs, MAX_IMAGES - 1).map((r) => names(r, 12));
      if (imageCount !== refs.length + 1) return null;
      const corrections = list(x.corrections, 30)
        .map((c: any) => ({ from: text(c?.from, 80), to: text(c?.to, 80) }))
        .filter((c) => c.from && c.to);
      return { kind: 'meal', lang, refs, corrections, frequent: names(x.frequent, 25) };
    }
    case 'estimate': {
      const name = text(x.name, 120);
      const grams = amount(x.grams);
      if (imageCount !== 0 || !name || grams <= 0) return null;
      return { kind: 'estimate', lang, name, method: text(x.method, 40), grams };
    }
    case 'label':
      return imageCount > 0 && goal ? { kind: 'label', lang, goal } : null;
    case 'barcode': {
      const p = x.product;
      if (imageCount !== 0 || !goal || typeof p !== 'object' || p === null) return null;
      const per = p.per100 ?? {};
      const per100 = {
        kcal: amount(per.kcal), protein: amount(per.protein), carbs: amount(per.carbs), sugar: amount(per.sugar),
        fat: amount(per.fat), satFat: amount(per.satFat), sodiumMg: amount(per.sodiumMg),
      };
      return { kind: 'barcode', lang, goal, product: { name: text(p.name, 130), ingredients: text(p.ingredients, 2000), allergens: names(p.allergens, 20), per100 } };
    }
    default:
      return null;
  }
}

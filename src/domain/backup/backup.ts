// Tạo và đọc file sao lưu. File có thể đến từ bất kỳ đâu nên chỉ nhận đúng những gì app hiểu.
import { hasMeasure, inRange, MEASURES, type BodyEntry } from '../body/body.ts';
import { dayKey } from '../shared/dates.ts';
import type { Meal } from '../meals/types.ts';
import { LANGS, MODELS, THEMES, type Settings } from '../settings/settings.ts';
import { GOALS } from '../shared/goal.ts';
import { EMPTY_TRAINING, type Training } from '../training/types.ts';

export interface AppData {
  meals: Meal[];
  settings: Settings;
  training: Training;
  body: BodyEntry[];
}

/** API key không nằm trong file sao lưu. */
export const buildBackup = ({ meals, settings, training, body }: AppData, now: number) =>
  JSON.stringify({ app: 'gymfood', version: 1, exportedAt: now, meals, settings, training: { ...training, active: undefined }, body });

const isObject = (v: unknown): v is Record<string, any> => typeof v === 'object' && v !== null && !Array.isArray(v);
const list = (v: unknown): any[] => (Array.isArray(v) ? v.filter(isObject) : []);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const oneOf = <T>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);

export function parseBackup(text: string, defaults: Settings): AppData {
  let x: any;
  try {
    x = JSON.parse(text);
  } catch {
    throw new Error('bad_backup');
  }
  if (!isObject(x) || x.app !== 'gymfood' || x.version !== 1 || !Array.isArray(x.meals)) throw new Error('bad_backup');

  const meals: Meal[] = list(x.meals)
    .filter((m) => str(m.id) && num(m.createdAt) && Array.isArray(m.dishes))
    .map((m) => ({
      id: m.id,
      createdAt: m.createdAt,
      // Chỉ nhận ảnh nhúng sẵn, không nhận đường dẫn ra ngoài.
      thumb: str(m.thumb).startsWith('data:image/') ? m.thumb : undefined,
      dishes: list(m.dishes)
        .filter((d) => str(d.id) && str(d.name))
        .map((d) => ({
          ...d,
          id: d.id,
          name: d.name,
          method: str(d.method) || 'khác',
          grams: num(d.grams),
          kcal: num(d.kcal),
          protein: num(d.protein),
          carbs: num(d.carbs),
          fat: num(d.fat),
          ingredients: Array.isArray(d.ingredients) ? d.ingredients.filter((i: unknown) => typeof i === 'string') : [],
          alternatives: Array.isArray(d.alternatives) ? d.alternatives.filter((i: unknown) => typeof i === 'string') : undefined,
        })),
    }));

  const s = isObject(x.settings) ? x.settings : {};
  const p = isObject(s.profile) ? s.profile : null;
  const settings: Settings = {
    goal: oneOf(s.goal, GOALS, defaults.goal),
    kcalTarget: num(s.kcalTarget) || defaults.kcalTarget,
    proteinTarget: num(s.proteinTarget) || defaults.proteinTarget,
    model: oneOf(s.model, MODELS, defaults.model),
    theme: oneOf(s.theme, THEMES, 'dark'),
    lang: oneOf(s.lang, LANGS, 'vi'),
    profile:
      p && num(p.age) && num(p.heightCm) && num(p.weightKg)
        ? { sex: oneOf(p.sex, ['male', 'female'], 'male'), age: p.age, heightCm: p.heightCm, weightKg: p.weightKg, activity: num(p.activity) || 1.55 }
        : undefined,
  };

  const t = isObject(x.training) ? x.training : {};
  const training: Training = {
    ...EMPTY_TRAINING,
    days: oneOf(t.days, [3, 4, 5, 6], 3),
    place: oneOf(t.place, ['gym', 'home'], 'gym'),
    goal: oneOf(t.goal, [...GOALS, undefined], undefined),
    swaps: isObject(t.swaps) ? Object.fromEntries(Object.entries(t.swaps).filter(([, v]) => typeof v === 'string')) as Record<string, string> : {},
    sessions: list(t.sessions)
      .filter((v) => str(v.id) && num(v.startedAt) && Array.isArray(v.exercises))
      .map((v) => ({
        id: v.id,
        startedAt: v.startedAt,
        finishedAt: num(v.finishedAt) || v.startedAt,
        dayId: str(v.dayId),
        exercises: list(v.exercises)
          .filter((e) => str(e.id))
          .map((e) => ({ id: e.id, planned: num(e.planned), sets: list(e.sets).map((set) => ({ kg: num(set.kg), reps: num(set.reps) })) })),
      })),
    cardio: list(t.cardio).filter((c) => num(c.at) && num(c.minutes)).map((c) => ({ at: c.at, minutes: c.minutes })),
  };

  // Dòng không còn số đo hợp lệ nào (cả dòng ngoài khoảng) là dòng rỗng: bỏ.
  const body: BodyEntry[] = list(x.body)
    .filter((e) => num(e.at))
    .map((e) => Object.fromEntries([['at', e.at], ...(e.noImport === true ? [['noImport', true]] : []), ...MEASURES.filter((k) => inRange(k, num(e[k]))).map((k) => [k, e[k]])]) as BodyEntry)
    .filter((e) => e.noImport || hasMeasure(e))
    .sort((a, b) => b.at - a.at);

  return { meals: meals.sort((a, b) => b.createdAt - a.createdAt), settings, training, body };
}

export const backupFileName = (now: number) => `gymfood-${dayKey(now)}.json`;

// Đọc cài đặt lưu trên máy: từng trường sai kiểu hay ngoài khoảng thì lấy mặc định, thay vì làm app lỗi.
import { GOALS } from '../shared/goal.ts';
import { LANGS, MODELS, THEMES, type Profile, type Settings } from './settings.ts';

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const positive = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const oneOf = <T>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);

export function parseSettings(raw: unknown, defaults: Settings): Settings {
  const s = isObject(raw) ? raw : {};
  const p = isObject(s.profile) ? s.profile : null;
  const profile: Profile | undefined =
    p && positive(p.age) && positive(p.heightCm) && positive(p.weightKg)
      ? { sex: oneOf(p.sex, ['male', 'female'] as const, 'male'), age: p.age, heightCm: p.heightCm, weightKg: p.weightKg, activity: positive(p.activity) ? p.activity : 1.55 }
      : undefined;
  return {
    ...defaults,
    goal: oneOf(s.goal, GOALS, defaults.goal),
    kcalTarget: positive(s.kcalTarget) ? s.kcalTarget : defaults.kcalTarget,
    proteinTarget: positive(s.proteinTarget) ? s.proteinTarget : defaults.proteinTarget,
    model: oneOf(s.model, MODELS, defaults.model),
    theme: oneOf(s.theme, THEMES, defaults.theme ?? 'dark'),
    lang: oneOf(s.lang, LANGS, defaults.lang ?? 'vi'),
    ...(profile ? { profile } : {}),
  };
}

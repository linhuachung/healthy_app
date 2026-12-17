// Tính mục tiêu calo và đạm.
import type { Goal } from '../shared/goal.ts';
import { parseAmount, parseNumber, type AmountParse } from '../shared/numbers.ts';
import type { Profile, Settings } from './settings.ts';

/** Mifflin-St Jeor, có ngưỡng an toàn. Chỉ là điểm bắt đầu để tự chỉnh. */
export type TargetNote = { key: 'under18' | 'lowBmi' } | { key: 'floor'; kcal: number };

export function suggestTargets(p: Profile, goal: Goal): { kcal: number; protein: number; notes: TargetNote[] } {
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  const tdee = bmr * p.activity;
  const floor = p.sex === 'male' ? 1500 : 1200;
  const bmi = p.weightKg / (p.heightCm / 100) ** 2;
  const notes: TargetNote[] = [];
  let delta = goal === 'cut' ? -Math.min(500, tdee * 0.2) : goal === 'lean' ? -200 : goal === 'bulk' ? 300 : 0;
  if (delta < 0 && (p.age < 18 || bmi < 18.5)) {
    delta = 0;
    notes.push({ key: p.age < 18 ? 'under18' : 'lowBmi' });
  }
  let kcal = tdee + delta;
  if (kcal < floor) {
    kcal = floor;
    notes.push({ key: 'floor', kcal: floor });
  }
  const perKg = goal === 'maintain' ? 1.6 : goal === 'bulk' ? 1.8 : 2;
  return { kcal: Math.round(kcal / 10) * 10, protein: Math.round(p.weightKg * perKg), notes };
}

/** Đủ số đo thì mới tính được mục tiêu. */
export const isProfileComplete = (p: Profile) => p.age >= 10 && p.age <= 100 && p.heightCm >= 100 && p.heightCm <= 250 && p.weightKg >= 30 && p.weightKg <= 350;

/** Đổi cân nặng trong hồ sơ rồi tính lại mục tiêu (nút trên màn Cân nặng). */
export function retargetFromWeight(settings: Settings, weightKg: number): Settings | null {
  if (!settings.profile) return null;
  const profile = { ...settings.profile, weightKg };
  const target = suggestTargets(profile, settings.goal);
  return { ...settings, profile, kcalTarget: target.kcal, proteinTarget: target.protein };
}

/** Đọc các ô nhập của hồ sơ; ô trống hoặc sai thành 0. */
export const profileFromForm = (sex: Profile['sex'], activity: number, age: string, height: string, weight: string): Profile => ({
  sex,
  activity,
  age: parseNumber(age),
  heightCm: parseNumber(height),
  weightKg: parseNumber(weight),
});

/** Chặn gõ nhầm ở ô mục tiêu tự nhập. */
export const MAX_TARGET = { kcal: 20000, protein: 2000 } as const;

/** Một ô mục tiêu: số nguyên lớn hơn 0; "1.800" và "1,800" là một nghìn tám, không phải 1,8. */
export function parseTarget(input: string, key: keyof typeof MAX_TARGET): AmountParse {
  const { value, error } = parseAmount(input, MAX_TARGET[key]);
  if (error) return { value: 0, error };
  const whole = Math.round(value);
  return whole > 0 ? { value: whole } : { value: 0, error: 'invalid' };
}

/** Người dùng tự gõ calo và đạm: null nếu có ô không hợp lệ. */
export function manualTargetsPatch(settings: Settings, profile: Profile, kcal: string, protein: string): Settings | null {
  const k = parseTarget(kcal, 'kcal');
  const p = parseTarget(protein, 'protein');
  if (k.error || p.error) return null;
  return { ...settings, profile: isProfileComplete(profile) ? profile : settings.profile, kcalTarget: k.value, proteinTarget: p.value };
}

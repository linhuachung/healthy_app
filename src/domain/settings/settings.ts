// Cài đặt người dùng. Định dạng này được lưu vào máy và file sao lưu: chỉ thêm trường, không đổi tên.
import type { Goal } from '../shared/goal.ts';

export const MODELS = ['claude-sonnet-5-5', 'claude-opus-5-5'] as const;
export const THEMES = ['dark', 'light', 'system'] as const;
export const LANGS = ['vi', 'en'] as const;

export type Model = (typeof MODELS)[number];
export type ThemeChoice = (typeof THEMES)[number];
export type LangChoice = (typeof LANGS)[number];

export interface Profile {
  sex: 'male' | 'female';
  age: number;
  heightCm: number;
  weightKg: number;
  activity: number;
}

export interface Settings {
  goal: Goal;
  kcalTarget: number;
  proteinTarget: number;
  model: Model;
  profile?: Profile;
  theme?: ThemeChoice;
  lang?: LangChoice;
}

export const DEFAULT_SETTINGS: Settings = { goal: 'lean', kcalTarget: 2200, proteinTarget: 130, model: 'claude-sonnet-5-5', theme: 'dark', lang: 'vi' };

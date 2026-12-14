import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BodyEntry } from './body';
import { EMPTY_TRAINING, type Training } from './training';
import type { Meal, Settings } from './types';

export const DEFAULT_SETTINGS: Settings = { goal: 'lean', kcalTarget: 2200, proteinTarget: 130, model: 'claude-sonnet-5-5', theme: 'dark', lang: 'vi' };

const MEALS = 'gymfood.meals.v1';
const SETTINGS = 'gymfood.settings.v1';
const TRAINING = 'gymfood.training.v1';
const BODY = 'gymfood.body.v1';
const THUMBS_KEPT = 60;
const SESSIONS_KEPT = 500;

async function read<T>(key: string, fallback: T): Promise<T> {
  // Đọc lỗi thì ném ra ngoài: coi như trống rồi lưu lại sẽ xóa mất dữ liệu thật.
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    // Dữ liệu hỏng: cất bản gốc sang chỗ khác trước khi app ghi đè.
    await AsyncStorage.setItem(`${key}.broken`, raw);
    return fallback;
  }
}

export const loadMeals = () => read<Meal[]>(MEALS, []);
export const loadSettings = async () => ({ ...DEFAULT_SETTINGS, ...(await read<Partial<Settings>>(SETTINGS, {})) });

export const loadTraining = async () => ({ ...EMPTY_TRAINING, ...(await read<Partial<Training>>(TRAINING, {})) });

export async function saveTraining(training: Training): Promise<boolean> {
  try {
    await AsyncStorage.setItem(TRAINING, JSON.stringify({ ...training, sessions: training.sessions.slice(0, SESSIONS_KEPT) }));
    return true;
  } catch {
    return false;
  }
}

export const loadBody = () => read<BodyEntry[]>(BODY, []);

export async function saveBody(body: BodyEntry[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(BODY, JSON.stringify(body));
    return true;
  } catch {
    return false;
  }
}

/** meals xếp mới nhất trước. Ảnh nhỏ chỉ giữ cho các bữa gần đây để khỏi đầy bộ nhớ. */
export async function saveMeals(meals: Meal[]): Promise<boolean> {
  const trimmed = meals.map((m, i) => (i < THUMBS_KEPT ? m : { ...m, thumb: undefined }));
  try {
    await AsyncStorage.setItem(MEALS, JSON.stringify(trimmed));
    return true;
  } catch {
    try {
      await AsyncStorage.setItem(MEALS, JSON.stringify(meals.map((m) => ({ ...m, thumb: undefined }))));
      return true;
    } catch {
      return false;
    }
  }
}

export async function saveSettings(settings: Settings): Promise<boolean> {
  try {
    await AsyncStorage.setItem(SETTINGS, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

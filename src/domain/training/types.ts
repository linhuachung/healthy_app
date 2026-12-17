// Kiểu dữ liệu lịch tập. Được lưu vào máy và file sao lưu: chỉ thêm trường, không đổi tên.
import type { Goal } from '../shared/goal.ts';

export type Place = 'gym' | 'home';
export type Kind = 'weight' | 'body' | 'time';
export type Role = 'main' | 'assist' | 'iso' | 'core';
export type Days = 3 | 4 | 5 | 6;

export interface Exercise {
  id: string;
  pattern: string;
  places: Place[];
  kind: Kind;
  /** Mỗi lần tăng bao nhiêu kg. */
  step: number;
}

export interface Item {
  id: string;
  /** Bài mặc định của chỗ này, để nhớ lựa chọn đổi bài. */
  base: string;
  sets: number;
  min: number;
  max: number;
  rest: number;
}

export interface PlanDay {
  id: string;
  items: Item[];
}

export type Swaps = Record<string, string>;

export interface LoggedSet {
  kg: number;
  reps: number;
}

export interface Session {
  id: string;
  startedAt: number;
  finishedAt: number;
  dayId: string;
  exercises: { id: string; planned: number; sets: LoggedSet[] }[];
}

export interface ActiveSet {
  kg: string;
  reps: string;
  done: boolean;
}

export interface ActiveExercise extends Omit<Item, 'sets'> {
  planned: number;
  sets: ActiveSet[];
}

export interface Active {
  id: string;
  startedAt: number;
  dayId: string;
  exercises: ActiveExercise[];
  rest?: { until: number };
}

export interface Training {
  days: Days;
  place: Place;
  /** Để trống thì theo mục tiêu trong Cài đặt. */
  goal?: Goal;
  swaps: Swaps;
  /** Mới nhất trước. */
  sessions: Session[];
  active?: Active;
  cardio: { at: number; minutes: number }[];
}

export const EMPTY_TRAINING: Training = { days: 3, place: 'gym', swaps: {}, sessions: [], cardio: [] };

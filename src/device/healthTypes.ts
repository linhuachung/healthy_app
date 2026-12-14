// Đồng bộ với Apple Health (iOS, gồm cả Apple Watch) và Health Connect (Android).
export interface DaySteps {
  at: number;
  steps: number;
}

export interface WeightSample {
  at: number;
  weightKg: number;
}

export interface Health {
  /** Xin quyền đọc bước chân, cân nặng và ghi cân nặng, buổi tập. Ném 'health_unavailable' hoặc 'health_denied'. */
  connect(): Promise<void>;
  /** 7 ngày gần nhất, hôm nay đứng cuối. */
  weekOfSteps(): Promise<DaySteps[]>;
  /** Cân nặng ghi trong 90 ngày gần nhất. */
  weights(): Promise<WeightSample[]>;
  saveWeight(weightKg: number, at: number): Promise<void>;
  saveWorkout(startedAt: number, finishedAt: number): Promise<void>;
}

/** Đầu ngày của hôm nay và 6 ngày trước, cũ nhất đứng trước. */
export function lastSevenDays(now = Date.now()): { start: Date; end: Date }[] {
  return [6, 5, 4, 3, 2, 1, 0].map((back) => {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - back);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, end: back ? end : new Date(now) };
  });
}

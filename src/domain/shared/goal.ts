// Mục tiêu tập và ăn, dùng chung cho dinh dưỡng và lịch tập.
export const GOALS = ['cut', 'bulk', 'lean', 'maintain'] as const;
export type Goal = (typeof GOALS)[number];

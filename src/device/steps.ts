// Bước chân do chính iPhone đếm (không gồm Apple Watch).
import { Pedometer } from 'expo-sensors';

export const hasSteps = true;

/** 7 ngày gần nhất, hôm nay đứng cuối. */
export async function weekOfSteps(): Promise<{ at: number; steps: number }[]> {
  if (!(await Pedometer.isAvailableAsync())) throw new Error('steps_unavailable');
  if (!(await Pedometer.requestPermissionsAsync()).granted) throw new Error('steps_denied');
  const days = [];
  for (let back = 6; back >= 0; back--) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - back);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const { steps } = await Pedometer.getStepCountAsync(start, back ? end : new Date());
    days.push({ at: start.getTime(), steps });
  }
  return days;
}

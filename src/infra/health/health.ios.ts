import {
  isHealthDataAvailable,
  queryQuantitySamples,
  queryStatisticsForQuantity,
  requestAuthorization,
  saveQuantitySample,
  saveWorkoutSample,
  WorkoutActivityType,
} from '@kingstinct/react-native-healthkit';
import { lastSevenDays } from '../../domain/shared/dates.ts';
import type { Health } from '../../services/ports.ts';

const STEPS = 'HKQuantityTypeIdentifierStepCount';
const WEIGHT = 'HKQuantityTypeIdentifierBodyMass';
const WORKOUT = 'HKWorkoutTypeIdentifier';

export const health: Health = {
  async connect() {
    if (!isHealthDataAvailable()) throw new Error('health_unavailable');
    // iOS không cho app biết người dùng có từ chối quyền đọc hay không.
    await requestAuthorization({ toRead: [STEPS, WEIGHT], toShare: [WEIGHT, WORKOUT] });
  },
  async weekOfSteps() {
    const days = [];
    for (const { start, end } of lastSevenDays()) {
      // Thống kê của Health tự gộp iPhone và Watch, không đếm trùng.
      const result = await queryStatisticsForQuantity(STEPS, ['cumulativeSum'], {
        unit: 'count',
        filter: { date: { startDate: start, endDate: end } },
      });
      days.push({ at: start.getTime(), steps: Math.round(result.sumQuantity?.quantity ?? 0) });
    }
    return days;
  },
  async weights() {
    const startDate = new Date(Date.now() - 90 * 86_400_000);
    const samples = await queryQuantitySamples(WEIGHT, { unit: 'kg', limit: 0, ascending: false, filter: { date: { startDate } } });
    return samples.map((s) => ({ at: new Date(s.startDate).getTime(), weightKg: s.quantity }));
  },
  async saveWeight(weightKg, at) {
    await saveQuantitySample(WEIGHT, 'kg', weightKg, new Date(at), new Date(at));
  },
  async saveWorkout(startedAt, finishedAt) {
    await saveWorkoutSample(WorkoutActivityType.traditionalStrengthTraining, [], new Date(startedAt), new Date(finishedAt));
  },
};

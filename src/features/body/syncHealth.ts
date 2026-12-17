// Một lần đồng bộ với Apple Health / Health Connect. Thuần TypeScript để test bằng node được.
import type { DaySteps, Health, WeightSample } from '../../services/ports.ts';

export type SyncResult = { error: '' | 'health_denied' | 'health_unavailable'; steps?: DaySteps[]; weights?: WeightSample[] };

export async function syncHealth(health: Health): Promise<SyncResult> {
  try {
    await health.connect();
  } catch (e) {
    // Lỗi của thư viện là câu tiếng Anh kỹ thuật, đổi về mã của app.
    return { error: e instanceof Error && e.message === 'health_denied' ? 'health_denied' : 'health_unavailable' };
  }
  // Người dùng có thể chỉ cho phép một trong hai: đọc được phần nào thì hiện phần đó.
  const [steps, weights] = await Promise.allSettled([health.weekOfSteps(), health.weights()]);
  const result: SyncResult = { error: '' };
  if (steps.status === 'fulfilled') result.steps = steps.value;
  if (weights.status === 'fulfilled') result.weights = weights.value;
  if (!result.steps && !result.weights) result.error = 'health_denied';
  return result;
}

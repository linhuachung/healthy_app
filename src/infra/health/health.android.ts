import {
  aggregateRecord,
  ExerciseType,
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  insertRecords,
  readRecords,
  requestPermission,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';
import { lastSevenDays } from '../../domain/shared/dates.ts';
import type { Health } from '../../services/ports.ts';
import { canRead, canReadAnything } from './grants.ts';

/** Đọc khi chưa có quyền có thể trả mảng rỗng thay vì ném lỗi, nên tự kiểm tra trước. */
async function requireRead(recordType: 'Steps' | 'Weight') {
  if (!canRead(await getGrantedPermissions(), recordType)) throw new Error('health_denied');
}

async function ready() {
  if ((await getSdkStatus()) !== SdkAvailabilityStatus.SDK_AVAILABLE || !(await initialize())) throw new Error('health_unavailable');
}

export const health: Health = {
  async connect() {
    await ready();
    await requestPermission([
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'Weight' },
      { accessType: 'write', recordType: 'Weight' },
      { accessType: 'write', recordType: 'ExerciseSession' },
    ]);
    // Quyền còn sót hoặc chỉ cấp quyền ghi cũng làm requestPermission trả danh sách không rỗng: hỏi lại danh sách thật.
    if (!canReadAnything(await getGrantedPermissions())) throw new Error('health_denied');
  },
  async weekOfSteps() {
    await ready();
    await requireRead('Steps');
    const days = [];
    for (const { start, end } of lastSevenDays()) {
      const result = await aggregateRecord({
        recordType: 'Steps',
        timeRangeFilter: { operator: 'between', startTime: start.toISOString(), endTime: end.toISOString() },
      });
      days.push({ at: start.getTime(), steps: result.COUNT_TOTAL ?? 0 });
    }
    return days;
  },
  async weights() {
    await ready();
    await requireRead('Weight');
    const { records } = await readRecords('Weight', {
      timeRangeFilter: { operator: 'after', startTime: new Date(Date.now() - 90 * 86_400_000).toISOString() },
      ascendingOrder: false,
    });
    return records.map((r) => ({ at: new Date(r.time).getTime(), weightKg: r.weight.inKilograms }));
  },
  async saveWeight(weightKg, at) {
    await ready();
    await insertRecords([{ recordType: 'Weight', time: new Date(at).toISOString(), weight: { value: weightKg, unit: 'kilograms' } }]);
  },
  async saveWorkout(startedAt, finishedAt) {
    await ready();
    await insertRecords([
      {
        recordType: 'ExerciseSession',
        startTime: new Date(startedAt).toISOString(),
        endTime: new Date(finishedAt).toISOString(),
        exerciseType: ExerciseType.STRENGTH_TRAINING,
      },
    ]);
  },
};

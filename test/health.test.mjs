import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeWeights } from '../src/body.ts';
import { lastSevenDays } from '../src/device/healthTypes.ts';

const at = (day, hour = 8) => new Date(2026, 11, day, hour).getTime();

test('gộp cân nặng: mỗi ngày lấy lần cuối, không đè số đã ghi trong app', () => {
  const entries = [{ at: at(10), weightKg: 70 }, { at: at(9), waistCm: 80 }];
  const merged = mergeWeights(entries, [
    { at: at(10, 20), weightKg: 99 },
    { at: at(9, 7), weightKg: 71 },
    { at: at(9, 21), weightKg: 70.44 },
    { at: at(11), weightKg: 69.8 },
    { at: at(8), weightKg: 700 },
  ]);
  assert.deepEqual(merged, [{ at: at(11), weightKg: 69.8 }, { at: at(10), weightKg: 70 }, { at: at(9), waistCm: 80, weightKg: 70.4 }]);
  assert.equal(mergeWeights(merged, [{ at: at(10), weightKg: 75 }]), merged);
});

test('bảy ngày: hôm nay đứng cuối và chỉ tính đến bây giờ', () => {
  const now = at(14, 15);
  const days = lastSevenDays(now);
  assert.equal(days.length, 7);
  assert.equal(days[0].start.getTime(), at(8, 0));
  assert.equal(days[0].end.getTime(), at(9, 0));
  assert.equal(days[6].end.getTime(), now);
});

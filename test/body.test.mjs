import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeWeights, pace, record, weeklyChange } from '../src/domain/body/body.ts';

const DAY = 86_400_000;
const NOW = new Date(2026, 11, 13, 12).getTime();
const at = (day, hour = 8) => new Date(2026, 11, day, hour).getTime();

test('cân trong ngày thì gộp một dòng; tính tốc độ mỗi tuần', () => {
  let entries = record([], { weightKg: 71 }, NOW);
  entries = record(entries, { waistCm: 80 }, NOW + 1000);
  assert.deepEqual([entries.length, entries[0].weightKg, entries[0].waistCm], [1, 71, 80]);
  const falling = [0, 7, 14].map((back) => ({ at: NOW - back * DAY, weightKg: 70 + back / 14 }));
  assert.equal(weeklyChange(falling, NOW), -0.5);
  assert.equal(weeklyChange(falling.slice(0, 2), NOW), null);
  assert.equal(pace('cut', -0.5, 70), 'good');
  assert.equal(pace('cut', -1, 70), 'fast');
  assert.equal(pace('bulk', 0, 70), 'slow');
});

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

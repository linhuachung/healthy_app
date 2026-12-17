import assert from 'node:assert/strict';
import test from 'node:test';
import { lastSevenDays } from '../src/domain/shared/dates.ts';

const at = (day, hour = 8) => new Date(2026, 11, day, hour).getTime();

test('bảy ngày: hôm nay đứng cuối và chỉ tính đến bây giờ', () => {
  const now = at(14, 15);
  const days = lastSevenDays(now);
  assert.equal(days.length, 7);
  assert.equal(days[0].start.getTime(), at(8, 0));
  assert.equal(days[0].end.getTime(), at(9, 0));
  assert.equal(days[6].end.getTime(), now);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { dayTitle } from '../src/features/training/format.ts';
import { strings } from '../src/i18n/index.ts';
import { plural } from '../src/i18n/format.ts';

test('lịch 3 buổi toàn thân: cả ba buổi có tên và đủ A, B, C', () => {
  const plan = ['full_a', 'full_b', 'full_c'];
  assert.deepEqual(plan.map((id) => dayTitle(strings.vi, id, plan)), ['Toàn thân A', 'Toàn thân B', 'Toàn thân C']);
  assert.equal(dayTitle(strings.en, 'full_c', plan).endsWith('C'), true);
});

test('buổi không trùng loại thì không thêm chữ cái', () => {
  assert.equal(dayTitle(strings.vi, 'push', ['push', 'pull', 'legs']), 'Ngực, vai, tay sau');
});

test('đổi giáo án giữa buổi: buổi đang tập không còn trong lịch vẫn giữ chữ A', () => {
  assert.equal(dayTitle(strings.vi, 'full_a', ['push', 'pull', 'legs']), 'Toàn thân A');
});

test('số ít/số nhiều tiếng Anh: 1 set, 0 sets, 2 sets, 1 meal, 1 workout', () => {
  const en = strings.en;
  assert.equal(plural(1, 'set'), '1 set');
  assert.equal(plural(0, 'set'), '0 sets');
  assert.equal(plural(2, 'workout'), '2 workouts');
  assert.equal(en.train.saved(1), 'Workout saved, 1 set');
  assert.equal(en.train.saved(3), 'Workout saved, 3 sets');
  assert.equal(en.train.historyMeta(5, 1, '0'), '5 min, 1 set');
  assert.match(en.backup.confirm(1, 1, 1), /^The file has 1 meal, 1 workout and 1 measurement\./);
  assert.match(en.backup.confirm(2, 0, 30), /^The file has 2 meals, 0 workouts and 30 measurements\./);
});

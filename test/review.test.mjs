// Lỗi tìm ra khi soát mã (17/12/2026).
import assert from 'node:assert/strict';
import test from 'node:test';
import { backupFileName, buildBackup, parseBackup } from '../src/domain/backup/backup.ts';
import { mergeWeights, removeEntry } from '../src/domain/body/body.ts';
import { applyEstimate, createMeal } from '../src/domain/meals/meals.ts';
import { DEFAULT_SETTINGS } from '../src/domain/settings/settings.ts';
import { parseSetNumber } from '../src/domain/shared/numbers.ts';
import { startSession } from '../src/domain/training/session.ts';
import { EMPTY_TRAINING } from '../src/domain/training/types.ts';

test('số gõ trong lúc đang chờ ước lượng không bị kết quả cũ ghi đè', () => {
  const asked = { id: 'd', name: 'phở', method: 'luộc', grams: 200, kcal: 1, protein: 1, carbs: 1, fat: 1, ingredients: [], stale: true, manual: {} };
  const current = { ...asked, kcal: 500, manual: { kcal: 500 } };
  const done = applyEstimate(current, asked, { kcal: 300, protein: 20, carbs: 30, fat: 5, ingredients: [] });
  assert.deepEqual([done.kcal, done.protein, done.stale], [500, 20, false]);
});

test('kg điền sẵn giữ 2 chữ số lẻ; 1.000 được ghi đúng là 1000', () => {
  const day = { id: 'full_a', items: [{ id: 'bench', base: 'bench', sets: 1, min: 8, max: 12, rest: 60 }] };
  const sessions = [{ id: 's', startedAt: 1, finishedAt: 2, dayId: 'full_a', exercises: [{ id: 'bench', planned: 1, sets: [{ kg: 21.25, reps: 9 }] }] }];
  const fmt = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
  assert.equal(startSession(day, sessions, 'a', 3, fmt).exercises[0].sets[0].kg, '21,25');
  assert.deepEqual([parseSetNumber('1.000'), parseSetNumber('42,5'), parseSetNumber('-5')], [1000, 42.5, 0]);
});

test('cân đã xóa không bị đồng bộ Health đưa lại, kể cả sau khi khôi phục', () => {
  const at = new Date(2026, 11, 1, 8).getTime();
  const removed = removeEntry([{ at, weightKg: 85 }], at);
  const back = parseBackup(buildBackup({ meals: [], settings: DEFAULT_SETTINGS, training: EMPTY_TRAINING, body: removed }, at), DEFAULT_SETTINGS).body;
  assert.deepEqual(back, [{ at, noImport: true }]);
  assert.equal(mergeWeights(back, [{ at, weightKg: 85 }]), back);
});

test('bữa ăn lấy giờ chụp; tên file sao lưu theo ngày của máy', () => {
  assert.equal(createMeal([], undefined, 123).createdAt, 123);
  assert.equal(backupFileName(new Date(2026, 11, 17, 0, 30).getTime()), 'gymfood-2026-12-17.json');
});

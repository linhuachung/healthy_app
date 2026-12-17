import assert from 'node:assert/strict';
import test from 'node:test';
import { buildBackup, parseBackup } from '../src/domain/backup/backup.ts';
import { EMPTY_TRAINING } from '../src/domain/training/types.ts';

const NOW = new Date(2026, 11, 13, 12).getTime();
const settings = { goal: 'lean', kcalTarget: 2200, proteinTarget: 130, model: 'claude-sonnet-5-5', theme: 'dark', lang: 'vi' };

test('sao lưu rồi khôi phục giữ nguyên dữ liệu, bỏ buổi đang dở', () => {
  const data = {
    meals: [{ id: 'm', createdAt: NOW, thumb: 'data:image/jpeg;base64,AA', dishes: [{ id: 'd', name: 'Phở', method: 'nấu', grams: 500, kcal: 450, protein: 25, carbs: 60, fat: 12, ingredients: ['bò'] }] }],
    settings,
    training: { ...EMPTY_TRAINING, days: 4, active: { id: 'x', startedAt: NOW, dayId: 'full_a', exercises: [] }, sessions: [{ id: 's', startedAt: NOW, finishedAt: NOW, dayId: 'full_a', exercises: [{ id: 'bench', planned: 3, sets: [{ kg: 40, reps: 8 }] }] }] },
    body: [{ at: NOW, weightKg: 70 }],
  };
  const back = parseBackup(buildBackup(data, NOW), settings);
  assert.equal(back.meals[0].dishes[0].name, 'Phở');
  assert.equal(back.meals[0].thumb, data.meals[0].thumb);
  assert.deepEqual([back.training.days, back.training.active, back.training.sessions.length, back.body[0].weightKg], [4, undefined, 1, 70]);
});

test('file lạ bị từ chối; dữ liệu bậy bị bỏ', () => {
  for (const bad of ['', 'abc', '{}', '{"app":"gymfood","version":2,"meals":[]}']) assert.throws(() => parseBackup(bad, settings), /bad_backup/);
  const back = parseBackup(JSON.stringify({ app: 'gymfood', version: 1, meals: [null, { id: 'm', createdAt: 1, thumb: 'https://x.test/a.png', dishes: [{ id: 'd', name: 'A', kcal: -5 }, 7] }], settings: { kcalTarget: 'x', lang: 'fr', apiKey: 'k' }, training: { days: 9, sessions: 'x' }, body: [{ at: 1, weightKg: 900 }] }), settings);
  assert.equal(back.meals.length, 1);
  assert.deepEqual([back.meals[0].thumb, back.meals[0].dishes.length, back.meals[0].dishes[0].kcal], [undefined, 1, 0]);
  assert.deepEqual([back.settings.kcalTarget, back.settings.lang, 'apiKey' in back.settings], [2200, 'vi', false]);
  assert.deepEqual([back.training.days, back.training.sessions.length, back.body.length], [3, 0, 0]);
});

test('khôi phục: dòng cân nặng chỉ có số ngoài khoảng bị bỏ, dòng còn số hợp lệ được làm sạch', () => {
  const back = parseBackup(JSON.stringify({ app: 'gymfood', version: 1, meals: [], body: [{ at: 1, weightKg: 900 }, { at: 2, weightKg: 900, waistCm: 80 }] }), settings);
  assert.deepEqual(back.body, [{ at: 2, waistCm: 80 }]);
});

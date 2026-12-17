import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_SETTINGS } from '../src/domain/settings/settings.ts';
import { EMPTY_TRAINING } from '../src/domain/training/types.ts';
import { createAppRepository } from '../src/infra/storage/repository.ts';
import { memoryKv } from '../src/testing/fakes.ts';

const meal = (i) => ({ id: String(i), createdAt: i, thumb: 'data:x', dishes: [] });

test('khóa lưu không đổi và đọc trống ra mặc định', async () => {
  const kv = memoryKv();
  const repo = createAppRepository(kv);
  assert.deepEqual([await repo.loadMeals(), await repo.loadSettings(), await repo.loadTraining(), await repo.loadBody()], [[], DEFAULT_SETTINGS, EMPTY_TRAINING, []]);
  await repo.saveMeals([]);
  await repo.saveSettings(DEFAULT_SETTINGS);
  await repo.saveTraining(EMPTY_TRAINING);
  await repo.saveBody([]);
  assert.deepEqual([...kv.data.keys()].sort(), ['gymfood.body.v1', 'gymfood.meals.v1', 'gymfood.settings.v1', 'gymfood.training.v1']);
});

test('cài đặt cũ thiếu trường được điền mặc định', async () => {
  const repo = createAppRepository(memoryKv({ 'gymfood.settings.v1': '{"kcalTarget":1800}' }));
  assert.deepEqual(await repo.loadSettings(), { ...DEFAULT_SETTINGS, kcalTarget: 1800 });
});

test('dữ liệu hỏng được cất sang .broken trước khi trả mặc định', async () => {
  const kv = memoryKv({ 'gymfood.meals.v1': '{hỏng' });
  assert.deepEqual(await createAppRepository(kv).loadMeals(), []);
  assert.equal(kv.data.get('gymfood.meals.v1.broken'), '{hỏng');
});

test('đọc lỗi thì ném ra ngoài', async () => {
  const repo = createAppRepository({ getItem: async () => { throw new Error('disk'); }, setItem: async () => {} });
  await assert.rejects(repo.loadMeals(), /disk/);
});

test('chỉ giữ ảnh của 60 bữa đầu; đầy bộ nhớ thì bỏ hết ảnh rồi thử lại', async () => {
  const meals = Array.from({ length: 62 }, (_, i) => meal(i));
  const kv = memoryKv();
  assert.equal(await createAppRepository(kv).saveMeals(meals), true);
  const saved = JSON.parse(kv.data.get('gymfood.meals.v1'));
  assert.deepEqual([saved.filter((m) => m.thumb).length, saved[59].thumb, saved[60].thumb], [60, 'data:x', undefined]);

  const writes = [];
  const full = { getItem: async () => null, setItem: async (_, v) => { writes.push(v); if (writes.length === 1) throw new Error('full'); } };
  assert.equal(await createAppRepository(full).saveMeals(meals), true);
  assert.equal(JSON.parse(writes[1]).some((m) => m.thumb), false);
  const broken = { getItem: async () => null, setItem: async () => { throw new Error('full'); } };
  assert.equal(await createAppRepository(broken).saveMeals(meals), false);
  assert.equal(await createAppRepository(broken).saveBody([]), false);
});

test('chỉ giữ 500 buổi tập, vẫn giữ buổi đang dở', async () => {
  const kv = memoryKv();
  const active = { id: 'a', startedAt: 1, dayId: 'full_a', exercises: [] };
  await createAppRepository(kv).saveTraining({ ...EMPTY_TRAINING, active, sessions: Array.from({ length: 501 }, (_, i) => ({ id: String(i) })) });
  const saved = JSON.parse(kv.data.get('gymfood.training.v1'));
  assert.deepEqual([saved.sessions.length, saved.active.id], [500, 'a']);
});

test('JSON hợp lệ nhưng sai dạng cũng được cất sang .broken, không làm app sập', async () => {
  const kv = memoryKv({
    'gymfood.body.v1': '{"a":1}',
    'gymfood.meals.v1': '"x"',
    'gymfood.settings.v1': '[1]',
    'gymfood.training.v1': '{"sessions":5}',
  });
  const repo = createAppRepository(kv);
  assert.deepEqual([await repo.loadBody(), await repo.loadMeals(), await repo.loadSettings(), await repo.loadTraining()], [[], [], DEFAULT_SETTINGS, EMPTY_TRAINING]);
  for (const key of ['body', 'meals', 'settings', 'training']) assert.ok(kv.data.get(`gymfood.${key}.v1.broken`), key);
});

test('mảng chứa phần tử lạ bị coi là hỏng: cất bản gốc, trả mảng trống', async () => {
  const kv = memoryKv({ 'gymfood.meals.v1': '[1,null]', 'gymfood.body.v1': '[{"at":1},"x"]' });
  const repo = createAppRepository(kv);
  assert.deepEqual([await repo.loadMeals(), await repo.loadBody()], [[], []]);
  assert.equal(kv.data.get('gymfood.meals.v1.broken'), '[1,null]');
  assert.equal(kv.data.get('gymfood.body.v1.broken'), '[{"at":1},"x"]');
});

test('cất bản hỏng thất bại (đầy bộ nhớ) thì vẫn mở được app', async () => {
  const repo = createAppRepository({ getItem: async () => '{hỏng', setItem: async () => { throw new Error('full'); } });
  assert.deepEqual(await repo.loadMeals(), []);
});

test('cài đặt sai kiểu từng trường được thay bằng mặc định, trường đúng giữ nguyên', async () => {
  const raw = JSON.stringify({ goal: 'x', kcalTarget: '1800', proteinTarget: 150, model: 'gpt', theme: 'light', lang: 5, profile: { sex: 'male', age: 'a', heightCm: 170, weightKg: 70 } });
  const loaded = await createAppRepository(memoryKv({ 'gymfood.settings.v1': raw })).loadSettings();
  assert.deepEqual(loaded, { ...DEFAULT_SETTINGS, proteinTarget: 150, theme: 'light' });
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { buildBackup, parseBackup } from '../src/backup.ts';
import { parseProduct, validCode } from '../src/barcode.ts';
import { pace, record, weeklyChange } from '../src/body.ts';
import { strings } from '../src/i18n.ts';
import { favourites, FOODS, suggest } from '../src/suggest.ts';
import { EMPTY_TRAINING } from '../src/training.ts';

const DAY = 86_400_000;
const NOW = new Date(2026, 11, 13, 12).getTime();
const settings = { goal: 'lean', kcalTarget: 2200, proteinTarget: 130, model: 'claude-sonnet-5-5', theme: 'dark', lang: 'vi' };

test('món gợi ý nào cũng có tên ở cả hai ngôn ngữ và số calo khớp macro', () => {
  for (const f of FOODS) {
    assert.ok(strings.vi.foods[f.id] && strings.en.foods[f.id], f.id);
    const fromMacros = f.protein * 4 + f.carbs * 4 + f.fat * 9;
    assert.ok(Math.abs(fromMacros - f.kcal) / f.kcal < 0.25, `${f.id}: ${f.kcal} và ${fromMacros}`);
  }
});

test('gợi ý không vượt calo còn lại, ưu tiên đủ protein, không trùng món', () => {
  const options = suggest(600, 45);
  assert.equal(options.length, 3);
  for (const o of options) assert.ok(o.kcal <= 650, String(o.kcal));
  assert.ok(options[0].protein >= 35, String(options[0].protein));
  const ids = options.flatMap((o) => o.foods.map((f) => f.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.notDeepEqual(suggest(600, 45, [], 1), options);
  assert.deepEqual(suggest(50, 45), []);
});

test('món hay ăn lấy từ nhật ký', () => {
  const dish = (name) => ({ id: name, name, method: 'khác', grams: 100, kcal: 300, protein: 20, carbs: 20, fat: 10, ingredients: [] });
  const meals = [1, 2].map((i) => ({ id: String(i), createdAt: i, dishes: [dish('Bún bò')] })).concat({ id: '3', createdAt: 3, dishes: [dish('Chè')] });
  assert.deepEqual(favourites(meals).map((f) => f.name), ['Bún bò']);
});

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

test('mã vạch: đổi natri ra mg, không có dữ liệu thì coi như không thấy', () => {
  const product = parseProduct({ status: 1, product: { product_name: 'Sữa chua', brands: 'ABC', nutriments: { 'energy-kcal_100g': 97, proteins_100g: '9', sodium_100g: 0.04 } } });
  assert.equal(product.name, 'Sữa chua, ABC');
  assert.deepEqual([product.per100.kcal, product.per100.protein, product.per100.sodiumMg, product.per100.sugar], [97, 9, 40, -1]);
  assert.equal(parseProduct({ status: 0 }), null);
  assert.equal(parseProduct({ status: 1, product: { product_name: 'Trống' } }), null);
  assert.ok(validCode('8934563138165') && !validCode('123') && !validCode('12345678a'));
});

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
  assert.deepEqual([back.training.days, back.training.sessions.length, back.body[0].weightKg], [3, 0, undefined]);
});

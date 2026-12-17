import assert from 'node:assert/strict';
import test from 'node:test';
import { favourites, FOODS, suggest } from '../src/domain/meals/suggest.ts';
import { strings } from '../src/i18n/index.ts';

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

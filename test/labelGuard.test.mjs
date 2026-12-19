import assert from 'node:assert/strict';
import test from 'node:test';
import { guardLabel } from '../src/domain/label/guard.ts';
import { strings } from '../src/i18n/index.ts';

const NONE = { kcal: -1, protein: -1, carbs: -1, sugar: -1, fat: -1, satFat: -1, sodiumMg: -1 };
const guard = (per100, rating = 'good', liquid) => guardLabel({ rating, liquid, per100: { ...NONE, ...per100 } });
const rated = (...args) => guard(...args).rating;
const COLA = { kcal: 42, protein: 0, carbs: 10.6, sugar: 10.6, fat: 0, satFat: 0, sodiumMg: 4 };
const NUTELLA = { kcal: 539, protein: 6.3, carbs: 57.5, sugar: 56.3, fat: 30.9, satFat: 10.6, sodiumMg: 42.8 };

test('nước ngọt không bao giờ được chấm Tốt', () => {
  assert.equal(rated(COLA, 'good', true), 'limit');
  assert.equal(rated({ ...COLA, sugar: 6 }, 'good', true), 'ok');
  assert.equal(rated(COLA), 'ok', 'không rõ là đồ uống thì hạ một bậc');
  assert.deepEqual(guard(COLA, 'good', true).notes, [{ metric: 'sugar', value: 10.6, limit: 8, kind: 'drinkSugarHigh' }]);
});

test('đồ ăn: một số cao thì Vừa phải, từ hai số cao thì Nên hạn chế', () => {
  assert.equal(rated(NUTELLA, 'good', false), 'limit');
  assert.deepEqual(guard(NUTELLA).notes.map((n) => n.metric), ['sugar', 'fat', 'satFat']);
  assert.equal(rated({ sugar: 25, fat: 1, satFat: 0 }), 'ok');
  // Đúng bằng mốc thì chưa phải cao.
  assert.equal(rated({ sugar: 22.5, fat: 17.5, satFat: 5, sodiumMg: 600 }), 'good');
});

test('sữa chua, sữa tươi, trái cây không bị hạ oan', () => {
  assert.equal(rated({ kcal: 90, protein: 10, carbs: 5, sugar: 4, fat: 3, satFat: 2, sodiumMg: 40 }), 'good');
  assert.equal(rated({ kcal: 62, protein: 3.2, carbs: 4.8, sugar: 4.8, fat: 3.3, satFat: 2.1, sodiumMg: 43 }, 'good', true), 'good');
  assert.equal(rated({ kcal: 52, protein: 0.3, carbs: 14, sugar: 10.4, fat: 0.2, satFat: 0, sodiumMg: 1 }, 'good', false), 'good');
});

test('thiếu đường, fat bão hòa và natri thì không xác nhận Tốt', () => {
  assert.deepEqual(guard({ kcal: 100 }), { rating: 'ok', notes: [], missing: true });
  assert.equal(rated({ kcal: 100 }, 'limit'), 'limit');
  assert.equal(rated({ sugar: 3 }), 'good');
});

test('chỉ hạ, không bao giờ nâng', () => {
  const order = ['limit', 'ok', 'good'];
  for (const per100 of [{}, COLA, NUTELLA, { sugar: 1, fat: 1, satFat: 0, sodiumMg: 1 }]) {
    for (const liquid of [true, false, undefined]) {
      for (const rating of order) {
        const after = guard(per100, rating, liquid);
        assert.ok(order.indexOf(after.rating) <= order.indexOf(rating));
        if (after.rating === rating) assert.deepEqual([after.notes, after.missing], [[], false]);
      }
    }
  }
});

test('phần nhãn không hứa "an toàn" ở đâu cả', () => {
  const texts = (v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v(1, 1, 1, 1))] : Object.values(v ?? {}).flatMap(texts));
  for (const t of [strings.vi, strings.en]) assert.doesNotMatch(texts(t.label).join('\n'), /an toàn|\bsafe/i);
});

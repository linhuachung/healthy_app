import assert from 'node:assert/strict';
import test from 'node:test';
import { parseLabel } from '../src/domain/label/parse.ts';
import { accuracy, buildHints, renameDish, renameSuggestions } from '../src/domain/meals/learning.ts';
import { scaleDish, totals } from '../src/domain/meals/nutrition.ts';
import { parseDishes } from '../src/domain/meals/parse.ts';
import { suggestTargets } from '../src/domain/settings/targets.ts';
import { dayKey } from '../src/domain/shared/dates.ts';

const ai = (name, extra = {}) => ({ id: name, name, aiName: name, method: 'khác', grams: 100, kcal: 200, protein: 10, carbs: 20, fat: 8, ingredients: [], ...extra });
const meal = (dishes, createdAt = 1, thumb = 'data:image/jpeg;base64,AA') => ({ id: String(createdAt), createdAt, thumb, dishes });

test('tổng bỏ qua món đã xóa và món không ăn', () => {
  const sum = totals([ai('a'), ai('b', { removed: 'wrong' }), ai('c', { removed: 'notEaten' })]);
  assert.equal(sum.kcal, 200);
});

test('đổi khẩu phần thì calo đổi theo tỷ lệ', () => {
  const d = scaleDish(ai('a'), 150);
  assert.deepEqual([d.grams, d.kcal, d.protein, d.fat], [150, 300, 15, 12]);
});

test('độ đúng: đổi tên, xóa nhầm, thêm món bỏ sót tính là sai; không ăn vẫn là đúng', () => {
  const added = { ...ai('thêm'), aiName: undefined, missedByApp: true };
  const outside = { ...ai('ngoài ảnh'), aiName: undefined, missedByApp: false };
  const dishes = [ai('đúng'), ai('Cơm', { name: '  cơm ' }), ai('x', { name: 'y' }), ai('z', { removed: 'wrong' }), ai('k', { removed: 'notEaten' }), added, outside];
  assert.deepEqual(accuracy([meal(dishes)]), { correct: 3, total: 6 });
});

test('độ đúng chỉ lấy 100 món mới nhất', () => {
  const old = meal(Array.from({ length: 50 }, (_, i) => ai(`s${i}`, { name: 'sai' })), 1);
  const fresh = meal(Array.from({ length: 100 }, (_, i) => ai(`d${i}`)), 2);
  assert.deepEqual(accuracy([old, fresh]), { correct: 100, total: 100 });
});

test('gợi ý cho lần sau lấy từ chỗ đã sửa', () => {
  const hints = buildHints([meal([ai('Bún bò', { name: 'Bún riêu' }), ai('Chả', { removed: 'wrong' })], 2), meal([ai('Cơm')], 1)]);
  assert.deepEqual(hints.corrections, [{ from: 'Bún bò', to: 'Bún riêu' }]);
  assert.deepEqual(hints.refs.map((r) => r.names), [['Bún riêu']]);
  assert.ok(hints.frequent.includes('Cơm'));
});

test('đọc kết quả: số âm hoặc chữ thành 0, món không tên bị bỏ', () => {
  const [d, ...rest] = parseDishes({ dishes: [{ name: 'Phở', kcal: '450', grams: -3 }, { name: ' ' }] });
  assert.equal(rest.length, 0);
  assert.deepEqual([d.kcal, d.grams, d.aiName, d.method], [450, 0, 'Phở', 'khác']);
  assert.throws(() => parseDishes({}));
});

test('nhãn: số không ghi giữ là -1', () => {
  const r = parseLabel({ readable: true, rating: 'lạ', per100: { kcal: 100, sugar: -1 } });
  assert.deepEqual([r.rating, r.per100.kcal, r.per100.sugar, r.per100.fat], ['ok', 100, -1, -1]);
});

test('mục tiêu calo có ngưỡng an toàn', () => {
  const man = { sex: 'male', age: 28, heightCm: 172, weightKg: 70, activity: 1.55 };
  assert.ok(suggestTargets(man, 'cut').kcal < suggestTargets(man, 'maintain').kcal);
  assert.ok(suggestTargets(man, 'bulk').kcal > suggestTargets(man, 'maintain').kcal);
  const teen = { ...man, age: 16 };
  assert.equal(suggestTargets(teen, 'cut').kcal, suggestTargets(teen, 'maintain').kcal);
  const small = { sex: 'female', age: 50, heightCm: 150, weightKg: 45, activity: 1.2 };
  assert.ok(suggestTargets(small, 'cut').kcal >= 1200);
});

test('ngày theo giờ máy', () => assert.match(dayKey(Date.now()), /^\d{4}-\d{2}-\d{2}$/));

test('đổi tên nhanh: món đã từng ăn thì lấy lại số cũ theo khẩu phần, món lạ thì chờ tính lại', () => {
  const history = [meal([ai('Gà nướng', { grams: 100, kcal: 250, protein: 30, method: 'nướng' })])];
  const current = ai('Sườn nướng', { id: 'x', grams: 200 });
  const known = renameDish(current, 'gà nướng', history);
  assert.deepEqual([known.kcal, known.protein, known.method, known.stale, known.aiName], [500, 60, 'nướng', false, 'Sườn nướng']);
  assert.equal(renameDish(current, 'Vịt quay', history).stale, true);
});

test('gợi ý tên: lần sửa trước đứng đầu, không lặp tên hiện tại', () => {
  const history = [meal([ai('Bún bò', { name: 'Bún riêu' })])];
  const names = renameSuggestions(ai('Bún bò', { alternatives: ['Phở bò', 'bún bò'] }), history);
  assert.deepEqual(names.slice(0, 2), ['Bún riêu', 'Phở bò']);
  assert.ok(!names.includes('bún bò'));
});

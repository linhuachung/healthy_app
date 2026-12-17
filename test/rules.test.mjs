// Quy tắc nghiệp vụ được tách ra khỏi giao diện.
import assert from 'node:assert/strict';
import test from 'node:test';
import { parseMeasureDraft } from '../src/domain/body/body.ts';
import { canAddToDiary, mealFromLabel, missingMacros, portionOf } from '../src/domain/label/portion.ts';
import { buildEditedDish, hasEdits } from '../src/domain/meals/dishEdit.ts';
import { applyEstimate, groupByDay, removeMeal, restoreMeal, totalsBefore, upsertDish } from '../src/domain/meals/meals.ts';
import { manualTargetsPatch, parseTarget, profileFromForm, retargetFromWeight } from '../src/domain/settings/targets.ts';
import { addCardio, completeSession, undoCardio, weekSummary } from '../src/domain/training/log.ts';
import { buildPlan } from '../src/domain/training/plan.ts';
import { addSet, dropSet, extendRest, shouldKeepAwake, startSession, swapExercise, toggleSet, typeIntoSet } from '../src/domain/training/session.ts';
import { EMPTY_TRAINING } from '../src/domain/training/types.ts';

const dish = { id: 'd', name: 'Phở', method: 'nấu', grams: 500, kcal: 450, protein: 25, carbs: 60, fat: 12, ingredients: [] };
const estimate = { kcal: 300, protein: 30, carbs: 10, fat: 5, ingredients: ['gà'] };
const settings = { goal: 'lean', kcalTarget: 2200, proteinTarget: 130, model: 'claude-sonnet-5-5' };
const form = { name: 'Phở', method: 'nấu', weight: 500, typed: {}, inPhoto: true };

test('kết quả tính lại: giữ số tự gõ, bỏ nếu món đã đổi trong lúc chờ', () => {
  const asked = { ...dish, stale: true, manual: { kcal: 999 } };
  const done = applyEstimate({ ...asked, grams: 250 }, asked, estimate);
  assert.deepEqual([done.grams, done.kcal, done.protein, done.stale, done.manual], [250, 500, 15, false, undefined]);
  const renamed = { ...asked, name: 'Bún' };
  assert.equal(applyEstimate(renamed, asked, estimate), renamed);
  assert.equal(applyEstimate({ ...asked, stale: false }, asked, estimate).protein, 25);
});

test('màn sửa món: đổi tên hoặc cách nấu thì tính lại, trừ khi tự gõ đủ 4 số', () => {
  assert.equal(buildEditedDish(dish, dish, form).recalculate, false);
  assert.equal(buildEditedDish(dish, dish, { ...form, name: 'Bún bò' }).recalculate, true);
  assert.equal(buildEditedDish(dish, dish, { ...form, method: 'xào' }).recalculate, true);
  const all = { kcal: '1', protein: '2', carbs: '3', fat: '4' };
  const manual = buildEditedDish(dish, dish, { ...form, name: 'Bún', typed: all });
  assert.deepEqual([manual.recalculate, manual.dish.kcal, manual.dish.manual], [false, 1, undefined]);
  const added = buildEditedDish(undefined, undefined, { ...form, typed: { kcal: '10', protein: ' ' } });
  assert.deepEqual([added.recalculate, added.dish.missedByApp, added.dish.manual], [true, true, { kcal: 10 }]);
  assert.equal(hasEdits(dish, 'nấu', {}), false);
  assert.equal(hasEdits(dish, 'nấu', { kcal: '5' }), true);
});

test('danh sách bữa: thêm/thay món, xóa rồi lấy lại đúng chỗ, tổng các bữa trước', () => {
  const at = (h) => new Date(2026, 11, 14, h).getTime();
  const meals = [{ id: 'b', createdAt: at(12), dishes: [dish] }, { id: 'a', createdAt: at(8), dishes: [dish] }];
  assert.equal(upsertDish(meals, 'a', { ...dish, id: 'e' })[1].dishes.length, 2);
  assert.equal(upsertDish(meals, 'a', { ...dish, name: 'X' })[1].dishes.length, 1);
  assert.deepEqual(restoreMeal(removeMeal(meals, 'b'), meals[0]), meals);
  assert.equal(totalsBefore(meals, meals[0]).kcal, 450);
  assert.equal(totalsBefore(meals, meals[1]).kcal, 0);
  assert.equal(groupByDay(meals).size, 1);
});

test('nhãn: quy theo gram, số không ghi tính là 0', () => {
  const label = { readable: true, product: '', per100: { kcal: 97, protein: -1, carbs: 5, fat: 4 } };
  assert.equal(portionOf(97, 150), 145.5);
  assert.equal(canAddToDiary(label), true);
  assert.equal(canAddToDiary({ ...label, per100: { ...label.per100, kcal: -1 } }), false);
  assert.deepEqual(missingMacros(label), ['protein']);
  const meal = mealFromLabel(label, 150, 't', 'Sản phẩm');
  assert.deepEqual([meal.thumb, meal.dishes[0].name, meal.dishes[0].kcal, meal.dishes[0].protein], ['t', 'Sản phẩm', 146, 0]);
});

test('cân nặng và mục tiêu', () => {
  assert.deepEqual(parseMeasureDraft({ weightKg: '70,5', waistCm: ' ' }), { weightKg: 70.5 });
  assert.equal(parseMeasureDraft({ weightKg: '70', waistCm: '999' }), null);
  assert.equal(retargetFromWeight(settings, 70), null);
  const profile = profileFromForm('male', 1.55, '30', '170', '65');
  assert.equal(retargetFromWeight({ ...settings, profile }, 70).profile.weightKg, 70);
  assert.equal(manualTargetsPatch(settings, profile, '0', '10'), null);
  assert.equal(manualTargetsPatch(settings, { ...profile, age: 0 }, '1800,4', '100').profile, undefined);
});

test('buổi tập: thiếu số thì không tick; kg lan xuống set sau; nghỉ sau khi tick', () => {
  const day = buildPlan('lean', 3, 'gym')[0];
  const active = startSession(day, [], 's', 1000);
  assert.deepEqual(toggleSet(active, 0, 0), { missing: 'kg', problem: 'empty' });
  const typed = typeIntoSet(active.exercises[0], 0, 'kg', '40');
  assert.ok(typed.sets.every((s) => s.kg === '40'));
  const ready = { ...active, exercises: active.exercises.map((e, i) => (i ? e : typed)) };
  const tick = toggleSet(ready, 0, 0);
  const next = tick.apply(ready, 5000);
  assert.equal(next.rest.until, 5000 + ready.exercises[0].rest * 1000);
  assert.equal(extendRest(next).rest.until, next.rest.until + 15000);
  assert.equal(tick.openNext, undefined);
  assert.equal(toggleSet(next, 0, 0).apply(next, 6000).rest, undefined);
  assert.equal(addSet(typed).sets.length, typed.sets.length + 1);
  assert.equal(dropSet(typed).sets.length, typed.sets.length - 1);
  const swapped = swapExercise(active, 0, 'gym', []);
  assert.notEqual(swapped.apply(active.exercises[0]).id, active.exercises[0].id);
  assert.equal(shouldKeepAwake(active, true, 1000), true);
  assert.equal(shouldKeepAwake(active, true, 1000 + 3 * 3_600_000), false);
  assert.equal(shouldKeepAwake(active, false, 1000), false);
});

test('sổ tập: cardio, hoàn thành buổi, tổng tuần', () => {
  const now = new Date(2026, 11, 14, 12).getTime();
  let t = addCardio(EMPTY_TRAINING, 20, now);
  t = completeSession({ ...t, active: {} }, { id: 's', startedAt: now, finishedAt: now, dayId: 'full_a', exercises: [] });
  assert.equal(t.active, undefined);
  assert.deepEqual([weekSummary(t, now).sessions, weekSummary(t, now).minutes], [1, 20]);
  assert.equal(undoCardio(t).cardio.length, 0);
});

test('hồ sơ có giới hạn trên: 700 kg hay 300 tuổi không tính mục tiêu', async () => {
  const { isProfileComplete } = await import('../src/domain/settings/targets.ts');
  const ok = { sex: 'male', age: 30, heightCm: 175, weightKg: 70, activity: 1.55 };
  assert.equal(isProfileComplete(ok), true);
  for (const bad of [{ weightKg: 700 }, { age: 300 }, { heightCm: 900 }, { weightKg: 20 }]) assert.equal(isProfileComplete({ ...ok, ...bad }), false);
});

test('kg điền sẵn đi qua bộ định dạng: dấu phẩy kiểu Việt', () => {
  const day = { id: 'd', items: [{ id: 'bench_press', sets: 2, min: 8, max: 12, rest: 90, base: 'bench_press' }] };
  const sessions = [{ id: 's', startedAt: 1, finishedAt: 2, dayId: 'd', exercises: [{ id: 'bench_press', planned: 2, sets: [{ kg: 42.5, reps: 8 }, { kg: 42.5, reps: 8 }] }] }];
  const fmt = (n) => String(n).replace('.', ',');
  assert.equal(startSession(day, sessions, 's', 1, fmt).exercises[0].sets[0].kg, '42,5');
});

test('số gram: "1.500" là một nghìn rưỡi, "1,5" là một rưỡi, quá giới hạn thì báo lỗi', async () => {
  const { parseGrams, MAX_GRAMS } = await import('../src/domain/shared/numbers.ts');
  assert.deepEqual(parseGrams('1.500'), { grams: 1500 });
  assert.equal(parseGrams('1,500').grams, 1500);
  assert.equal(parseGrams('1.234,5').grams, 1235);
  assert.equal(parseGrams('1,5').grams, 2);
  assert.equal(parseGrams('0.500').grams, 1);
  assert.equal(parseGrams(' 150 ').grams, 150);
  assert.deepEqual(parseGrams(''), { grams: 0, error: 'empty' });
  assert.equal(parseGrams('abc').error, 'invalid');
  assert.equal(parseGrams('-5').error, 'invalid');
  assert.equal(parseGrams(String(MAX_GRAMS)).grams, MAX_GRAMS);
  assert.equal(parseGrams(String(MAX_GRAMS + 1)).error, 'tooBig');
  assert.equal(parseGrams('1.500.000').error, 'tooBig');
});

test('14 ngày lịch: bỏ ngày cũ hơn dù ít bữa, không tính hôm nay', async () => {
  const { earlierDays } = await import('../src/domain/meals/meals.ts');
  const now = new Date(2026, 11, 15, 10).getTime();
  const at = (d) => new Date(2026, 11, d, 12).getTime();
  const meal = (id, createdAt) => ({ id, createdAt, dishes: [] });
  const meals = [meal('today', at(15)), meal('d14', at(1)), meal('d1', at(14)), meal('old', new Date(2026, 10, 30, 12).getTime()), meal('old2', new Date(2026, 10, 1, 12).getTime())];
  const days = earlierDays(meals, now).map(([, ms]) => ms[0].id);
  assert.deepEqual(days, ['d14', 'd1']);
  assert.deepEqual(earlierDays([meal('x', new Date(2026, 11, 1, 12).getTime())], now).length, 1);
  assert.equal(earlierDays([meal('x', new Date(2026, 10, 30, 12).getTime())], now).length, 0);
});

test('đổi tên khi đang chờ tính lại: số đã gõ không bị ghi đè', async () => {
  const { renameDish } = await import('../src/domain/meals/learning.ts');
  const typed = { ...dish, stale: true, manual: { kcal: 999 } };
  // Mở sửa lại món đang chờ, không gõ thêm gì: số cũ vẫn được giữ làm số tự gõ.
  const again = buildEditedDish(typed, typed, { ...form, name: 'Bún', typed: {} });
  assert.deepEqual([again.recalculate, again.dish.manual], [true, { kcal: 999 }]);
  // Gõ số mới thì số mới thắng.
  assert.equal(buildEditedDish(typed, typed, { ...form, name: 'Bún', typed: { kcal: '5' } }).dish.manual.kcal, 5);
  // Đổi tên nhanh bằng chip: không có món cũ cùng tên.
  const r = renameDish(typed, 'Bún', []);
  assert.deepEqual([r.kcal, r.manual, r.stale], [999, { kcal: 999 }, true]);
  // Có món cũ cùng tên: số gõ vẫn thắng số cũ.
  const past = { ...dish, id: 'p', name: 'Bún', kcal: 100 };
  const r2 = renameDish(typed, 'Bún', [{ id: 'm', createdAt: 1, dishes: [past] }]);
  assert.equal(r2.kcal, 999);
  // Món không chờ gì thì đổi tên như thường.
  assert.equal(renameDish(dish, 'Bún', []).manual, undefined);
});

test('số tự gõ trong màn sửa món: 0 hợp lệ, "1.500" kcal là 1500, số quá lớn thì bỏ qua', () => {
  const r = buildEditedDish(dish, dish, { ...form, name: 'Bún', typed: { kcal: '1.500', fat: '0', protein: '99999', carbs: 'abc' } });
  assert.deepEqual(r.dish.manual, { kcal: 1500, fat: 0 });
});

test('mục tiêu tự nhập: "1.800" là 1800, số rác hoặc quá lớn thì không lưu', () => {
  assert.equal(parseTarget('1.800', 'kcal').value, 1800);
  assert.equal(parseTarget('2,200', 'kcal').value, 2200);
  assert.deepEqual(['', '0', '-5', 'abc', '99999999'].map((v) => parseTarget(v, 'kcal').error), ['empty', 'invalid', 'invalid', 'invalid', 'tooBig']);
  const current = { goal: 'lean', kcalTarget: 2200, proteinTarget: 130, model: 'claude-sonnet-5-5' };
  const empty = profileFromForm('male', 1.55, '', '', '');
  assert.equal(manualTargetsPatch(current, empty, '1.800', '1.000').kcalTarget, 1800);
  assert.equal(manualTargetsPatch(current, empty, '2000', '99999'), null);
});

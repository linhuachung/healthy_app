// Kiểm tra ô số người dùng gõ: báo lỗi rõ thay vì bỏ qua im lặng (E1, E2, E6, E8, cân nặng).
import assert from 'node:assert/strict';
import test from 'node:test';
import { badMeasures } from '../src/domain/body/body.ts';
import { kcalFromMacros, previewText, typedProblems } from '../src/domain/meals/dishEdit.ts';
import { parseGrams } from '../src/domain/shared/numbers.ts';
import { checkSet, finishSession, sanitizeActive, toggleSet, typeIntoSet } from '../src/domain/training/session.ts';
import { createAppRepository } from '../src/infra/storage/repository.ts';
import { memoryKv } from '../src/testing/fakes.ts';
import { setProblemText } from '../src/features/training/format.ts';
import { strings } from '../src/i18n/index.ts';

const AUTO = { kcal: 260, protein: 5, carbs: 57, fat: 0.6 };

test('E1: calo/macro không hợp lệ bị báo, ô trống để app tự tính', () => {
  assert.deepEqual(typedProblems({ kcal: '-5' }), { kcal: 'invalid' });
  assert.deepEqual(typedProblems({ kcal: 'abc' }), { kcal: 'invalid' });
  assert.deepEqual(typedProblems({ kcal: '99999' }), { kcal: 'tooBig' });
  assert.deepEqual(typedProblems({ kcal: '9999999999999999999999' }), { kcal: 'tooBig' });
  assert.deepEqual(typedProblems({ protein: '99999', carbs: '1e3', fat: '1.5.5' }), { protein: 'tooBig', carbs: 'invalid', fat: 'invalid' });
  assert.deepEqual(typedProblems({ kcal: '', protein: '  ' }, AUTO), {});
  assert.deepEqual(typedProblems({ kcal: '1500', protein: '20000'.slice(0, 4), fat: '0,6' }, AUTO), {});
  assert.deepEqual(typedProblems({}), {});
});

test('E1: calo 0 bị từ chối khi món còn macro, cho phép khi không có macro', () => {
  assert.deepEqual(typedProblems({ kcal: '0' }, AUTO), { kcal: 'zeroKcal' });
  assert.deepEqual(typedProblems({ kcal: '0', protein: '0', carbs: '0', fat: '0' }, AUTO), {});
  assert.deepEqual(typedProblems({ kcal: '0', carbs: '10' }), { kcal: 'zeroKcal' });
  assert.deepEqual(typedProblems({ kcal: '0' }), {});
});

test('E2: gram 0 là lỗi không đọc được, ô trống vẫn là empty', () => {
  assert.equal(parseGrams('0').error, 'invalid');
  assert.equal(parseGrams('0,3').error, 'invalid');
  assert.equal(parseGrams('0.5').grams, 1);
  assert.equal(parseGrams('').error, 'empty');
});

test('E6: kiểm tra ô kg/rep theo loại bài', () => {
  assert.equal(checkSet('bench', 'kg', '99999'), 'tooBig');
  assert.equal(checkSet('bench', 'kg', '1000'), null);
  assert.equal(checkSet('bench', 'kg', '-5'), 'invalid');
  assert.equal(checkSet('bench', 'kg', 'abc'), 'invalid');
  assert.equal(checkSet('bench', 'kg', '0'), 'invalid');
  assert.equal(checkSet('bench', 'kg', ''), 'empty');
  assert.equal(checkSet('bench', 'kg', '42,5'), null);
  assert.equal(checkSet('bench', 'reps', '0'), 'invalid');
  assert.equal(checkSet('bench', 'reps', '1001'), 'tooBig');
  assert.equal(checkSet('bench', 'reps', ''), 'empty');
});

const active = (kg, reps, done = false, id = 'bench') => ({ id: 'a', startedAt: 1, dayId: 'full_a', exercises: [{ id, base: id, planned: 1, min: 8, max: 12, rest: 60, sets: [{ kg, reps, done }] }] });

test('E6: tick báo đúng lý do, không tick set có số sai', () => {
  assert.deepEqual(toggleSet(active('99999', '8'), 0, 0), { missing: 'kg', problem: 'tooBig' });
  assert.deepEqual(toggleSet(active('-5', '8'), 0, 0), { missing: 'kg', problem: 'invalid' });
  assert.deepEqual(toggleSet(active('', '8'), 0, 0), { missing: 'kg', problem: 'empty' });
  assert.deepEqual(toggleSet(active('40', 'abc'), 0, 0), { missing: 'reps', problem: 'invalid' });
  assert.ok('apply' in toggleSet(active('40', '8'), 0, 0));
});

test('E6: câu báo nêu đúng ô, đúng giới hạn (vi và en)', () => {
  for (const lang of ['vi', 'en']) {
    const t = strings[lang];
    assert.match(setProblemText(t, 'bench', 'kg', 'tooBig'), /1[.,]000 kg/);
    assert.notEqual(setProblemText(t, 'bench', 'kg', 'invalid'), t.train.needKg);
    assert.equal(setProblemText(t, 'bench', 'reps', 'empty'), t.train.needReps);
  }
});

test('E6: sửa set đã tick thành số sai thì bỏ tick', () => {
  const e = active('40', '8', true).exercises[0];
  assert.equal(typeIntoSet(e, 0, 'kg', '99999').sets[0].done, false);
  assert.equal(typeIntoSet(e, 0, 'kg', '45').sets[0].done, true);
  // Set bỏ tick thì không vào lịch sử, nên không còn 1000 kg ngầm.
  assert.equal(finishSession({ ...active('40', '8'), exercises: [typeIntoSet(e, 0, 'kg', '99999')] }, 2), null);
});

test('E6: bản nháp xóa ô rác và bỏ tick, giữ ô hợp lệ', () => {
  const clean = sanitizeActive(active('-5', '8', true));
  assert.deepEqual(clean.exercises[0].sets[0], { kg: '', reps: '8', done: false });
  assert.deepEqual(sanitizeActive(active('abc', '99999')).exercises[0].sets[0], { kg: '', reps: '', done: false });
  const ok = active('42,5', '10', true);
  assert.deepEqual(sanitizeActive(ok), ok);
});

test('E6: kho lưu không giữ ô rác của buổi đang tập, kể cả khi đọc lại', async () => {
  const kv = memoryKv();
  const repo = createAppRepository(kv);
  await repo.saveTraining({ days: 3, place: 'gym', swaps: {}, sessions: [], cardio: [], active: active('-5', 'abc', true) });
  assert.deepEqual((await repo.loadTraining()).active.exercises[0].sets[0], { kg: '', reps: '', done: false });
  const raw = memoryKv({ 'gymfood.training.v1': JSON.stringify({ active: active('99999', '8') }) });
  assert.equal((await createAppRepository(raw).loadTraining()).active.exercises[0].sets[0].kg, '');
});

test('cân nặng sai: chỉ ra ô và khoảng hợp lệ', () => {
  assert.deepEqual(badMeasures({ weightKg: '700' }), [{ key: 'weightKg', min: 25, max: 350 }]);
  assert.deepEqual(badMeasures({ weightKg: '72,5', waistCm: '' }), []);
  assert.deepEqual(badMeasures({ weightKg: '-70', waistCm: 'abc', armCm: '30' }).map((b) => b.key), ['weightKg', 'waistCm']);
  assert.deepEqual(badMeasures({ weightKg: '80abc' }).map((b) => b.key), ['weightKg']);
  for (const lang of ['vi', 'en']) {
    const msg = strings[lang].body.wrong('X', '25', '350');
    assert.ok(msg.includes('25') && msg.includes('350'));
  }
});

test('E1: dòng tóm tắt ở Sửa món không lặp lại số đang báo lỗi', () => {
  assert.equal(previewText('-5', '57', 'invalid'), '57');
  assert.equal(previewText('60', '57', undefined), '60');
  assert.equal(previewText(undefined, '57', undefined), '57');
});

test('nút "Tính calo từ macro": 4 kcal mỗi gram protein và carb, 9 kcal mỗi gram fat', () => {
  assert.equal(kcalFromMacros({}, AUTO), 253);
  assert.equal(kcalFromMacros({ protein: '30', carbs: '10', fat: '' }, undefined), 160);
  assert.equal(kcalFromMacros({ fat: '10', kcal: 'abc' }, AUTO), 338, 'ô calo đang sai vẫn bấm được để thay');
  assert.equal(kcalFromMacros({ protein: '-5' }, AUTO), null);
  assert.equal(kcalFromMacros({}, undefined), null);
});

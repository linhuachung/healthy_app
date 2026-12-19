import assert from 'node:assert/strict';
import test from 'node:test';
import { GOAL_KCAL, isProfileComplete, profileFromForm, profileMissing, suggestTargets } from '../src/domain/settings/targets.ts';

test('nói đúng ô nào còn thiếu, theo thứ tự trên màn hình', () => {
  assert.deepEqual(profileMissing(profileFromForm(undefined, 0, '', '', '')), ['sex', 'age', 'height', 'weight', 'activity']);
  assert.deepEqual(profileMissing(profileFromForm('female', 1.375, '34', '', '620')), ['height', 'weight']);
  assert.deepEqual(profileMissing(profileFromForm('female', 1.375, '34', '158', '62,5')), []);
  assert.deepEqual(profileMissing(profileFromForm('male', 1.55, '30abc', '1.75', '70kg')), ['age', 'height', 'weight']);
  assert.equal(isProfileComplete(profileFromForm('female', 0, '34', '158', '62')), false);
});

test('công thức không đổi, và chữ giải thích dùng đúng số của công thức', () => {
  const lan = { sex: 'female', age: 34, heightCm: 158, weightKg: 62, activity: 1.375 };
  assert.deepEqual([suggestTargets(lan, 'cut').kcal, suggestTargets(lan, 'cut').protein], [1400, 124]);
  const man = { sex: 'male', age: 30, heightCm: 170, weightKg: 70, activity: 1.55 };
  const keep = suggestTargets(man, 'maintain').kcal;
  assert.deepEqual([suggestTargets(man, 'cut').maintain, suggestTargets(man, 'cut').perKg], [keep, 2]);
  assert.deepEqual(['cut', 'lean', 'bulk'].map((g) => suggestTargets(man, g).kcal - keep), [-GOAL_KCAL.cut, -GOAL_KCAL.lean, GOAL_KCAL.bulk]);
});

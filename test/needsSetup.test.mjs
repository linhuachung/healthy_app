import assert from 'node:assert/strict';
import test from 'node:test';
import { needsGoalSetup } from '../src/domain/settings/needsSetup.ts';
import { DEFAULT_SETTINGS } from '../src/domain/settings/settings.ts';

test('nhắc đặt mục tiêu khi chưa có hồ sơ và số còn mặc định', () => {
  const profile = { sex: 'female', age: 28, heightCm: 158, weightKg: 52, activity: 1.375 };
  const ask = (patch) => needsGoalSetup({ ...DEFAULT_SETTINGS, ...patch });
  assert.deepEqual([ask({}), ask({ goal: 'cut' })], [true, true]);
  assert.deepEqual([ask({ profile }), ask({ kcalTarget: 1800 }), ask({ proteinTarget: 100 })], [false, false, false]);
});

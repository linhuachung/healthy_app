import assert from 'node:assert/strict';
import test from 'node:test';
import { syncHealth } from '../src/features/body/syncHealth.ts';
import { canRead, canReadAnything } from '../src/infra/health/grants.ts';
import { fakeHealth } from '../src/testing/fakes.ts';

const steps = [{ at: 1, steps: 100 }];
const weights = [{ at: 1, weightKg: 70 }];

test('đồng bộ đủ: có cả bước chân và cân nặng', async () => {
  assert.deepEqual(await syncHealth(fakeHealth({ steps, weights })), { error: '', steps, weights });
});

test('connect lỗi: từ chối giữ nguyên mã, lỗi lạ thành health_unavailable', async () => {
  assert.equal((await syncHealth(fakeHealth({ connect: 'health_denied' }))).error, 'health_denied');
  assert.equal((await syncHealth(fakeHealth({ connect: 'health_unavailable' }))).error, 'health_unavailable');
  assert.equal((await syncHealth(fakeHealth({ connect: 'SecurityException: boom' }))).error, 'health_unavailable');
});

test('chỉ một phần đọc được thì hiện phần đó, không báo lỗi', async () => {
  const onlySteps = await syncHealth(fakeHealth({ steps, weightsError: 'health_denied' }));
  assert.deepEqual([onlySteps.error, onlySteps.steps, onlySteps.weights], ['', steps, undefined]);
  const onlyWeights = await syncHealth(fakeHealth({ weights, stepsError: 'health_denied' }));
  assert.deepEqual([onlyWeights.error, onlyWeights.steps, onlyWeights.weights], ['', undefined, weights]);
});

test('cả hai đọc đều bị từ chối thì báo health_denied, không hiện bước chân 0', async () => {
  const result = await syncHealth(fakeHealth({ stepsError: 'health_denied', weightsError: 'health_denied' }));
  assert.deepEqual(result, { error: 'health_denied' });
});

test('quyền đã cấp: chỉ quyền ghi hoặc rỗng thì không đọc được gì', () => {
  const write = [{ accessType: 'write', recordType: 'Weight' }, { accessType: 'write', recordType: 'ExerciseSession' }];
  assert.equal(canReadAnything([]), false);
  assert.equal(canReadAnything(write), false);
  assert.equal(canRead([...write, { accessType: 'read', recordType: 'Steps' }], 'Weight'), false);
  assert.equal(canReadAnything([...write, { accessType: 'read', recordType: 'Steps' }]), true);
});

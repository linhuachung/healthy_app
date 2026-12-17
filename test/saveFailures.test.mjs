import assert from 'node:assert/strict';
import test from 'node:test';
import { anySaveFailed, NO_FAILURES, withSaveResult } from '../src/domain/shared/saveFailures.ts';

test('mỗi loại dữ liệu có cờ riêng: loại khác lưu được không xóa cảnh báo', () => {
  let f = withSaveResult(NO_FAILURES, 'meals', false);
  assert.equal(anySaveFailed(f), true);
  f = withSaveResult(f, 'training', true);
  assert.equal(anySaveFailed(f), true);
  f = withSaveResult(f, 'meals', true);
  assert.equal(anySaveFailed(f), false);
});

test('hai loại cùng lỗi: phải lưu lại được cả hai mới tắt cảnh báo', () => {
  let f = withSaveResult(withSaveResult(NO_FAILURES, 'body', false), 'settings', false);
  f = withSaveResult(f, 'body', true);
  assert.equal(anySaveFailed(f), true);
  assert.equal(anySaveFailed(withSaveResult(f, 'settings', true)), false);
});

test('kết quả không đổi thì giữ nguyên đối tượng (khỏi vẽ lại)', () => {
  assert.equal(withSaveResult(NO_FAILURES, 'meals', true), NO_FAILURES);
});

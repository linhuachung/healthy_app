// File sao lưu tạo bởi bản trước khi tách module phải đọc lại và ghi ra y hệt.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildBackup, parseBackup } from '../src/domain/backup/backup.ts';

const golden = readFileSync(new URL('./fixtures/backup.golden.json', import.meta.url), 'utf8').trim();
const defaults = { goal: 'lean', kcalTarget: 2200, proteinTarget: 130, model: 'claude-sonnet-5-5', theme: 'dark', lang: 'vi' };

test('định dạng sao lưu không đổi', () => {
  const data = parseBackup(golden, defaults);
  assert.equal(buildBackup(data, JSON.parse(golden).exportedAt), golden);
});

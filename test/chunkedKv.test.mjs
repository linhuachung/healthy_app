import assert from 'node:assert/strict';
import test from 'node:test';
import { chunkedKv } from '../src/infra/storage/chunkedKv.ts';

function raw() {
  const data = new Map();
  return { data, fail: null, getItem: async (k) => data.get(k) ?? null, async setItem(k, v) { if (this.fail?.(k)) throw new Error('full'); data.set(k, v); }, removeItem: async (k) => void data.delete(k) };
}

test('giá trị nhỏ lưu nguyên; giá trị lớn cắt mảnh, đọc lại đủ, không để mảnh thừa', async () => {
  const store = raw();
  const kv = chunkedKv(store, 4);
  await kv.setItem('k', 'abc');
  assert.equal(store.data.get('k'), 'abc');
  await kv.setItem('k', 'abcdefghij');
  assert.equal(await kv.getItem('k'), 'abcdefghij');
  assert.ok([...store.data.values()].every((v) => !v.startsWith('abcde')));
  await kv.setItem('k', '1234567');
  assert.equal(await kv.getItem('k'), '1234567');
  assert.equal(store.data.size, 3);
  await kv.setItem('k', 'x');
  assert.deepEqual([...store.data], [['k', 'x']]);
});

test('ghi mảnh lỗi giữa chừng thì bản cũ còn nguyên', async () => {
  const store = raw();
  const kv = chunkedKv(store, 4);
  await kv.setItem('k', 'abcdefgh');
  store.fail = (k) => k.endsWith('.1');
  await assert.rejects(kv.setItem('k', '123456789'), /full/);
  assert.equal(await kv.getItem('k'), 'abcdefgh');
  assert.equal(store.data.size, 3);
});

test('hai lần lưu gọi liền nhau không lẫn mảnh; thiếu mảnh thì báo lỗi đọc', async () => {
  const store = raw();
  const kv = chunkedKv(store, 4);
  await Promise.all([kv.setItem('k', 'aaaaaaaaaa'), kv.setItem('k', 'bbbbbbbbbbbb')]);
  assert.equal(await kv.getItem('k'), 'bbbbbbbbbbbb');
  store.data.delete([...store.data.keys()].find((k) => k.includes('#')));
  await assert.rejects(kv.getItem('k'), /storage_chunk_missing/);
});

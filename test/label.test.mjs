import assert from 'node:assert/strict';
import test from 'node:test';
import { parseProduct, validCode } from '../src/domain/label/product.ts';

test('mã vạch: đổi natri ra mg, không có dữ liệu thì coi như không thấy', () => {
  const product = parseProduct({ status: 1, product: { product_name: 'Sữa chua', brands: 'ABC', nutriments: { 'energy-kcal_100g': 97, proteins_100g: '9', sodium_100g: 0.04 } } });
  assert.equal(product.name, 'Sữa chua, ABC');
  assert.deepEqual([product.per100.kcal, product.per100.protein, product.per100.sodiumMg, product.per100.sugar], [97, 9, 40, -1]);
  assert.equal(parseProduct({ status: 0 }), null);
  assert.equal(parseProduct({ status: 1, product: { product_name: 'Trống' } }), null);
  assert.ok(validCode('8934563138165') && !validCode('123') && !validCode('12345678a'));
});

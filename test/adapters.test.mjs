// Keychain, thông tin kết nối, ghép việc gọi Claude, Open Food Facts, i18n.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ERROR_CODES } from '../src/domain/shared/errors.ts';
import { errorText, strings } from '../src/i18n/index.ts';
import { createNutritionAi } from '../src/infra/ai/nutritionAi.ts';
import { createOpenFoodFacts } from '../src/infra/barcode/openFoodFacts.ts';
import { createCredentials } from '../src/infra/secrets/credentials.ts';
import { createKeychainStore } from '../src/infra/secrets/keychainStore.ts';
import { fakeTransport, memorySecrets } from '../src/testing/fakes.ts';

test('Keychain: tên service, chỉ mở khi máy đã mở khóa, giá trị rỗng thì xóa', async () => {
  const calls = [];
  const store = createKeychainStore({
    ACCESSIBLE: { WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'only' },
    getGenericPassword: async (o) => (o.service === 'gymfood.api_key' ? { password: 'k' } : false),
    setGenericPassword: async (...a) => calls.push(['set', ...a]),
    resetGenericPassword: async (o) => calls.push(['reset', o]),
  });
  assert.deepEqual([await store.get('api_key'), await store.get('access_code')], ['k', '']);
  await store.set('api_key', 'v');
  await store.set('api_key', '');
  assert.deepEqual(calls, [
    ['set', 'api_key', 'v', { service: 'gymfood.api_key', accessible: 'only' }],
    ['reset', { service: 'gymfood.api_key' }],
  ]);
});

test('đã kết nối khi có máy chủ kèm mã, hoặc có API key', async () => {
  const c = createCredentials(memorySecrets(), '');
  assert.equal(await c.isConnected(), false);
  await c.setApiKey('k');
  assert.equal(await c.isConnected(), true);
  await c.setServerUrl('https://p.test///');
  assert.deepEqual([await c.getServerUrl(), await c.isConnected()], ['https://p.test', false]);
  await c.setAccessCode('code');
  assert.equal(await c.isConnected(), true);
});

test('địa chỉ gắn sẵn lúc build được ưu tiên', async () => {
  const c = createCredentials(memorySecrets({ server_url: 'https://user.test' }), 'https://built.test');
  assert.deepEqual([await c.getServerUrl(), c.builtInServer], ['https://built.test', 'https://built.test']);
});

const settings = { goal: 'lean', kcalTarget: 2200, proteinTarget: 130, model: 'claude-opus-5-5', lang: 'vi' };
const photo = (n) => ({ base64: `B${n}`, thumb: `data:image/jpeg;base64,T${n}` });
const fixed = (name, i) => ({ id: `m${i}`, createdAt: i, thumb: `data:image/jpeg;base64,R${i}`, dishes: [{ id: `d${i}`, name, aiName: 'khác tên', method: 'nấu', grams: 100, kcal: 1, protein: 1, carbs: 1, fat: 1, ingredients: [] }] });

test('ảnh món: kèm tối đa 3 ảnh tham chiếu, ảnh mới đứng cuối, đúng model', async () => {
  const meals = [1, 2, 3, 4, 5].map((i) => fixed(`Món ${i}`, i));
  const transport = fakeTransport([{ dishes: [] }]);
  await createNutritionAi(transport).analyzeMeal(photo(0), meals, settings);
  const { images, model } = transport.asked[0];
  assert.equal(model, 'claude-opus-5-5');
  assert.equal(images.length, 4);
  assert.equal(images.at(-1), 'B0');
  assert.ok(images.slice(0, 3).every((x) => x.startsWith('R')));

  const small = fakeTransport([{ dishes: [] }], 1);
  await createNutritionAi(small).analyzeMeal(photo(0), meals, settings);
  assert.deepEqual(small.asked[0].images, ['B0']);
});

test('ảnh nhãn: cắt theo giới hạn và báo số ảnh bị bỏ', async () => {
  const transport = fakeTransport([{ readable: true }], 2);
  const { skipped } = await createNutritionAi(transport).analyzeLabel([photo(1), photo(2), photo(3)], settings);
  assert.equal(skipped, 1);
  assert.deepEqual(transport.asked[0].images, ['B1', 'B2']);
});

test('mã vạch: số trên 100 g lấy từ dữ liệu tra được, không lấy của Claude', async () => {
  const per100 = { kcal: 97, protein: 9, carbs: 5, fat: 4, sugar: -1, satFat: -1, sodiumMg: 40 };
  const transport = fakeTransport([{ readable: false, product: 'Tên Claude đặt', per100: { kcal: 1 }, rating: 'ok' }]);
  const label = await createNutritionAi(transport).analyzeProduct({ name: 'Sữa chua', per100, ingredients: '', allergens: [] }, settings);
  assert.deepEqual([label.readable, label.product, label.per100, label.rating], [true, 'Sữa chua', per100, 'ok']);
  assert.deepEqual(transport.asked[0].images, []);
  const unnamed = fakeTransport([{ readable: true, product: 'Claude' }]);
  assert.equal((await createNutritionAi(unnamed).analyzeProduct({ name: '', per100, ingredients: '', allergens: [] }, settings)).product, 'Claude');
});

const reply = (status, body) => async () => ({ status, json: async () => body });

test('Open Food Facts: mã đã lọc chữ số, chỉ xin trường cần, tên app chung', async () => {
  const sent = [];
  const products = createOpenFoodFacts({
    fetch: async (url, init) => {
      sent.push({ url, ...init });
      return { status: 200, json: async () => ({ status: 1, product: { product_name: 'A', nutriments: { 'energy-kcal_100g': 10 } } }) };
    },
  });
  assert.equal((await products.lookup('893-4563 138165')).name, 'A');
  assert.equal(sent[0].url, 'https://world.openfoodfacts.org/api/v2/product/8934563138165.json?fields=product_name,brands,ingredients_text,allergens_tags,nutriments');
  assert.equal(sent[0].headers['User-Agent'], 'GymFood/1.0 (personal use)');
});

test('Open Food Facts: không thấy, tra quá nhiều, mất mạng', async () => {
  await assert.rejects(createOpenFoodFacts({ fetch: reply(404, {}) }).lookup('12345678'), /barcode_missing/);
  await assert.rejects(createOpenFoodFacts({ fetch: reply(200, { status: 0 }) }).lookup('12345678'), /barcode_missing/);
  await assert.rejects(createOpenFoodFacts({ fetch: reply(429, {}) }).lookup('12345678'), /barcode_busy/);
  await assert.rejects(createOpenFoodFacts({ fetch: async () => { throw new TypeError(); } }).lookup('12345678'), /network/);
});

test('mọi mã lỗi có chữ ở cả hai ngôn ngữ và không có khóa thừa; mã lạ giữ nguyên', () => {
  for (const lang of ['vi', 'en']) assert.deepEqual(Object.keys(strings[lang].errors).sort(), [...ERROR_CODES].sort(), lang);
  assert.equal(errorText(strings.vi, 'HTTP 500 (Claude API)'), 'HTTP 500 (Claude API)');
});

test('Keychain: đọc lỗi (Keystore mất khóa) thì coi như chưa có', async () => {
  const store = createKeychainStore({ ACCESSIBLE: {}, getGenericPassword: async () => { throw new Error('keystore'); }, setGenericPassword: async () => {}, resetGenericPassword: async () => {} });
  assert.equal(await store.get('api_key'), '');
});

test('giờ trong ngày theo ngôn ngữ: vi 24 giờ, en 12 giờ AM/PM', () => {
  const at = (h, m) => new Date(2026, 11, 15, h, m).getTime();
  assert.deepEqual([0, 7, 13].map((h) => strings.vi.clock(at(h, 5))), ['00:05', '07:05', '13:05']);
  assert.deepEqual([0, 7, 12, 13].map((h) => strings.en.clock(at(h, 5))), ['12:05 AM', '7:05 AM', '12:05 PM', '1:05 PM']);
});

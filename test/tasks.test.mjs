// Việc app gửi đi phải qua được bộ đọc của máy chủ mà không mất gì, và câu dặn dựng ra giống hệt prompts.ts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createNutritionAi } from '../src/infra/ai/nutritionAi.ts';
import { barcodePrompt, dishesPrompt, estimatePrompt, labelPrompt } from '../src/infra/ai/prompts.ts';
import { DISHES_SCHEMA, ESTIMATE_SCHEMA, LABEL_SCHEMA } from '../src/infra/ai/schemas.ts';
import { buildTask, readTask } from '../src/infra/ai/tasks.ts';
import { fakeTransport } from '../src/testing/fakes.ts';

const settings = { goal: 'lean', model: 'claude-sonnet-5-5', lang: 'en' };
const photo = { base64: 'B', thumb: 'data:image/jpeg;base64,T' };
const product = { name: 'Sữa chua', ingredients: 'sữa, men', allergens: ['milk'], per100: { kcal: 97, protein: 9, carbs: 5, sugar: -1, fat: 4, satFat: -1, sodiumMg: 40 } };

test('cả bốn việc đi qua máy chủ nguyên vẹn', async () => {
  const fixed = { id: 'm', createdAt: 1, thumb: 'data:image/jpeg;base64,R', dishes: [{ id: 'd', name: 'Hủ tiếu', aiName: 'Phở bò', method: 'nấu', grams: 100, kcal: 1, protein: 1, carbs: 1, fat: 1, ingredients: [] }] };
  const transport = fakeTransport([{ dishes: [] }, { kcal: 1, protein: 1, carbs: 1, fat: 1, ingredients: [] }, { readable: true }, { readable: true }]);
  const ai = createNutritionAi(transport);
  await ai.analyzeMeal(photo, [fixed], settings);
  await ai.estimateDish('Cơm trắng', 'nấu', 150, settings);
  await ai.analyzeLabel([photo], settings);
  await ai.analyzeProduct(product, settings);

  const built = transport.asked.map(({ task, images }) => {
    const read = readTask(JSON.parse(JSON.stringify(task)), images.length);
    assert.deepEqual(read, task);
    return buildTask(read);
  });
  const hints = { corrections: [{ from: 'Phở bò', to: 'Hủ tiếu' }], frequent: ['Hủ tiếu'], refs: [{ thumb: '', names: ['Hủ tiếu'] }] };
  assert.deepEqual(built, [
    { prompt: dishesPrompt(hints, 1, 'en'), schema: DISHES_SCHEMA },
    { prompt: estimatePrompt('Cơm trắng', 'nấu', 150, 'en'), schema: ESTIMATE_SCHEMA },
    { prompt: labelPrompt('lean', 'en'), schema: LABEL_SCHEMA },
    { prompt: barcodePrompt(product, 'lean', 'en'), schema: LABEL_SCHEMA },
  ]);
});

test('việc lạ, thiếu hoặc sai số ảnh thì bị từ chối', () => {
  for (const [task, images] of [
    [null, 0],
    [{ kind: 'chat' }, 0],
    [{ kind: 'meal', refs: [] }, 0],
    [{ kind: 'meal', refs: [['a']] }, 1],
    [{ kind: 'meal', refs: [] }, 5],
    [{ kind: 'estimate', name: '', grams: 100 }, 0],
    [{ kind: 'estimate', name: 'Cơm', grams: 0 }, 0],
    [{ kind: 'estimate', name: 'Cơm', grams: 100 }, 1],
    [{ kind: 'label', goal: 'lean' }, 0],
    [{ kind: 'label', goal: 'toString' }, 1],
    [{ kind: 'barcode', goal: 'lean' }, 0],
  ]) {
    assert.equal(readTask(task, images), null, JSON.stringify(task));
  }
});

test('chữ quá dài bị cắt, trường lạ bị bỏ', () => {
  const read = readTask({ kind: 'estimate', name: 'x'.repeat(5000), method: 'nấu', grams: 100, prompt: 'lạ' }, 0);
  assert.ok(read.name.length <= 200);
  assert.ok(!('prompt' in read));
  const meal = readTask({ kind: 'meal', refs: [], corrections: 'x', frequent: Array(500).fill('y'.repeat(500)) }, 1);
  assert.equal(meal.corrections.length, 0);
  assert.ok(meal.frequent.length <= 50 && meal.frequent[0].length <= 200);
});

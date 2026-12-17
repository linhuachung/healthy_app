// Golden test: câu lệnh và schema gửi cho Claude phải giữ nguyên từng byte.
// Cố ý sửa prompt thì chạy: UPDATE_GOLDEN=1 npm test
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import test from 'node:test';
import { barcodePrompt, dishesPrompt, estimatePrompt, labelPrompt } from '../src/infra/ai/prompts.ts';
import { DISHES_SCHEMA, ESTIMATE_SCHEMA, LABEL_SCHEMA } from '../src/infra/ai/schemas.ts';

const file = new URL('./fixtures/prompts.golden.json', import.meta.url);
const hints = { corrections: [{ from: 'Phở bò', to: 'Hủ tiếu' }], frequent: ['Cơm tấm'], refs: [{ thumb: 'x', names: ['Bún chả'] }] };
const product = { name: 'Sữa', ingredients: 'sữa', allergens: ['milk'], per100: { kcal: 60, protein: 3 } };

function build() {
  const out = { schemas: { DISHES_SCHEMA, ESTIMATE_SCHEMA, LABEL_SCHEMA } };
  for (const lang of ['vi', 'en']) {
    out[lang] = {
      dishes: dishesPrompt(hints, 1, lang),
      dishesPlain: dishesPrompt({ corrections: [], frequent: [], refs: [] }, 0, lang),
      estimate: estimatePrompt('Cơm trắng', 'nấu', 150, lang),
      barcode: barcodePrompt(product, 'cut', lang),
      label: labelPrompt('bulk', lang),
    };
  }
  return out;
}

test('prompt và schema không đổi', () => {
  const now = build();
  if (process.env.UPDATE_GOLDEN === '1' || !existsSync(file)) writeFileSync(file, JSON.stringify(now, null, 2) + '\n');
  assert.deepEqual(now, JSON.parse(readFileSync(file, 'utf8')));
});

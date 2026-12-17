// Máy chủ giả thay Claude cho test e2e: trả lời cố định theo schema app gửi lên.
// Chạy: node e2e/mock-server.mjs  (emulator truy cập qua http://10.0.2.2:8787)
// Mã truy cập "test". Mã "bad" -> 401, "slow" -> trả lời sau 8 giây, "limit" -> 429, "empty" -> không thấy món.
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 8787);

const dish = (name, method, grams, kcal, protein, carbs, fat) => ({
  name, method, grams, kcal, protein, carbs, fat,
  ingredients: ['nguyên liệu'], unsure: false, alternatives: ['Món khác A', 'Món khác B'],
});

function answer(properties, code) {
  if (properties.dishes) {
    return { dishes: code === 'empty' ? [] : [dish('Cơm trắng', 'nấu', 200, 260, 5, 57, 0.6), dish('Sườn nướng', 'nướng', 120, 320, 28, 6, 20)] };
  }
  if (properties.readable) {
    return {
      readable: true, product: 'Sữa chua thử', rating: 'good', summary: 'Nhiều protein, ít đường.',
      reasons: ['10 g protein mỗi 100 g', 'Ít đường'], ingredients: ['Sữa', 'Men'], flags: ['Có sữa'],
      per100: { kcal: 90, protein: 10, carbs: 5, sugar: 4, fat: 3, satFat: 2, sodiumMg: 40 },
    };
  }
  return { kcal: 400, protein: 20, carbs: 40, fat: 15, ingredients: ['ước lượng lại'] };
}

createServer((req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST' || req.url !== '/v1/analyze') return send(404, { error: { message: 'not_found' } });
  let raw = '';
  req.on('data', (part) => (raw += part));
  req.on('end', () => {
    const code = (req.headers.authorization ?? '').replace(/^Bearer /, '');
    let input;
    try {
      input = JSON.parse(raw);
    } catch {
      return send(400, { error: { message: 'bad_json' } });
    }
    console.log(new Date().toISOString(), code, input.model, `images=${input.images?.length}`, Object.keys(input.schema?.properties ?? {}).join(','));
    if (code === 'bad') return send(401, { error: { message: 'bad_code' } });
    if (code === 'limit') return send(429, { error: { message: 'rate_limit' } });
    const reply = { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(answer(input.schema?.properties ?? {}, code)) }] };
    setTimeout(() => send(200, reply), code === 'slow' ? 8000 : 500);
  });
}).listen(PORT, () => console.log(`mock AI server: http://localhost:${PORT}`));

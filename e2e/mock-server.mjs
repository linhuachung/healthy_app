// Máy chủ giả thay server/ và Claude cho test e2e: trả lời cố định theo loại việc app gửi lên.
// Chạy: node e2e/mock-server.mjs  (emulator truy cập qua http://10.0.2.2:8787)
// App tự xin mã và nhận "test". Muốn thử lỗi thì nhập mã khác ở thẻ "Máy chủ (bản thử)" trong Cài đặt:
// "bad" -> máy chủ hỏng khóa, "limit" -> gửi dồn dập, "daily" -> hết lượt hôm nay, "slow" -> trả lời sau 8 giây, "empty" -> không thấy món, "soda" -> nhãn nước ngọt mà AI chấm "Tốt".
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 8787);

const dish = (name, method, grams, kcal, protein, carbs, fat) => ({
  name, method, grams, kcal, protein, carbs, fat,
  ingredients: ['nguyên liệu'], unsure: false, alternatives: ['Món khác A', 'Món khác B'],
});

function answer(kind, code) {
  if (kind === 'meal') {
    return { dishes: code === 'empty' ? [] : [dish('Cơm trắng', 'nấu', 200, 260, 5, 57, 0.6), dish('Sườn nướng', 'nướng', 120, 320, 28, 6, 20)] };
  }
  if (kind === 'label' && code === 'soda') {
    return {
      readable: true, product: 'Nước ngọt thử', rating: 'good', summary: 'Uống thoải mái.', reasons: ['Ít béo'], ingredients: ['Nước', 'Đường'], flags: [], liquid: true,
      per100: { kcal: 42, protein: 0, carbs: 10.6, sugar: 10.6, fat: 0, satFat: 0, sodiumMg: 4 },
    };
  }
  if (kind === 'label' || kind === 'barcode') {
    return {
      readable: true, product: 'Sữa chua thử', rating: 'good', summary: 'Nhiều protein, ít đường.',
      reasons: ['10 g protein mỗi 100 g', 'Ít đường'], ingredients: ['Sữa', 'Men'], flags: ['Có sữa'], liquid: false,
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
  if (req.method === 'POST' && req.url === '/v1/register') return send(200, { token: 'test' });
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
    console.log(new Date().toISOString(), code, input.model, `images=${input.images?.length}`, input.task?.kind);
    if (!code) return send(401, { error: { message: 'bad_token' } });
    if (code === 'bad') return send(502, { error: { message: 'server_key_invalid' } });
    if (code === 'daily') return send(429, { error: { message: 'daily_limit' } });
    if (code === 'limit') return send(429, { error: { message: 'rate_limit' } });
    const reply = { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(answer(input.task?.kind, code)) }] };
    setTimeout(() => send(200, reply), code === 'slow' ? 8000 : 500);
  });
}).listen(PORT, () => console.log(`mock AI server: http://localhost:${PORT}`));

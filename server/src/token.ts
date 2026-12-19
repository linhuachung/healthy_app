// Mã thiết bị: số ngẫu nhiên kèm chữ ký của máy chủ. Không cần lưu danh sách máy;
// đổi TOKEN_SECRET là mọi mã cũ hết hiệu lực (app tự xin mã mới).
const bytes = (s: string) => new TextEncoder().encode(s);

async function sign(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, bytes(value)));
  return [...mac].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function issueToken(secret: string): Promise<string> {
  const id = crypto.randomUUID();
  return `${id}.${await sign(secret, `device:${id}`)}`;
}

/** Trả về số của máy, hoặc null nếu mã không do máy chủ này cấp. */
export async function deviceOf(secret: string, token: string): Promise<string | null> {
  const [id, mac, ...rest] = token.split('.');
  if (!id || !mac || rest.length || id.length > 64) return null;
  const expected = await sign(secret, `device:${id}`);
  if (mac.length !== expected.length) return null;
  // So hết chuỗi, không dừng sớm, để không đoán chữ ký theo thời gian trả lời.
  let diff = 0;
  for (let i = 0; i < mac.length; i++) diff |= mac.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0 ? id : null;
}

/** Che địa chỉ mạng trước khi lưu để đếm lượt. */
export const maskIp = async (secret: string, ip: string) => (await sign(secret, `ip:${ip}`)).slice(0, 24);

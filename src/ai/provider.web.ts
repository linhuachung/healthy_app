// Bản dùng thử trên web (trang claude.ai): Claude chạy bằng tài khoản của người đang xem.
import type { AskInput } from './provider';

export const needsApiKey = false;

async function getSample(): Promise<any> {
  const claude = (globalThis as any).claude;
  const sample = claude?.use ? await claude.use('sample') : null;
  if (!sample) throw new Error('web_unavailable');
  return sample;
}

export async function maxImages(): Promise<number> {
  const sample = await getSample();
  const limits = await sample.limits().catch(() => null);
  return limits?.images?.maxCount ?? 1;
}

const toBlob = (base64: string) => new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: 'image/jpeg' });

/** Mã lỗi của claude.ai đổi sang mã của app. */
const CODES: Record<string, string> = {
  not_granted: 'not_granted',
  rate_limited: 'usage_limit',
  images_unavailable: 'no_images',
  image_rejected: 'bad_image',
  session_expired: 'session_expired',
  refused: 'refused',
};

export async function askJson({ prompt, images, schema, model }: AskInput): Promise<unknown> {
  const sample = await getSample();
  const full = `${prompt}\n\nChỉ trả về một giá trị JSON đúng JSON Schema sau, không thêm chữ nào:\n${JSON.stringify(schema)}`;
  try {
    return await sample.json(full, {
      ...(images.length ? { images: images.map(toBlob) } : {}),
      modelTier: model === 'claude-opus-5-5' ? 'complex' : 'default',
      cache: false,
    });
  } catch (e: any) {
    throw new Error(CODES[e?.code] ?? 'analyze_failed');
  }
}

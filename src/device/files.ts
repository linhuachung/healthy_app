// Bản điện thoại: ghi file rồi mở bảng Chia sẻ; chọn file bằng app Tệp.
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function saveFile(name: string, text: string): Promise<void> {
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
}

export async function pickFile(): Promise<string | null> {
  const picked = await File.pickFileAsync({ mimeTypes: 'application/json' });
  return picked.canceled ? null : picked.result.text();
}

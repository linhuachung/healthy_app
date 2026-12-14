// Bản web: tải xuống qua claude.ai; chọn file bằng ô chọn file của trình duyệt.
export async function saveFile(name: string, text: string): Promise<void> {
  const downloads = await (window as any).claude?.use?.('downloads');
  if (!downloads) throw new Error('no_download');
  try {
    await downloads.save({ filename: name, data: text });
  } catch (e) {
    if ((e as { code?: string }).code !== 'declined') throw new Error('no_download');
  }
}

export function pickFile(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) file.text().then(resolve, reject);
      else resolve(null);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

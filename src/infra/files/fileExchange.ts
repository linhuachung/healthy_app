// Ghi file rồi mở bảng Chia sẻ; chọn file bằng trình chọn file của máy.
import { keepLocalCopy, pick, types, errorCodes, isErrorWithCode } from '@react-native-documents/picker';
import { CachesDirectoryPath, readDir, readFile, unlink, writeFile } from '@dr.pogodin/react-native-fs';
import Share from 'react-native-share';
import type { FileExchange } from '../../services/ports.ts';

/** Bản sao lưu chứa cả nhật ký ăn uống và cân nặng: không để nằm lại trong cache. Xóa lúc sau, vì app nhận chia sẻ có thể còn đang đọc. */
async function removeOldBackups(): Promise<void> {
  try {
    const old = (await readDir(CachesDirectoryPath)).filter((f) => /^gymfood-[\w.-]*\.json$/.test(f.name));
    await Promise.all(old.map((f) => unlink(f.path).catch(() => {})));
  } catch {
    // Dọn không được thì thôi.
  }
}

async function saveFile(name: string, text: string): Promise<void> {
  await removeOldBackups();
  const path = `${CachesDirectoryPath}/${name.replace(/[^\w.-]/g, '_')}`;
  await writeFile(path, text, 'utf8');
  await Share.open({ url: `file://${path}`, type: 'application/json', filename: name, failOnCancel: false });
}

async function pickFile(): Promise<string | null> {
  try {
    // allFiles: nhiều app trên Android gắn sai kiểu cho file .json.
    const [file] = await pick({ type: [types.allFiles] });
    const [copy] = await keepLocalCopy({ files: [{ uri: file.uri, fileName: file.name ?? 'backup.json' }], destination: 'cachesDirectory' });
    if (copy.status !== 'success') throw new Error('bad_file');
    const path = decodeURIComponent(copy.localUri.replace(/^file:\/\//, ''));
    try {
      return await readFile(path, 'utf8');
    } finally {
      await unlink(path).catch(() => {});
    }
  } catch (e) {
    if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) return null;
    throw e;
  }
}

export const fileExchange: FileExchange = { save: saveFile, pick: pickFile };

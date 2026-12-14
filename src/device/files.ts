// Ghi file rồi mở bảng Chia sẻ; chọn file bằng trình chọn file của máy.
import { keepLocalCopy, pick, types, errorCodes, isErrorWithCode } from '@react-native-documents/picker';
import { CachesDirectoryPath, readFile, writeFile } from '@dr.pogodin/react-native-fs';
import Share from 'react-native-share';

export async function saveFile(name: string, text: string): Promise<void> {
  const path = `${CachesDirectoryPath}/${name}`;
  await writeFile(path, text, 'utf8');
  await Share.open({ url: `file://${path}`, type: 'application/json', filename: name, failOnCancel: false });
}

export async function pickFile(): Promise<string | null> {
  try {
    // allFiles: nhiều app trên Android gắn sai kiểu cho file .json.
    const [file] = await pick({ type: [types.allFiles] });
    const [copy] = await keepLocalCopy({ files: [{ uri: file.uri, fileName: file.name ?? 'backup.json' }], destination: 'cachesDirectory' });
    if (copy.status !== 'success') throw new Error('bad_file');
    return await readFile(decodeURIComponent(copy.localUri.replace(/^file:\/\//, '')), 'utf8');
  } catch (e) {
    if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) return null;
    throw e;
  }
}

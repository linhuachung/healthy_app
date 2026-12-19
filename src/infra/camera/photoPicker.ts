import ImageResizer from '@bam.tech/react-native-image-resizer';
import { CachesDirectoryPath, readdir, readFile, TemporaryDirectoryPath, unlink } from '@dr.pogodin/react-native-fs';
import { PermissionsAndroid, Platform } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import type { PhotoSource } from '../../services/ports.ts';

async function resize(uri: string, maxSide: number, quality: number) {
  // 'contain' giữ tỉ lệ, onlyScaleDown không phóng to ảnh nhỏ.
  const out = await ImageResizer.createResizedImage(uri, maxSide, maxSide, 'JPEG', quality, 0, undefined, false, { mode: 'contain', onlyScaleDown: true });
  const base64 = await readFile(out.path, 'base64');
  unlink(out.path).catch(() => {});
  if (!base64) throw new Error('image_failed');
  return base64;
}

/**
 * Thư viện chọn ảnh chép ảnh gốc (đủ độ phân giải, có thể kèm vị trí) vào thư mục tạm rồi để đó.
 * Trên Android nó chép hai bản mà chỉ trả về đường dẫn của một, nên xóa cả mọi tệp mang tiền tố của nó.
 * Chỉ xóa trong thư mục tạm của app, không đụng ảnh của người dùng.
 */
async function removeOriginals(uri: string) {
  const path = decodeURIComponent(uri.replace(/^file:\/\//, ''));
  const dirs = [...new Set([CachesDirectoryPath, TemporaryDirectoryPath].filter(Boolean).map((dir) => dir.replace(/\/$/, '')))];
  const leftovers = await Promise.all(dirs.map(async (dir) => (await readdir(dir).catch(() => [])).filter((name) => name.startsWith('rn_image_picker_lib_temp_')).map((name) => `${dir}/${name}`)));
  const ours = dirs.some((dir) => path.startsWith(`${dir}/`)) ? [path] : [];
  await Promise.all([...new Set([...ours, ...leftovers.flat()])].map((file) => unlink(file).catch(() => {})));
}

export const photoPicker: PhotoSource = {
  async take(source) {
    // Manifest đã khai CAMERA (cho quét mã vạch) thì Android bắt xin quyền trước khi mở máy ảnh.
    if (source === 'camera' && Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) throw new Error('camera_denied');
    }
    const launch = source === 'camera' ? launchCamera : launchImageLibrary;
    const result = await launch({ mediaType: 'photo', quality: 1 });
    if (result.didCancel) return null;
    if (result.errorCode) throw new Error(result.errorCode === 'permission' ? 'camera_denied' : 'photo_failed');
    const uri = result.assets?.[0]?.uri;
    if (!uri) throw new Error('image_failed');
    try {
      return {
        base64: await resize(uri, 1568, 80),
        thumb: `data:image/jpeg;base64,${await resize(uri, 560, 60)}`,
      };
    } finally {
      void removeOriginals(uri);
    }
  },
};

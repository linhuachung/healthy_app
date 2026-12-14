import ImageResizer from '@bam.tech/react-native-image-resizer';
import { readFile, unlink } from '@dr.pogodin/react-native-fs';
import { PermissionsAndroid, Platform } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

export interface Photo {
  /** JPEG base64 để gửi phân tích. */
  base64: string;
  /** Ảnh nhỏ dạng data URI để lưu trong nhật ký. */
  thumb: string;
}

async function resize(uri: string, maxSide: number, quality: number) {
  // 'contain' giữ tỉ lệ, onlyScaleDown không phóng to ảnh nhỏ.
  const out = await ImageResizer.createResizedImage(uri, maxSide, maxSide, 'JPEG', quality, 0, undefined, false, { mode: 'contain', onlyScaleDown: true });
  const base64 = await readFile(out.path, 'base64');
  unlink(out.path).catch(() => {});
  if (!base64) throw new Error('image_failed');
  return base64;
}

export async function takePhoto(source: 'camera' | 'library'): Promise<Photo | null> {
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
  return {
    base64: await resize(uri, 1568, 80),
    thumb: `data:image/jpeg;base64,${await resize(uri, 560, 60)}`,
  };
}

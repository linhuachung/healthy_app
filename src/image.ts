import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export interface Photo {
  /** JPEG base64 để gửi phân tích. */
  base64: string;
  /** Ảnh nhỏ dạng data URI để lưu trong nhật ký. */
  thumb: string;
}

async function resize(uri: string, width: number, height: number, maxSide: number, compress: number) {
  let context = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > maxSide) {
    context = context.resize(width >= height ? { width: maxSide } : { height: maxSide });
  }
  const image = await context.renderAsync();
  const out = await image.saveAsync({ compress, format: SaveFormat.JPEG, base64: true });
  if (!out.base64) throw new Error('image_failed');
  return out.base64;
}

export async function takePhoto(source: 'camera' | 'library'): Promise<Photo | null> {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  // Trên web không được chờ gì trước khi mở camera, nếu không trình duyệt sẽ chặn.
  if (source === 'camera' && Platform.OS !== 'web') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new Error('camera_denied');
  }
  const result =
    source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled) return null;
  const { uri, width, height } = result.assets[0];
  return {
    base64: await resize(uri, width, height, 1568, 0.8),
    thumb: `data:image/jpeg;base64,${await resize(uri, width, height, 560, 0.6)}`,
  };
}

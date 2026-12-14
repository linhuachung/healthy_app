// Cất trong Keychain (iOS) và Keystore (Android), không nằm trong bản sao lưu.
import * as Keychain from 'react-native-keychain';
import { SERVER_URL } from './config';

async function get(name: string): Promise<string> {
  const found = await Keychain.getGenericPassword({ service: `gymfood.${name}` });
  return found ? found.password : '';
}

async function set(name: string, value: string): Promise<void> {
  const service = `gymfood.${name}`;
  if (value) await Keychain.setGenericPassword(name, value, { service, accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  else await Keychain.resetGenericPassword({ service });
}

export const getApiKey = () => get('api_key');
export const setApiKey = (value: string) => set('api_key', value);
export const getAccessCode = () => get('access_code');
export const setAccessCode = (value: string) => set('access_code', value);
export const getServerUrl = async () => SERVER_URL || (await get('server_url'));
export const setServerUrl = (value: string) => set('server_url', value.replace(/\/+$/, ''));

/** Đã đủ để gọi Claude chưa: có máy chủ kèm mã truy cập, hoặc có API key. */
export async function isConnected(): Promise<boolean> {
  if (await getServerUrl()) return Boolean(await getAccessCode());
  return Boolean(await getApiKey());
}

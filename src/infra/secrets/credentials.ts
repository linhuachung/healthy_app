// Địa chỉ máy chủ và mã của máy này. Người dùng không thấy và không phải nhập.
import type { Credentials, SecretStore } from '../../services/ports.ts';

/** `canOverride`: bản debug được đổi sang máy chủ khác để thử. */
export function createCredentials(store: SecretStore, builtInServer: string, canOverride = false): Credentials {
  let token = '';
  return {
    async getServerUrl() {
      return (canOverride && (await store.get('server_url'))) || builtInServer;
    },
    setServerUrl: (value) => store.set('server_url', value.replace(/\/+$/, '')),
    async getToken() {
      token ||= await store.get('device_token');
      return token;
    },
    async setToken(value) {
      token = value;
      try {
        await store.set('device_token', value);
        // Bản cũ bắt nhập khóa và mã truy cập; nay không dùng nữa thì không để lại trên máy.
        await store.set('api_key', '');
        await store.set('access_code', '');
      } catch {
        // Không ghi được vùng bảo mật thì vẫn dùng mã trong phiên này, lần sau xin lại.
      }
    },
  };
}

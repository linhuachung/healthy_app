// Cất trong Keychain (iOS) và Keystore (Android), không nằm trong bản sao lưu.
// Thư viện được truyền vào để test bằng node.
import type * as Keychain from 'react-native-keychain';
import type { SecretStore } from '../../services/ports.ts';

type KeychainLib = Pick<typeof Keychain, 'getGenericPassword' | 'setGenericPassword' | 'resetGenericPassword' | 'ACCESSIBLE'>;

export function createKeychainStore(lib: KeychainLib): SecretStore {
  return {
    async get(name) {
      try {
        const found = await lib.getGenericPassword({ service: `gymfood.${name}` });
        return found ? found.password : '';
      } catch {
        // Keystore Android có thể mất khóa (đổi khóa màn hình, khôi phục máy): coi như chưa có để người dùng nhập lại.
        return '';
      }
    },
    async set(name, value) {
      const service = `gymfood.${name}`;
      if (value) await lib.setGenericPassword(name, value, { service, accessible: lib.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
      else await lib.resetGenericPassword({ service });
    },
  };
}

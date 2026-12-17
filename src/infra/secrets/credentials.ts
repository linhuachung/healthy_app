import type { Credentials, SecretStore } from '../../services/ports.ts';

export function createCredentials(store: SecretStore, builtInServer: string): Credentials {
  const getServerUrl = async () => builtInServer || (await store.get('server_url'));
  const getAccessCode = () => store.get('access_code');
  const getApiKey = () => store.get('api_key');
  return {
    builtInServer,
    getApiKey,
    setApiKey: (value) => store.set('api_key', value),
    getAccessCode,
    setAccessCode: (value) => store.set('access_code', value),
    getServerUrl,
    setServerUrl: (value) => store.set('server_url', value.replace(/\/+$/, '')),
    async isConnected() {
      if (await getServerUrl()) return Boolean(await getAccessCode());
      return Boolean(await getApiKey());
    },
  };
}

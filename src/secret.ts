import * as SecureStore from 'expo-secure-store';

const KEY = 'anthropic_api_key';
export const getApiKey = async () => (await SecureStore.getItemAsync(KEY)) ?? '';
export const setApiKey = async (value: string) => {
  if (value) await SecureStore.setItemAsync(KEY, value);
  else await SecureStore.deleteItemAsync(KEY);
};

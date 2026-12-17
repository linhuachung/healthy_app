import AsyncStorage from '@react-native-async-storage/async-storage';
import type { KeyValueStore } from '../../services/ports.ts';
import { chunkedKv } from './chunkedKv.ts';

export const asyncStorageKv: KeyValueStore = chunkedKv({
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
});

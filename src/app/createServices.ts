// Composition root: nơi duy nhất chọn bản thật cho mỗi cổng.
import * as Keychain from 'react-native-keychain';
import { DEV_SERVER_URL, SERVER_URL } from '../config';
import { createClaudeTransport } from '../infra/ai/claudeTransport.ts';
import { createNutritionAi } from '../infra/ai/nutritionAi.ts';
import { createOpenFoodFacts } from '../infra/barcode/openFoodFacts.ts';
import { photoPicker } from '../infra/camera/photoPicker.ts';
import { haptics } from '../infra/feedback/haptics.ts';
import { workoutDevice } from '../infra/feedback/workoutDevice.ts';
import { fileExchange } from '../infra/files/fileExchange.ts';
// Không ghi đuôi file: Metro tự chọn health.ios.ts hoặc health.android.ts.
import { health } from '../infra/health/health';
import { createCredentials } from '../infra/secrets/credentials.ts';
import { createKeychainStore } from '../infra/secrets/keychainStore.ts';
import { asyncStorageKv } from '../infra/storage/asyncStorageKv.ts';
import { createAppRepository } from '../infra/storage/repository.ts';
import type { Services } from '../services/ports.ts';

export function createServices(): Services {
  const credentials = createCredentials(createKeychainStore(Keychain), __DEV__ ? DEV_SERVER_URL : SERVER_URL, __DEV__);
  const http: typeof fetch = (input, init) => fetch(input, init);
  return {
    repository: createAppRepository(asyncStorageKv),
    credentials,
    ai: createNutritionAi(createClaudeTransport({ credentials, fetch: http })),
    photos: photoPicker,
    products: createOpenFoodFacts({ fetch: http }),
    health,
    files: fileExchange,
    haptics,
    workout: workoutDevice,
  };
}

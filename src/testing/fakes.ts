// Bản giả của các cổng, dùng trong test. Không dính React Native.
import type { AiTransport, AskInput, Credentials, DaySteps, Health, KeyValueStore, SecretName, SecretStore, WeightSample } from '../services/ports.ts';

export function memoryKv(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const kv: KeyValueStore = {
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => void data.set(key, value),
  };
  return { ...kv, data };
}

export function memorySecrets(initial: Partial<Record<SecretName, string>> = {}): SecretStore {
  const data = new Map<SecretName, string>(Object.entries(initial) as [SecretName, string][]);
  return {
    get: async (name) => data.get(name) ?? '',
    set: async (name, value) => void (value ? data.set(name, value) : data.delete(name)),
  };
}

export const fakeKeys = ({ server = '', code = '', key = '' } = {}): Pick<Credentials, 'getServerUrl' | 'getAccessCode' | 'getApiKey'> => ({
  getServerUrl: async () => server,
  getAccessCode: async () => code,
  getApiKey: async () => key,
});

/** Trả lần lượt các câu trả lời đã cho và ghi lại yêu cầu. */
export function fakeTransport(replies: unknown[], maxImages = 4) {
  const asked: AskInput[] = [];
  const transport: AiTransport = {
    maxImages: async () => maxImages,
    async askJson(input) {
      asked.push(input);
      return replies.shift();
    },
  };
  return { ...transport, asked };
}

/** Health giả: mỗi phần có thể ném lỗi theo mã, như adapter thật khi thiếu quyền. */
export function fakeHealth({ connect, steps = [], weights = [], stepsError, weightsError }: { connect?: string; steps?: DaySteps[]; weights?: WeightSample[]; stepsError?: string; weightsError?: string } = {}): Health {
  return {
    connect: async () => {
      if (connect) throw new Error(connect);
    },
    weekOfSteps: async () => {
      if (stepsError) throw new Error(stepsError);
      return steps;
    },
    weights: async () => {
      if (weightsError) throw new Error(weightsError);
      return weights;
    },
    saveWeight: async () => {},
    saveWorkout: async () => {},
  };
}

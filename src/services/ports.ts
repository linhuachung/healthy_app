// Cổng ra thế giới ngoài. Giao diện và nghiệp vụ chỉ biết các kiểu ở đây;
// bản thật nằm trong src/infra, bản giả cho test ở src/testing. Chỉ có kiểu, không có code chạy.
import type { BodyEntry } from '../domain/body/body.ts';
import type { Product } from '../domain/label/product.ts';
import type { LabelResult } from '../domain/label/types.ts';
import type { Dish, Estimate, Meal } from '../domain/meals/types.ts';
import type { LangChoice, Settings } from '../domain/settings/settings.ts';
import type { Goal } from '../domain/shared/goal.ts';
import type { Training } from '../domain/training/types.ts';

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

/** Đọc lỗi thì ném ra (để không ghi đè dữ liệu thật); ghi lỗi thì trả false. */
export interface AppRepository {
  loadMeals(): Promise<Meal[]>;
  saveMeals(meals: Meal[]): Promise<boolean>;
  loadSettings(): Promise<Settings>;
  saveSettings(settings: Settings): Promise<boolean>;
  loadTraining(): Promise<Training>;
  saveTraining(training: Training): Promise<boolean>;
  loadBody(): Promise<BodyEntry[]>;
  saveBody(body: BodyEntry[]): Promise<boolean>;
}

/** `api_key` và `access_code` chỉ còn để xóa dữ liệu của bản cũ. */
export type SecretName = 'device_token' | 'server_url' | 'api_key' | 'access_code';

export interface SecretStore {
  /** Chưa có thì trả chuỗi rỗng. */
  get(name: SecretName): Promise<string>;
  /** Giá trị rỗng nghĩa là xóa. */
  set(name: SecretName, value: string): Promise<void>;
}

export interface Credentials {
  /** Rỗng nếu bản build chưa điền SERVER_URL. */
  getServerUrl(): Promise<string>;
  /** Chỉ có tác dụng ở bản debug. */
  setServerUrl(value: string): Promise<void>;
  /** Mã máy chủ cấp cho máy này; rỗng nếu chưa xin. */
  getToken(): Promise<string>;
  setToken(value: string): Promise<void>;
}

/** Việc nhờ AI làm. Máy chủ tự dựng câu dặn từ đây (src/infra/ai/tasks.ts). */
export type AiTask =
  /** `refs`: tên món trong từng ảnh tham chiếu; các ảnh đó đứng trước ảnh cần phân tích. */
  | { kind: 'meal'; lang: LangChoice; refs: string[][]; corrections: { from: string; to: string }[]; frequent: string[] }
  | { kind: 'estimate'; lang: LangChoice; name: string; method: string; grams: number }
  | { kind: 'label'; lang: LangChoice; goal: Goal }
  | { kind: 'barcode'; lang: LangChoice; goal: Goal; product: Product };

export interface AskInput {
  task: AiTask;
  /** Ảnh JPEG dạng base64 (không kèm tiền tố data:). */
  images: string[];
  model: string;
}

export interface AiTransport {
  /** Xin sẵn mã cho máy lúc mở app. Không bao giờ ném lỗi: chưa được thì lần gọi đầu tự xin lại. */
  connect(): Promise<void>;
  maxImages(): Promise<number>;
  askJson(input: AskInput): Promise<unknown>;
}

export interface Photo {
  /** JPEG base64 để gửi phân tích. */
  base64: string;
  /** Ảnh nhỏ dạng data URI để lưu trong nhật ký. */
  thumb: string;
}

export interface NutritionAi {
  connect(): Promise<void>;
  analyzeMeal(photo: Photo, meals: Meal[], settings: Settings): Promise<Dish[]>;
  estimateDish(name: string, method: string, grams: number, settings: Settings): Promise<Estimate>;
  /** `skipped`: số ảnh bị bỏ vì vượt giới hạn gửi một lần. */
  analyzeLabel(photos: Photo[], settings: Settings): Promise<{ label: LabelResult; skipped: number }>;
  analyzeProduct(product: Product, settings: Settings): Promise<LabelResult>;
}

export type PhotoOrigin = 'camera' | 'library';

export interface PhotoSource {
  /** null nếu người dùng bấm hủy. */
  take(source: PhotoOrigin): Promise<Photo | null>;
}

export interface ProductLookup {
  lookup(code: string): Promise<Product>;
}

export interface DaySteps {
  at: number;
  steps: number;
}

export interface WeightSample {
  at: number;
  weightKg: number;
}

/** Apple Health (iOS, gồm cả Apple Watch) và Health Connect (Android). */
export interface Health {
  /** Xin quyền đọc bước chân, cân nặng và ghi cân nặng, buổi tập. Ném 'health_unavailable' hoặc 'health_denied'. */
  connect(): Promise<void>;
  /** 7 ngày gần nhất, hôm nay đứng cuối. */
  weekOfSteps(): Promise<DaySteps[]>;
  /** Cân nặng ghi trong 90 ngày gần nhất. */
  weights(): Promise<WeightSample[]>;
  saveWeight(weightKg: number, at: number): Promise<void>;
  saveWorkout(startedAt: number, finishedAt: number): Promise<void>;
}

export interface FileExchange {
  save(name: string, text: string): Promise<void>;
  /** null nếu người dùng bấm hủy. */
  pick(): Promise<string | null>;
}

export interface Haptics {
  tap(): void;
  select(): void;
  success(): void;
  warning(): void;
  error(): void;
}

export interface WorkoutDevice {
  /** Gọi lúc bắt đầu buổi: xin quyền thông báo một lần, để lần nghỉ đầu không bị mất thông báo. */
  prepare(): Promise<void>;
  /** Đặt (hoặc hủy, khi `until` trống) thông báo hết giờ nghỉ. */
  scheduleRest(until: number | undefined, title: string): Promise<void>;
  keepAwake(on: boolean): void;
}

export interface Services {
  repository: AppRepository;
  credentials: Credentials;
  ai: NutritionAi;
  photos: PhotoSource;
  products: ProductLookup;
  health: Health;
  files: FileExchange;
  haptics: Haptics;
  workout: WorkoutDevice;
}

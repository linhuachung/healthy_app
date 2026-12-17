// Chụp hoặc chọn ảnh rồi gửi phân tích. Chỉ một lượt tại một thời điểm; lượt cũ bị bỏ kết quả.
import { useRef, useState } from 'react';
import { AppState } from 'react-native';
import { createMeal } from '../../domain/meals/meals.ts';
import type { Meal } from '../../domain/meals/types.ts';
import type { Settings } from '../../domain/settings/settings.ts';
import { newId } from '../../domain/shared/ids.ts';
import type { Photo, PhotoOrigin } from '../../services/ports.ts';
import { useServices } from '../../services/ServicesContext';
import type { Job } from './job.ts';

const untilActive = () =>
  new Promise<void>((resolve) => {
    if (AppState.currentState === 'active') return resolve();
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') return;
      sub.remove();
      resolve();
    });
  });

export function useCaptureJob({
  getContext,
  hasKey,
  onNoKey,
  onMeal,
  onRecognized,
  onManual,
}: {
  /** Đọc bữa và cài đặt mới nhất lúc gửi đi. */
  getContext: () => { meals: Meal[]; settings: Settings };
  hasKey: boolean;
  onNoKey: () => void;
  onMeal: (meal: Meal) => void;
  onRecognized: (meal: Meal) => void;
  onManual: (meal: Meal) => void;
}) {
  const { ai, photos, haptics } = useServices();
  const [job, setJob] = useState<Job | null>(null);
  const [pickError, setPickError] = useState('');
  const jobId = useRef<string | null>(null);
  const takenAt = useRef(0);

  async function analyze(photo: Photo, retried = false) {
    // Rời app lúc đang chờ thì Android có thể cắt mạng: nhớ lại để tự gửi lại một lần khi quay về.
    let leftApp = false;
    const watch = AppState.addEventListener('change', (s) => {
      if (s !== 'active') leftApp = true;
    });
    const id = newId();
    jobId.current = id;
    setJob({ id, photo, status: 'busy', startedAt: Date.now() });
    try {
      const { meals, settings } = getContext();
      const dishes = await ai.analyzeMeal(photo, meals, settings);
      if (jobId.current !== id) return; // đã hủy hoặc chụp ảnh khác
      if (!dishes.length) return setJob({ id, photo, status: 'empty', startedAt: Date.now() });
      const meal = createMeal(dishes, photo.thumb, takenAt.current);
      onMeal(meal);
      setJob(null);
      haptics.success();
      onRecognized(meal);
    } catch (e) {
      if (jobId.current !== id) return;
      const error = e instanceof Error ? e.message : 'unknown';
      if (error === 'network' && leftApp && !retried) {
        await untilActive();
        if (jobId.current === id) await analyze(photo, true);
        return;
      }
      haptics.error();
      setJob({ id, photo, status: 'error', error, startedAt: Date.now() });
    } finally {
      watch.remove();
    }
  }

  function discard() {
    jobId.current = null;
    setJob(null);
  }

  return {
    job,
    pickError,
    discard,
    retry: () => {
      if (job) analyze(job.photo);
    },
    async pick(source: PhotoOrigin) {
      haptics.tap();
      if (!hasKey) return onNoKey();
      setPickError('');
      try {
        const photo = await photos.take(source);
        if (!photo) return;
        takenAt.current = Date.now();
        await analyze(photo);
      } catch (e) {
        setPickError(e instanceof Error ? e.message : 'photo_failed');
      }
    },
    addManually() {
      if (!job) return;
      const meal = createMeal([], job.photo.thumb, takenAt.current);
      onMeal(meal);
      discard();
      onManual(meal);
    },
  };
}

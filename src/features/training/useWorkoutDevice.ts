// Thông báo hết giờ nghỉ và giữ màn hình sáng.
import { useEffect } from 'react';
import { shouldKeepAwake } from '../../domain/training/session.ts';
import type { Active } from '../../domain/training/types.ts';
import { useServices } from '../../services/ServicesContext';

export function useWorkoutDevice(active: Active | undefined, inWorkout: boolean, restDoneTitle: string) {
  const { workout } = useServices();
  const restUntil = active?.rest?.until;
  useEffect(() => {
    workout.scheduleRest(restUntil, restDoneTitle);
  }, [restUntil]);

  const awake = shouldKeepAwake(active, inWorkout, Date.now());
  useEffect(() => {
    workout.keepAwake(awake);
    // Rời màn giữa buổi (đổi tab, thoát app) mà không nhả thì màn hình sáng mãi.
    return () => workout.keepAwake(false);
  }, [awake]);
}

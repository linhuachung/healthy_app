import { trigger, HapticFeedbackTypes } from 'react-native-haptic-feedback';
import type { Haptics } from '../../services/ports.ts';

const run = (type: HapticFeedbackTypes) => () => {
  try {
    trigger(type, { enableVibrateFallback: true, ignoreAndroidSystemSettings: false });
  } catch {
    // Máy không rung được thì thôi.
  }
};

export const haptics: Haptics = {
  tap: run(HapticFeedbackTypes.impactMedium),
  select: run(HapticFeedbackTypes.selection),
  success: run(HapticFeedbackTypes.notificationSuccess),
  warning: run(HapticFeedbackTypes.notificationWarning),
  error: run(HapticFeedbackTypes.notificationError),
};

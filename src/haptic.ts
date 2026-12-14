import { trigger, HapticFeedbackTypes } from 'react-native-haptic-feedback';

const run = (type: HapticFeedbackTypes) => () => {
  try {
    trigger(type, { enableVibrateFallback: true, ignoreAndroidSystemSettings: false });
  } catch {
    // Máy không rung được thì thôi.
  }
};

export const haptic = {
  tap: run(HapticFeedbackTypes.impactMedium),
  select: run(HapticFeedbackTypes.selection),
  success: run(HapticFeedbackTypes.notificationSuccess),
  warning: run(HapticFeedbackTypes.notificationWarning),
  error: run(HapticFeedbackTypes.notificationError),
};

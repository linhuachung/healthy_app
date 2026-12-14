// Báo hết giờ nghỉ khi khóa máy, và giữ màn hình sáng trong lúc tập.
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Notifications from 'expo-notifications';

// Đang mở app thì đã có rung và đồng hồ, không cần hiện thông báo.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }),
});

let latest = 0;

export async function scheduleRest(until: number | undefined, title: string): Promise<void> {
  const turn = ++latest;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!until || until - Date.now() < 1000) return;
    let permission = await Notifications.getPermissionsAsync();
    if (!permission.granted && permission.canAskAgain) permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted || turn !== latest) return;
    await Notifications.scheduleNotificationAsync({
      content: { title, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: until },
    });
  } catch {
    // Không đặt được thông báo thì đồng hồ trong app vẫn chạy.
  }
}

export function keepAwake(on: boolean): void {
  if (on) activateKeepAwakeAsync('workout').catch(() => {});
  else deactivateKeepAwake('workout').catch(() => {});
}

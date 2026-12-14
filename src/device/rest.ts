// Báo hết giờ nghỉ khi khóa máy, và giữ màn hình sáng trong lúc tập.
import { activateKeepAwake, deactivateKeepAwake } from '@sayem314/react-native-keep-awake';
import notifee, { AlarmType, AndroidImportance, AuthorizationStatus, TriggerType } from 'react-native-notify-kit';

// Đang mở app thì đã có rung và đồng hồ, không cần hiện thông báo.
const HIDDEN = { banner: false, list: false, sound: false, badge: false };
const ID = 'rest';

let latest = 0;

export async function scheduleRest(until: number | undefined, title: string): Promise<void> {
  const turn = ++latest;
  try {
    await notifee.cancelTriggerNotification(ID);
    if (!until || until - Date.now() < 1000) return;
    const permission = await notifee.requestPermission();
    if (permission.authorizationStatus < AuthorizationStatus.AUTHORIZED || turn !== latest) return;
    const channelId = await notifee.createChannel({ id: ID, name: 'Rest timer', importance: AndroidImportance.HIGH, sound: 'default' });
    await notifee.createTriggerNotification(
      { id: ID, title, ios: { sound: 'default', foregroundPresentationOptions: HIDDEN }, android: { channelId, pressAction: { id: 'default' } } },
      { type: TriggerType.TIMESTAMP, timestamp: until, alarmManager: { type: AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE } },
    );
  } catch {
    // Không đặt được thông báo thì đồng hồ trong app vẫn chạy.
  }
}

export function keepAwake(on: boolean): void {
  if (on) activateKeepAwake();
  else deactivateKeepAwake();
}

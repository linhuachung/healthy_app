// Báo hết giờ nghỉ khi khóa máy, và giữ màn hình sáng trong lúc tập.
import { activateKeepAwake, deactivateKeepAwake } from '@sayem314/react-native-keep-awake';
import { AppState } from 'react-native';
import notifee, { AlarmType, AndroidImportance, AuthorizationStatus, TriggerType } from 'react-native-notify-kit';
import type { WorkoutDevice } from '../../services/ports.ts';

// Đang mở app thì đã có rung và đồng hồ, không cần hiện thông báo.
const HIDDEN = { banner: false, list: false, sound: false, badge: false };
const ID = 'rest';
// Biểu tượng nhỏ một màu (res/drawable/ic_stat_gymfood.xml); mặc định là biểu tượng app nên Android vẽ thành vòng tròn trắng.
const SMALL_ICON = 'ic_stat_gymfood';

// Không xử lý bấm vào thông báo, nhưng notifee cảnh báo (LogBox) mỗi lần có sự kiện nếu chưa đăng ký hàm nhận.
notifee.onBackgroundEvent(async () => {});

let latest = 0;
let foregroundTimer: ReturnType<typeof setTimeout> | undefined;

async function scheduleRest(until: number | undefined, title: string): Promise<void> {
  const turn = ++latest;
  clearTimeout(foregroundTimer);
  try {
    await notifee.cancelTriggerNotification(ID);
    if (!until || until - Date.now() < 1000) return;
    const permission = await notifee.requestPermission();
    if (permission.authorizationStatus < AuthorizationStatus.AUTHORIZED || turn !== latest) return;
    const channelId = await notifee.createChannel({ id: ID, name: 'Rest timer', importance: AndroidImportance.HIGH, sound: 'default' });
    await notifee.createTriggerNotification(
      { id: ID, title, ios: { sound: 'default', foregroundPresentationOptions: HIDDEN }, android: { channelId, smallIcon: SMALL_ICON, pressAction: { id: 'default' } } },
      { type: TriggerType.TIMESTAMP, timestamp: until, alarmManager: { type: AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE } },
    );
    // Android bỏ qua foregroundPresentationOptions: đang mở app lúc hết giờ thì hủy thông báo trước khi nó hiện.
    foregroundTimer = setTimeout(() => {
      if (AppState.currentState === 'active') notifee.cancelTriggerNotification(ID).catch(() => {});
    }, Math.max(0, until - Date.now() - 300));
  } catch {
    // Không đặt được thông báo thì đồng hồ trong app vẫn chạy.
  }
}

function keepAwake(on: boolean): void {
  if (on) activateKeepAwake();
  else deactivateKeepAwake();
}

export const workoutDevice: WorkoutDevice = { scheduleRest, keepAwake };

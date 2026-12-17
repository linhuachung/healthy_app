// Nút/cử chỉ Back của Android: lùi một màn trong app thay vì thoát luôn.
import { useEffect, type RefObject } from 'react';
import { BackHandler } from 'react-native';
import type { useNavigation } from './useNavigation';

/** `trainBack` do tab Lịch tập đặt khi đang mở buổi tập. */
export function useAndroidBack(nav: ReturnType<typeof useNavigation>, trainBack: RefObject<(() => void) | null>) {
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (nav.openId) nav.closeMeal();
      else if (nav.tab === 'today' && nav.bodyOpen) nav.setBodyOpen(false);
      else if (nav.tab === 'train' && trainBack.current) trainBack.current();
      else if (nav.tab !== 'today') nav.go('today');
      else return false;
      return true;
    });
    return () => subscription.remove();
  });
}

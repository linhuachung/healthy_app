import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Giờ hiện tại, cập nhật mỗi `intervalMs`. Trả kèm hàm đọc lại ngay. */
export function useNow(intervalMs: number, { refreshOnForeground = false } = {}) {
  const [now, setNow] = useState(Date.now());
  const refresh = useCallback(() => setNow(Date.now()), []);
  useEffect(() => {
    const sub = refreshOnForeground ? AppState.addEventListener('change', (s) => s === 'active' && refresh()) : undefined;
    const timer = setInterval(refresh, intervalMs);
    return () => {
      sub?.remove();
      clearInterval(timer);
    };
  }, [intervalMs, refreshOnForeground, refresh]);
  return [now, refresh] as const;
}

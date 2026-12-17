import { useEffect, useState } from 'react';
import { useServices } from '../services/ServicesContext';

/** Đã có khóa hoặc mã để gọi Claude chưa; đọc lại mỗi lần `refreshKey` đổi. */
export function useConnectionStatus(refreshKey: unknown) {
  const { credentials } = useServices();
  const [hasKey, setHasKey] = useState(true);
  useEffect(() => {
    credentials.isConnected().then(setHasKey, () => setHasKey(false));
  }, [credentials, refreshKey]);
  return hasKey;
}

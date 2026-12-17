// Điều hướng bằng state: tab đang mở, bữa đang xem, màn Cân nặng.
import { useState } from 'react';

export type Tab = 'today' | 'capture' | 'label' | 'train' | 'settings';

export function useNavigation() {
  const [tab, setTab] = useState<Tab>('today');
  const [openId, setOpenId] = useState<string | null>(null);
  const [bodyOpen, setBodyOpen] = useState(false);
  const [restored, setRestored] = useState(false);

  return {
    tab,
    openId,
    bodyOpen,
    restored,
    setTab,
    setBodyOpen,
    setRestored,
    closeMeal: () => setOpenId(null),
    showMeal(id: string) {
      setTab('today');
      setBodyOpen(false);
      setOpenId(id);
    },
    go(next: Tab) {
      setTab(next);
      setOpenId(null);
      setBodyOpen(false);
      setRestored(false);
    },
  };
}

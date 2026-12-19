// Tab Cài đặt. Khung app đổi `key` để các ô nhập đọc lại sau khi khôi phục hoặc đổi mục tiêu.
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { needsGoalSetup } from '../../domain/settings/needsSetup.ts';
import type { Settings } from '../../domain/settings/settings.ts';
import { useT } from '../../i18n/LangContext';
import { useKeyboardScroll } from '../../ui/hooks/useKeyboardScroll';
import { useTheme } from '../../ui/theme';
import { AppearanceCard } from './AppearanceCard';
import { ConnectionCard } from './ConnectionCard';
import { GoalCard } from './GoalCard';
import { ModelCard } from './ModelCard';
import { TargetsSummary } from './TargetsSummary';

export function SettingsScreen({ settings, weightHint, onChange, extra }: { settings: Settings; weightHint?: number; onChange: (s: Settings) => void; extra?: ReactNode }) {
  const { text } = useTheme();
  const t = useT();
  // Chưa đặt mục tiêu thì form đứng đầu. Chốt lúc mở màn để thẻ không nhảy chỗ ngay khi vừa tính xong.
  const [goalFirst] = useState(() => needsGoalSetup(settings));
  const goal = <GoalCard key="goal" settings={settings} weightHint={weightHint} onChange={onChange} />;
  const { ref, keyboardHeight } = useKeyboardScroll();
  return (
    <ScrollView ref={ref} contentContainerStyle={[styles.page, keyboardHeight > 0 && { paddingBottom: 32 + keyboardHeight }]} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Text style={text.title}>{t.settings.title}</Text>
      <TargetsSummary settings={settings} />
      {goalFirst ? goal : null}
      <AppearanceCard settings={settings} onChange={onChange} />
      {goalFirst ? null : goal}
      {extra}
      <ModelCard settings={settings} onChange={onChange} />
      {__DEV__ ? <ConnectionCard /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 32, gap: 12 },
});

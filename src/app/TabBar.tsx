import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useT } from '../i18n/LangContext';
import { useServices } from '../services/ServicesContext';
import { Icon, type IconName } from '../ui/icons';
import { useTheme } from '../ui/theme';
import type { Tab } from './useNavigation';

const TABS: [Tab, IconName][] = [
  ['today', 'dial'],
  ['capture', 'camera'],
  ['label', 'scan'],
  ['train', 'dumbbell'],
  ['settings', 'sliders'],
];

export function TabBar({ tab, busy, onSelect }: { tab: Tab; busy: boolean; onSelect: (tab: Tab) => void }) {
  const { c, text } = useTheme();
  const t = useT();
  const { haptics } = useServices();
  return (
    <SafeAreaView edges={['bottom']} style={{ backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.line }}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map(([key, icon]) => {
          const on = tab === key;
          const label = t.tabs[key];
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: on }}
              onPress={() => {
                haptics.select();
                onSelect(key);
              }}
              style={styles.tab}
            >
              {on ? <View style={[styles.mark, { backgroundColor: c.text }]} /> : null}
              {key === 'capture' && busy ? <ActivityIndicator size="small" color={c.text} style={{ height: 24 }} /> : <Icon name={icon} tint={on ? c.text : c.muted} stroke={on ? 2 : 1.6} />}
              <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2} style={[text.caption, on && { color: c.text, fontFamily: 'BeVietnamPro-SemiBold' }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row' },
  tab: { flex: 1, minHeight: 54, paddingBottom: 4, paddingHorizontal: 2, alignItems: 'center', justifyContent: 'center', gap: 2, paddingTop: 4 },
  mark: { position: 'absolute', top: -1, width: 32, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
});

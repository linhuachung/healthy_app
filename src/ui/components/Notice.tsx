import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '../icons';
import { useTheme } from '../theme';

export function Notice({ children, tone = 'warn' }: { children: ReactNode; tone?: 'warn' | 'bad' | 'ok' }) {
  const { c, text } = useTheme();
  const ink = tone === 'ok' ? c.good : tone === 'bad' ? c.bad : c.warn;
  return (
    <View accessibilityLiveRegion={tone === 'bad' ? 'assertive' : 'polite'} style={[styles.notice, { borderColor: ink, backgroundColor: c.surface }]}>
      <View style={{ marginTop: 2 }}>
        <Icon name={tone === 'ok' ? 'check' : 'warn'} size={18} tint={ink} />
      </View>
      <Text style={[text.body, { color: ink, flex: 1 }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({ notice: { flexDirection: 'row', gap: 10, borderRadius: 12, borderWidth: 1, padding: 12, alignItems: 'flex-start' } });

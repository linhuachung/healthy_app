import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { haptic } from './haptic';
import { Icon, type IconName } from './icons';
import { useTheme } from './theme';

export function Button({
  label,
  onPress,
  kind = 'primary',
  icon,
  disabled,
  grow,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost' | 'danger' | 'link';
  icon?: IconName;
  disabled?: boolean;
  grow?: number;
}) {
  const { c, text } = useTheme();
  const tint = kind === 'primary' ? c.bg : kind === 'danger' ? c.bad : kind === 'link' ? c.muted : c.text;
  const look = {
    primary: { backgroundColor: c.text },
    ghost: { borderWidth: 1, borderColor: c.line },
    danger: { borderWidth: 1, borderColor: c.bad },
    link: { minHeight: 44, paddingHorizontal: 8 },
  }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, look, grow !== undefined && { flex: grow }, pressed && { opacity: 0.7, transform: [{ scale: 0.97 }] }, disabled && { opacity: 0.4 }]}
    >
      {icon ? <Icon name={icon} size={20} tint={tint} /> : null}
      <Text style={[text.bold, styles.buttonText, { color: tint }, kind === 'link' && styles.linkText]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, background = 'transparent' }: { icon: IconName; label: string; onPress: () => void; background?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.iconButton, { backgroundColor: background }, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} />
    </Pressable>
  );
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  const { c, text } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      style={({ pressed }) => [styles.chip, { borderColor: on ? c.text : c.line }, on && { backgroundColor: c.text }, pressed && { opacity: 0.6 }]}
    >
      <Text style={[text.body, on && { color: c.bg, fontFamily: 'BeVietnamPro-SemiBold' }]}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return <View style={[styles.card, { backgroundColor: c.surface }]}>{children}</View>;
}

export function Field({ label, big, ...props }: TextInputProps & { label: string; big?: boolean }) {
  const { c, text, scheme } = useTheme();
  return (
    <View style={{ flexGrow: 1, flexBasis: 0, minWidth: 100, gap: 4 }}>
      <Text style={text.sub}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        keyboardAppearance={scheme}
        {...props}
        style={[styles.input, { borderColor: c.line, backgroundColor: c.bg, color: c.text, fontFamily: big ? 'Saira-Medium' : 'BeVietnamPro-Regular', fontSize: big ? 24 : 16 }]}
      />
    </View>
  );
}

export function Notice({ children, tone = 'warn' }: { children: ReactNode; tone?: 'warn' | 'bad' | 'ok' }) {
  const { c, text } = useTheme();
  const ink = tone === 'ok' ? c.good : tone === 'bad' ? c.bad : c.warn;
  return (
    <View style={[styles.notice, { borderColor: ink, backgroundColor: c.surface }]}>
      <View style={{ marginTop: 2 }}>
        <Icon name={tone === 'ok' ? 'check' : 'warn'} size={18} tint={ink} />
      </View>
      <Text style={[text.body, { color: ink, flex: 1 }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, borderRadius: 16, paddingHorizontal: 16, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, textAlign: 'center', flexShrink: 1 },
  linkText: { textDecorationLine: 'underline', fontSize: 14, fontFamily: 'BeVietnamPro-Regular' },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  chip: { minHeight: 44, minWidth: 52, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 20, padding: 16, gap: 12 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14 },
  notice: { flexDirection: 'row', gap: 10, borderRadius: 12, borderWidth: 1, padding: 12, alignItems: 'flex-start' },
});

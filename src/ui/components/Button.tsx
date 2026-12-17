import { Pressable, StyleSheet, Text } from 'react-native';
import { Icon, type IconName } from '../icons';
import { useTheme } from '../theme';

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

const styles = StyleSheet.create({
  button: { minHeight: 52, borderRadius: 16, paddingHorizontal: 16, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, textAlign: 'center', flexShrink: 1 },
  linkText: { textDecorationLine: 'underline', fontSize: 14, fontFamily: 'BeVietnamPro-Regular' },
});

import { Pressable, StyleSheet, Text } from 'react-native';
import { useServices } from '../../services/ServicesContext';
import { useTheme } from '../theme';

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  const { c, text } = useTheme();
  const { haptics } = useServices();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      onPress={() => {
        haptics.select();
        onPress();
      }}
      style={({ pressed }) => [styles.chip, { borderColor: on ? c.text : c.line }, on && { backgroundColor: c.text }, pressed && { opacity: 0.6 }]}
    >
      <Text style={[text.body, on && { color: c.bg, fontFamily: 'BeVietnamPro-SemiBold' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 44, minWidth: 52, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});

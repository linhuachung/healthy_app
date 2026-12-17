import { Pressable, StyleSheet } from 'react-native';
import { Icon, type IconName } from '../icons';

export function IconButton({ icon, label, onPress, background = 'transparent' }: { icon: IconName; label: string; onPress: () => void; background?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.iconButton, { backgroundColor: background }, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});

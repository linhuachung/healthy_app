import { StyleSheet, TextInput } from 'react-native';
import { useTheme } from '../../ui/theme';

/** Ô gõ kg hoặc rep của một set. */
export function SetInput({ value, label, onText, done, decimal }: { value: string; label: string; onText: (v: string) => void; done: boolean; decimal: boolean }) {
  const { c } = useTheme();
  return (
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={onText}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      selectTextOnFocus
      maxLength={6}
      placeholder="–"
      placeholderTextColor={c.muted}
      style={[styles.input, { borderColor: done ? 'transparent' : c.line, backgroundColor: done ? c.raised : c.bg, color: c.text }]}
    />
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 48, width: '100%', borderWidth: 1, borderRadius: 12, textAlign: 'center', fontFamily: 'Saira-Medium', fontSize: 20, padding: 0 },
});

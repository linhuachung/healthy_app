import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from '../theme';

export function Field({ label, big, inputRef, ...props }: TextInputProps & { label: string; big?: boolean; inputRef?: Ref<ComponentRef<typeof TextInput>> }) {
  const { c, text, scheme } = useTheme();
  return (
    <View style={{ flexGrow: 1, flexBasis: 0, minWidth: 100, gap: 4 }}>
      <Text style={text.sub} numberOfLines={1} maxFontSizeMultiplier={1.2} adjustsFontSizeToFit minimumFontScale={0.75}>{label}</Text>
      <TextInput
        ref={inputRef}
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        keyboardAppearance={scheme}
        {...props}
        style={[styles.input, { borderColor: c.line, backgroundColor: c.bg, color: c.text, fontFamily: big ? 'Saira-Medium' : 'BeVietnamPro-Regular', fontSize: big ? 24 : 16 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({ input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14 } });

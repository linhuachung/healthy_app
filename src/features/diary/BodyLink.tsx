// Lối vào màn Cân nặng và số đo.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '../../i18n/LangContext';
import { Icon } from '../../ui/icons';
import { useTheme } from '../../ui/theme';

export function BodyLink({ weight, onPress }: { weight?: number; onPress: () => void }) {
  const { c, text } = useTheme();
  const t = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t.body.title} onPress={onPress} style={({ pressed }) => [styles.link, { backgroundColor: c.surface }, pressed && { opacity: 0.6 }]}>
      <View style={{ flex: 1 }}>
        <Text style={text.name}>{t.body.title}</Text>
        <Text style={text.sub}>{weight === undefined ? t.body.entry : t.body.entryWeight(t.fmt(weight))}</Text>
      </View>
      <View style={{ transform: [{ rotate: '180deg' }] }}>
        <Icon name="back" tint={c.muted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { marginHorizontal: 12, marginTop: 8, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 },
});

// Một món trong màn kết quả: số liệu, chip xác nhận khi không chắc, nút tính lại.
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Dish } from '../../domain/meals/types.ts';
import { useT } from '../../i18n/LangContext';
import { Button, Chip, Notice } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { useTheme } from '../../ui/theme';

export function DishCard({
  dish: d,
  loading,
  suggestions,
  onEdit,
  onConfirm,
  onRename,
  onRetry,
}: {
  dish: Dish;
  loading: boolean;
  suggestions: string[];
  onEdit: () => void;
  onConfirm: () => void;
  onRename: (name: string) => void;
  onRetry: () => void;
}) {
  const { c, text, num } = useTheme();
  const t = useT();
  return (
    <View style={[styles.dish, { backgroundColor: c.surface }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t.meal.edit(d.name)} onPress={() => onEdit()} style={({ pressed }) => [{ flexDirection: 'row', gap: 10, alignItems: 'center' }, pressed && { opacity: 0.6 }]}>
        <Text style={[text.name, { flex: 1 }]}>{d.name}</Text>
        {loading ? (
          <ActivityIndicator color={c.text} />
        ) : (
          <Text style={num(22)}>
            {d.stale ? '?' : t.fmt(d.kcal)}
            <Text style={{ fontFamily: 'Saira-Light', fontSize: 13, color: c.muted }}> kcal</Text>
          </Text>
        )}
        <Icon name="edit" size={18} tint={c.muted} />
      </Pressable>
      <Pressable onPress={() => onEdit()} style={({ pressed }) => [pressed && { opacity: 0.6 }]}>
        <Text style={text.sub} numberOfLines={1}>
          {t.meal.about(t.method[d.method] ?? d.method, t.fmt(d.grams))}
          {d.ingredients.length ? `: ${d.ingredients.join(', ')}` : ''}
        </Text>
        <View style={styles.macros}>
          {(
            [
              [t.protein, d.protein],
              [t.carbs, d.carbs],
              [t.fat, d.fat],
            ] as const
          ).map(([name, grams], i) => (
            <View key={name} style={styles.legend}>
              {i === 0 ? <View style={[styles.key, { backgroundColor: c.protein }]} /> : null}
              <Text style={text.sub}>
                {name} <Text style={{ fontFamily: 'Saira-Medium', fontSize: 15, color: c.text }}>{t.fmt(grams)} g</Text>
              </Text>
            </View>
          ))}
        </View>
      </Pressable>
      {d.unsure ? (
        <View style={{ gap: 8, marginTop: 4 }}>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            <Icon name="warn" size={15} tint={c.warn} stroke={2} />
            <Text style={[text.sub, { color: c.warn }]}>{t.meal.unsure}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <Chip label={t.meal.correct} on onPress={() => onConfirm()} />
            {suggestions
              .slice(0, 3)
              .map((name) => (
                <Chip key={name} label={name} onPress={() => onRename(name)} />
              ))}
          </ScrollView>
        </View>
      ) : null}
      {d.stale && !loading ? (
        <View style={{ gap: 8, marginTop: 8 }}>
          <Notice>{t.meal.stale}</Notice>
          <Button label={t.meal.recalculate} kind="ghost" onPress={() => onRetry()} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  key: { width: 8, height: 8, borderRadius: 2 },
  dish: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10 },
  macros: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16 },
  chips: { gap: 8 },
});

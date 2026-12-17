// Bữa hôm nay và 14 ngày trước.
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { totals } from '../../domain/meals/nutrition.ts';
import type { Meal } from '../../domain/meals/types.ts';
import { useT } from '../../i18n/LangContext';
import { useTheme } from '../../ui/theme';

export function DiaryList({ todays, earlier, empty, onOpen }: { todays: Meal[]; earlier: [string, Meal[]][]; empty: boolean; onOpen: (id: string) => void }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const sum = totals(todays.flatMap((m) => m.dishes));

  const row = (meal: Meal) => {
    const sums = totals(meal.dishes);
    return (
      <Pressable key={meal.id} accessibilityRole="button" onPress={() => onOpen(meal.id)} style={({ pressed }) => [styles.meal, { borderTopColor: c.line }, pressed && { opacity: 0.6 }]}>
        {meal.thumb ? <Image source={{ uri: meal.thumb }} style={styles.thumb} /> : <View style={[styles.thumb, { backgroundColor: c.raised }]} />}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={text.bold} numberOfLines={1}>
            {meal.dishes.filter((d) => !d.removed).map((d) => d.name).join(', ') || t.today_.noDish}
          </Text>
          <Text style={text.sub}>
            {t.today_.mealMeta(t.clock(meal.createdAt), t.fmt(Math.round(sums.protein)))}
          </Text>
        </View>
        <Text style={num(22)}>{t.fmt(sums.kcal)}</Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.pad, { marginTop: 16 }]}>
      <View style={[styles.between, { minHeight: 30 }]}>
        <Text style={text.heading}>{t.today_.meals}</Text>
        {todays.length ? <Text style={text.sub}>{t.fmt(sum.kcal)} kcal</Text> : null}
      </View>
      {todays.length ? (
        todays.map(row)
      ) : (
        <Text style={text.sub}>
          {empty ? t.today_.nothingYet : t.today_.nothingToday} {t.today_.addFirst}
        </Text>
      )}

      {earlier.map(([day, list]) => {
        const sums = totals(list.flatMap((m) => m.dishes));
        return (
          <View key={day} style={{ marginTop: 16 }}>
            <View style={[styles.between, { minHeight: 30 }]}>
              <Text style={text.heading}>{t.day(new Date(list[0].createdAt))}</Text>
              <Text style={text.sub}>{t.today_.dayTotal(t.fmt(sums.kcal), t.fmt(Math.round(sums.protein)))}</Text>
            </View>
            {list.map(row)}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 24 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  meal: { flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 68, borderTopWidth: 1 },
  thumb: { width: 48, height: 48, borderRadius: 12 },
});

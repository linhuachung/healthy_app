// Phần đầu màn kết quả: tổng của bữa và chỗ đứng trong mục tiêu ngày.
import { StyleSheet, Text, View } from 'react-native';
import { totals } from '../../domain/meals/nutrition.ts';
import type { Dish, Nutrition } from '../../domain/meals/types.ts';
import { useT } from '../../i18n/LangContext';
import { Segments } from '../../ui/Segments';
import { useTheme } from '../../ui/theme';

export function MealHeader({ dishes, before, kcalTarget, proteinTarget }: { dishes: Dish[]; before: Nutrition; kcalTarget: number; proteinTarget: number }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const visible = dishes.filter((d) => !d.removed);
  const sum = totals(dishes);
  const pending = visible.filter((d) => d.stale).length;
  const unsure = visible.filter((d) => d.unsure).length;
  const share = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
  return (
    <View style={styles.pad}>
      <View style={[styles.between, { alignItems: 'flex-end', flexWrap: 'wrap' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
          {/* Từ 1.000 kcal thì thu nhỏ để ba cột bên phải còn đủ chỗ. */}
          <Text style={num(sum.kcal >= 1000 ? 46 : 60, c.text, true)}>{t.fmt(sum.kcal)}</Text>
          <Text style={[text.sub, { fontSize: 18 }]}>kcal</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 12, paddingBottom: sum.kcal >= 1000 ? 4 : 10, marginLeft: 'auto' }}>
          {(
            [
              [t.protein, sum.protein],
              [t.carbs, sum.carbs],
              [t.fat, sum.fat],
            ] as const
          ).map(([label, value]) => (
            <View key={label} style={{ alignItems: 'flex-end' }}>
              <Text style={num(22)}>
                {t.fmt(value)}
                <Text style={{ fontFamily: 'Saira-Light', fontSize: 13, color: c.muted }}> g</Text>
              </Text>
              <Text style={text.caption}>{label}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={{ gap: 5, marginTop: 4 }}>
        <Segments value={before.kcal + sum.kcal} prev={before.kcal} cells={78} per={kcalTarget / 78} height={20} gap={2} hi={c.energy} lo={c.energyPrev} />
        <Segments value={before.protein + sum.protein} prev={before.protein} cells={Math.ceil(proteinTarget / 5)} per={5} height={8} hi={c.protein} lo={c.proteinPrev} />
      </View>
      <View style={[styles.between, { marginTop: 6 }]}>
        <View style={styles.legend}>
          <View style={[styles.key, { backgroundColor: c.energy }]} />
          <View style={[styles.key, { backgroundColor: c.protein }]} />
          <Text style={text.caption}>
            {t.meal.thisMeal(share(sum.kcal, kcalTarget), share(sum.protein, proteinTarget))}
          </Text>
        </View>
        {before.kcal ? (
          <View style={styles.legend}>
            <View style={[styles.key, { backgroundColor: c.energyPrev }]} />
            <View style={[styles.key, { backgroundColor: c.proteinPrev }]} />
            <Text style={text.caption}>{t.meal.before}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[text.sub, { marginTop: 12 }]}>
        {visible.length ? t.meal.saved : t.meal.empty}
      </Text>
      {unsure ? <Text style={[text.bold, { color: c.warn }]}>{t.meal.needCheck(unsure)}</Text> : null}
      {pending ? <Text style={[text.sub, { color: c.warn }]}>{t.meal.pending(pending)}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 24 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  key: { width: 8, height: 8, borderRadius: 2 },
});

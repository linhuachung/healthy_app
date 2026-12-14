import { useEffect, useState, type ReactNode } from 'react';
import { AppState, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { latest, type BodyEntry } from '../body';
import { useT } from '../i18n';
import { Icon } from '../icons';
import { accuracy, dayKey, totals } from '../logic';
import { useTheme } from '../theme';
import type { Meal, Settings } from '../types';
import { DayDial, Segments } from '../viz';
import { clock } from './MealScreen';
import { Suggestions } from './Suggestions';

export function Today({
  meals,
  settings,
  body,
  top,
  onOpen,
  onSettings,
  onBody,
  onAdd,
}: {
  meals: Meal[];
  settings: Settings;
  body: BodyEntry[];
  top?: ReactNode;
  onOpen: (id: string) => void;
  onSettings: () => void;
  onBody: () => void;
  onAdd: (meal: Meal) => void;
}) {
  const { c, text, num } = useTheme();
  const t = useT();
  // Mở lại app sau nửa đêm thì "Hôm nay" phải là ngày mới.
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setNow(Date.now()));
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);

  const today = dayKey(now);
  const days = new Map<string, Meal[]>();
  for (const meal of meals) {
    const key = dayKey(meal.createdAt);
    days.set(key, [...(days.get(key) ?? []), meal]);
  }
  const todays = days.get(today) ?? [];
  const earlier = [...days.entries()].filter(([day]) => day !== today).slice(0, 14);
  const sum = totals(todays.flatMap((m) => m.dishes));
  const proteinLeft = Math.round(settings.proteinTarget - sum.protein);
  const score = accuracy(meals);
  const percent = score.total ? Math.floor((score.correct / score.total) * 100) : 0;
  const date = new Date(now);
  const weight = latest(body, 'weightKg');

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
            {t.today_.mealMeta(clock(meal.createdAt), t.fmt(Math.round(sums.protein)))}
          </Text>
        </View>
        <Text style={num(22)}>{t.fmt(sums.kcal)}</Text>
      </Pressable>
    );
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={[styles.header, styles.pad]}>
        <View style={{ flex: 1 }}>
          <Text style={text.title}>{t.today_.title}</Text>
          <Text style={text.sub}>
            {t.today(date)}
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={t.today_.changeGoal} onPress={onSettings} hitSlop={8} style={({ pressed }) => [styles.goal, { borderColor: c.line }, pressed && { opacity: 0.6 }]}>
          <Text style={[text.sub, { color: c.text }]}>{t.today_.goalChip(t.goal[settings.goal])}</Text>
        </Pressable>
      </View>
      {top ? <View style={[styles.pad, { marginTop: 8, gap: 8 }]}>{top}</View> : null}

      <View style={{ marginTop: 4 }}>
        <DayDial meals={todays} target={settings.kcalTarget} />
      </View>

      <View style={[styles.pad, { gap: 4, marginTop: 4 }]}>
        <View style={styles.between}>
          <Text style={text.heading}>{t.protein}</Text>
          <Text style={num(28)}>
            {t.fmt(Math.round(sum.protein))}
            <Text style={{ fontFamily: 'Saira-Light', fontSize: 18, color: c.muted }}> / {t.fmt(settings.proteinTarget)} g</Text>
          </Text>
        </View>
        <Segments value={sum.protein} cells={Math.ceil(settings.proteinTarget / 5)} per={5} height={20} hi={c.protein} />
        <View style={styles.between}>
          <Text style={text.sub}>{proteinLeft > 0 ? t.today_.proteinLeft(t.fmt(proteinLeft)) : t.today_.proteinDone}</Text>
          <Text style={text.sub}>{t.today_.perCell}</Text>
        </View>
      </View>

      <View style={[styles.pad, { marginTop: 8 }]}>
        <Suggestions meals={meals} kcalLeft={Math.round(settings.kcalTarget - sum.kcal)} proteinLeft={settings.proteinTarget - sum.protein} onAdd={onAdd} />
      </View>

      <View style={[styles.accuracy, { backgroundColor: c.surface }]}>
        {score.total ? (
          <>
            <View style={styles.between}>
              <Text style={text.name}>{t.today_.accuracy(percent)}</Text>
              <Text style={text.sub}>{t.today_.accuracyGoal}</Text>
            </View>
            <View style={{ height: 16, justifyContent: 'center' }}>
              <View style={{ height: 6, borderRadius: 3, backgroundColor: c.off, overflow: 'hidden' }}>
                <View style={{ width: `${percent}%`, height: 6, backgroundColor: c.text }} />
              </View>
              <View style={{ position: 'absolute', left: '96%', width: 3, height: 16, marginLeft: -1.5, backgroundColor: c.good }} />
            </View>
            <Text style={text.sub}>
              {t.today_.accuracyDetail(score.correct, score.total)}
            </Text>
          </>
        ) : (
          <Text style={text.sub}>{t.today_.accuracyEmpty}</Text>
        )}
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel={t.body.title} onPress={onBody} style={({ pressed }) => [styles.accuracy, styles.body, { backgroundColor: c.surface }, pressed && { opacity: 0.6 }]}>
        <View style={{ flex: 1 }}>
          <Text style={text.name}>{t.body.title}</Text>
          <Text style={text.sub}>{weight === undefined ? t.body.entry : t.body.entryWeight(t.fmt(weight))}</Text>
        </View>
        <View style={{ transform: [{ rotate: '180deg' }] }}>
          <Icon name="back" tint={c.muted} />
        </View>
      </Pressable>

      <View style={[styles.pad, { marginTop: 16 }]}>
        <View style={[styles.between, { minHeight: 30 }]}>
          <Text style={text.heading}>{t.today_.meals}</Text>
          {todays.length ? <Text style={text.sub}>{t.fmt(sum.kcal)} kcal</Text> : null}
        </View>
        {todays.length ? (
          todays.map(row)
        ) : (
          <Text style={text.sub}>
            {meals.length ? t.today_.nothingToday : t.today_.nothingYet} {t.today_.addFirst}
          </Text>
        )}

        {earlier.map(([day, list]) => {
          const sums = totals(list.flatMap((m) => m.dishes));
          return (
            <View key={day} style={{ marginTop: 16 }}>
              <View style={[styles.between, { minHeight: 30 }]}>
                <Text style={text.heading}>{t.day(new Date(list[0].createdAt))}</Text>
                <Text style={text.sub}>
                  {t.today_.dayTotal(t.fmt(sums.kcal), t.fmt(Math.round(sums.protein)))}
                </Text>
              </View>
              {list.map(row)}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 6 },
  pad: { paddingHorizontal: 24 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  goal: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  accuracy: { marginHorizontal: 12, marginTop: 8, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 10, gap: 4 },
  body: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 },
  meal: { flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 68, borderTopWidth: 1 },
  thumb: { width: 48, height: 48, borderRadius: 12 },
});

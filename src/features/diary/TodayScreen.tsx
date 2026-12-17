// Tab Nhật ký: đồng hồ calo, protein, gợi ý, độ đúng, cân nặng, danh sách bữa.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { latest, type BodyEntry } from '../../domain/body/body.ts';
import { earlierDays, groupByDay } from '../../domain/meals/meals.ts';
import { totals } from '../../domain/meals/nutrition.ts';
import type { Meal } from '../../domain/meals/types.ts';
import type { Settings } from '../../domain/settings/settings.ts';
import { dayKey } from '../../domain/shared/dates.ts';
import { useT } from '../../i18n/LangContext';
import { useNow } from '../../ui/hooks/useNow';
import { Segments } from '../../ui/Segments';
import { useTheme } from '../../ui/theme';
import { AccuracyCard } from './AccuracyCard';
import { BodyLink } from './BodyLink';
import { DayDial } from './DayDial';
import { DiaryList } from './DiaryList';
import { Suggestions } from './Suggestions';

export function TodayScreen({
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
  const [now] = useNow(60_000, { refreshOnForeground: true });

  const today = dayKey(now);
  const days = groupByDay(meals);
  const todays = days.get(today) ?? [];
  const earlier = earlierDays(meals, now);
  const sum = totals(todays.flatMap((m) => m.dishes));
  const proteinLeft = Math.round(settings.proteinTarget - sum.protein);
  const date = new Date(now);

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

      <AccuracyCard meals={meals} />
      <BodyLink weight={latest(body, 'weightKg')} onPress={onBody} />
      <DiaryList todays={todays} earlier={earlier} empty={!meals.length} onOpen={onOpen} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 6 },
  pad: { paddingHorizontal: 24 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  goal: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
});

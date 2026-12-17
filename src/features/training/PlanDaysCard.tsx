// Các buổi khác trong lịch, mở ra xem và tập.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { PlanDay } from '../../domain/training/types.ts';
import { useT } from '../../i18n/LangContext';
import { Button, Card } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { ExerciseList } from './ExerciseList';
import { dayTitle } from './format.ts';

export function PlanDaysCard({ plan, canStart, onStart, preview, onPreview }: { plan: PlanDay[]; canStart: boolean; onStart: (day: PlanDay) => void; preview: string | null; onPreview: (id: string | null) => void }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const planIds = plan.map((d) => d.id);
  return (
    <Card>
      <Text style={text.name}>{t.train.others}</Text>
      {plan.map((day) => (
        <View key={day.id}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: preview === day.id }}
            onPress={() => onPreview(preview === day.id ? null : day.id)}
            style={[styles.between, styles.line, { borderTopColor: c.line, minHeight: 48 }]}
          >
            <Text style={[text.bold, { flex: 1 }]}>{dayTitle(t, day.id, planIds)}</Text>
            <Text style={num(18, c.muted)}>{t.train.sets(day.items.reduce((n, x) => n + x.sets, 0))}</Text>
          </Pressable>
          {preview === day.id ? (
            <View style={{ paddingLeft: 12, paddingBottom: 8 }}>
              <ExerciseList day={day} />
              {canStart ? <Button kind="ghost" label={t.train.startThis} onPress={() => onStart(day)} /> : null}
            </View>
          ) : null}
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  line: { borderTopWidth: 1, paddingVertical: 6 },
});

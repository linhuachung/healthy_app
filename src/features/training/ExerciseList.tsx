import { StyleSheet, Text, View } from 'react-native';
import { exercise } from '../../domain/training/exercises.ts';
import type { PlanDay } from '../../domain/training/types.ts';
import { useT } from '../../i18n/LangContext';
import { useTheme } from '../../ui/theme';
import { exerciseName } from './format.ts';

export function ExerciseList({ day }: { day: PlanDay }) {
  const { c, text } = useTheme();
  const t = useT();
  return (
    <>
      {day.items.map((item) => (
        <View key={item.base} style={[styles.row, { borderTopColor: c.line }]}>
          <Text style={[text.body, { flex: 1 }]}>{exerciseName(t, item.id)}</Text>
          <Text style={text.sub}>{t.train.target(item.sets, item.min, item.max, exercise(item.id).kind === 'time')}</Text>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, borderTopWidth: 1, paddingVertical: 6 },
});

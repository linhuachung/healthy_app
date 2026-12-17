// Đổi mục tiêu, số buổi, chỗ tập.
import { StyleSheet, Text, View } from 'react-native';
import type { Goal } from '../../domain/shared/goal.ts';
import type { Days, Place, Training } from '../../domain/training/types.ts';
import { useT } from '../../i18n/LangContext';
import { Card, Chip } from '../../ui/components';
import { useTheme } from '../../ui/theme';

const DAYS: Days[] = [3, 4, 5, 6];
const PLACES: Place[] = ['gym', 'home'];

export function PlanEditor({ goal, days, place, onChange }: { goal: Goal; days: Days; place: Place; onChange: (patch: (t: Training) => Training) => void }) {
  const { text } = useTheme();
  const t = useT();
  return (
    <Card>
      <Text style={text.name}>{t.train.goal}</Text>
      <View style={styles.row}>
        {(Object.keys(t.goal) as Goal[]).map((g) => (
          <Chip key={g} label={t.goal[g]} on={goal === g} onPress={() => onChange((all) => ({ ...all, goal: g }))} />
        ))}
      </View>
      <Text style={text.name}>{t.train.days}</Text>
      <View style={styles.row}>
        {DAYS.map((n) => (
          <Chip key={n} label={t.train.daysChip(n)} on={days === n} onPress={() => onChange((all) => ({ ...all, days: n }))} />
        ))}
      </View>
      <Text style={text.name}>{t.train.place}</Text>
      <View style={styles.row}>
        {PLACES.map((p) => (
          <Chip key={p} label={t.train.places[p]} on={place === p} onPress={() => onChange((all) => ({ ...all, place: p }))} />
        ))}
      </View>
      {place === 'home' ? <Text style={text.sub}>{t.train.homeNote}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
});

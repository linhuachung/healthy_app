// Tiến độ tuần này: số buổi và phút cardio.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Goal } from '../../domain/shared/goal.ts';
import { parseAmount } from '../../domain/shared/numbers.ts';
import { addCardio, MAX_CARDIO, undoCardio, weekSummary } from '../../domain/training/log.ts';
import { CARDIO } from '../../domain/training/plan.ts';
import type { Training } from '../../domain/training/types.ts';
import { useT } from '../../i18n/LangContext';
import { Button, Card, Chip, Field } from '../../ui/components';
import { Segments } from '../../ui/Segments';
import { useTheme } from '../../ui/theme';

export function WeekCard({ training, goal, onChange }: { training: Training; goal: Goal; onChange: (patch: (t: Training) => Training) => void }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const { days } = training;
  const week = weekSummary(training, Date.now());
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const parsed = parseAmount(input, MAX_CARDIO);
  const minutes = Math.round(parsed.value);
  const wrong = parsed.error !== 'empty' && minutes < 1;

  function logTyped() {
    onChange((all) => addCardio(all, minutes, Date.now()));
    setInput('');
    setTyping(false);
  }
  return (
    <Card>
      <View style={styles.between}>
        <Text style={text.name}>{t.train.week}</Text>
        <Text style={num(22)}>{t.train.weekSessions(week.sessions, days)}</Text>
      </View>
      <Segments value={week.sessions} cells={days} per={1} height={14} hi={c.text} />
      <View style={[styles.between, { marginTop: 4 }]}>
        <Text style={text.name}>{t.train.cardio}</Text>
        <Text style={num(22)}>{t.train.cardioMinutes(t.fmt(week.minutes), t.fmt(CARDIO[goal]))}</Text>
      </View>
      <Segments value={week.minutes} cells={Math.ceil(CARDIO[goal] / 10)} per={10} height={14} hi={c.text} />
      <Text style={text.sub}>{t.train.cardioNote}</Text>
      <View style={styles.row}>
        {[10, 20, 30].map((m) => (
          <Chip key={m} label={t.train.addMinutes(m)} onPress={() => onChange((all) => addCardio(all, m, Date.now()))} />
        ))}
        <Chip label={t.train.otherMinutes} on={typing} onPress={() => setTyping(!typing)} />
        {week.cardio.length ? <Button kind="link" label={t.train.undoCardio} onPress={() => onChange(undoCardio)} /> : null}
      </View>
      {typing ? (
        <View style={[styles.row, { flexWrap: 'nowrap', alignItems: 'flex-end' }]}>
          <Field label={t.train.minutesField} value={input} onChangeText={setInput} keyboardType="number-pad" />
          <Button label={t.train.logMinutes} disabled={minutes < 1} onPress={logTyped} />
        </View>
      ) : null}
      {typing && wrong ? <Text style={[text.sub, { color: c.bad }]}>{t.train.minutesWrong(t.fmt(MAX_CARDIO))}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
});

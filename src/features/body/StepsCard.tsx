// Bước chân 7 ngày.
import { StyleSheet, Text, View } from 'react-native';
import { errorText } from '../../i18n/index.ts';
import { useT } from '../../i18n/LangContext';
import type { DaySteps } from '../../services/ports.ts';
import { Button, Card, Notice } from '../../ui/components';
import { useTheme } from '../../ui/theme';

export function StepsCard({ steps, error, onSync }: { steps: DaySteps[] | null; error: string; onSync: () => void }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const most = Math.max(1, ...(steps ?? []).map((s) => s.steps));
  return (
    <Card>
      <Text style={text.name}>{t.body.steps}</Text>
      {steps && !steps.some((day) => day.steps > 0) ? (
        <>
          <Text style={text.body}>{t.body.stepsEmpty}</Text>
          <Button label={t.body.showSteps} kind="ghost" onPress={onSync} />
        </>
      ) : steps ? (
        <>
          <Text style={num(40, c.text, true)}>{t.fmt(steps[steps.length - 1].steps)}</Text>
          {steps.map((day) => (
            <View key={day.at} style={[styles.row, { flexWrap: 'nowrap' }]}>
              <Text style={[text.caption, { width: 72 }]}>{t.day(new Date(day.at)).slice(0, 5)}</Text>
              <View style={{ flex: 1, height: 10, borderRadius: 3, backgroundColor: c.off }}>
                <View style={{ width: `${(day.steps / most) * 100}%`, height: 10, borderRadius: 3, backgroundColor: c.text }} />
              </View>
              <Text style={[text.caption, { width: 52, textAlign: 'right' }]}>{t.fmt(day.steps)}</Text>
            </View>
          ))}
        </>
      ) : (
        <Button label={t.body.showSteps} kind="ghost" onPress={onSync} />
      )}
      {error ? <Notice>{errorText(t, error)}</Notice> : null}
      <Text style={text.caption}>{t.body.stepsNote}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' } });

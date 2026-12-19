// Cân nặng, số đo, bước chân.
import { useState, type Dispatch, type SetStateAction } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { badMeasures, hasMeasure, latest, MEASURES, removeEntry, pace, parseMeasureDraft, record, weeklyChange, type BodyEntry, type Measure } from '../../domain/body/body.ts';
import type { Settings } from '../../domain/settings/settings.ts';
import { retargetFromWeight } from '../../domain/settings/targets.ts';
import { useT } from '../../i18n/LangContext';
import { useServices } from '../../services/ServicesContext';
import { Button, Card, Field, IconButton, Notice } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { BodyHistory } from './BodyHistory';
import { StepsCard } from './StepsCard';
import { useHealthSync } from './useHealthSync';
import { WeightChart } from './WeightChart';

export function BodyScreen({
  entries,
  settings,
  onChange,
  onSettings,
  onBack,
}: {
  entries: BodyEntry[];
  settings: Settings;
  onChange: Dispatch<SetStateAction<BodyEntry[]>>;
  onSettings: (next: Settings) => void;
  onBack: () => void;
}) {
  const { c, text, num } = useTheme();
  const t = useT();
  const { health, haptics } = useServices();
  const [draft, setDraft] = useState<Partial<Record<Measure, string>>>({});
  const [wrong, setWrong] = useState<ReturnType<typeof badMeasures>>([]);
  const sync = useHealthSync(onChange);

  const weight = latest(entries, 'weightKg');
  const change = weeklyChange(entries, Date.now());
  const filled = MEASURES.filter((k) => draft[k]?.trim());
  const profile = settings.profile;
  const outdated = weight !== undefined && profile !== undefined && Math.abs(weight - profile.weightKg) >= 1;

  function save() {
    const values = parseMeasureDraft(draft);
    if (!values) return setWrong(badMeasures(draft));
    haptics.success();
    setWrong([]);
    setDraft({});
    const now = Date.now();
    onChange((all) => record(all, values, now));
    // Chưa kết nối hoặc chưa cho quyền thì chỉ lưu trong app.
    if (values.weightKg !== undefined) health.saveWeight(values.weightKg, now).catch(() => {});
  }

  function retarget() {
    const next = weight === undefined ? null : retargetFromWeight(settings, weight);
    if (!next) return;
    haptics.success();
    onSettings(next);
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={styles.header}>
        <IconButton icon="back" label={t.meal.back} onPress={onBack} />
        <Text style={[text.title, { flex: 1, flexShrink: 1 }]}>{t.body.title}</Text>
      </View>

      <Card>
        {weight !== undefined ? (
          <Text style={num(48, c.text, true)}>
            {t.fmt(weight)}
            <Text style={{ fontSize: 18, color: c.muted }}> kg</Text>
          </Text>
        ) : (
          <Text style={text.body}>{t.body.empty}</Text>
        )}
        {change !== null && weight !== undefined ? (
          <Text style={text.body}>
            {t.body.rate(change, t.fmt(Math.abs(change)))} {t.body.pace[settings.goal === 'maintain' ? 'lean' : settings.goal][pace(settings.goal, change, weight)]}
          </Text>
        ) : weight !== undefined ? (
          <Text style={text.sub}>{t.body.needMore}</Text>
        ) : null}
        <WeightChart entries={entries} />
        {outdated ? <Button label={t.body.retarget(t.fmt(weight))} kind="ghost" onPress={retarget} /> : null}
      </Card>

      <Card>
        <Text style={text.name}>{t.body.today}</Text>
        <View style={styles.row}>
          {MEASURES.map((key) => (
            <Field key={key} label={t.body.measures[key]} value={draft[key] ?? ''} onChangeText={(v) => setDraft({ ...draft, [key]: v })} keyboardType="decimal-pad" />
          ))}
        </View>
        {wrong.length ? <Notice tone="bad">{wrong.map((w) => t.body.wrong(t.body.measures[w.key], t.fmt(w.min), t.fmt(w.max))).join('\n')}</Notice> : null}
        <Button label={t.body.save} disabled={!filled.length} onPress={save} />
        <Text style={text.sub}>{t.body.tip}</Text>
      </Card>

      <StepsCard steps={sync.steps} error={sync.error} onSync={sync.sync} />

      {entries.some(hasMeasure) ? <BodyHistory entries={entries} onRemove={(at) => onChange((all) => removeEntry(all, at))} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 32, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
});

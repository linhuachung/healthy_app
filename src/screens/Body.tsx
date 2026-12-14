// Cân nặng, số đo, bước chân.
import { useState, type Dispatch, type SetStateAction } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { inRange, latest, MEASURES, mergeWeights, pace, record, weeklyChange, type BodyEntry, type Measure } from '../body';
import { health } from '../device/health';
import type { DaySteps } from '../device/healthTypes';
import { haptic } from '../haptic';
import { errorText, useT } from '../i18n';
import { parseNumber, suggestTargets } from '../logic';
import { useTheme } from '../theme';
import type { Settings } from '../types';
import { Button, Card, Field, IconButton, Notice } from '../ui';

function Chart({ entries }: { entries: BodyEntry[] }) {
  const { c, text } = useTheme();
  const t = useT();
  const points = entries.filter((e) => e.weightKg !== undefined && Date.now() - e.at <= 90 * 86_400_000).reverse();
  if (points.length < 2) return <Text style={text.sub}>{t.body.chartEmpty}</Text>;
  const weights = points.map((p) => p.weightKg as number);
  const low = Math.min(...weights) - 0.5;
  const high = Math.max(...weights) + 0.5;
  const first = points[0].at;
  const span = Math.max(1, points[points.length - 1].at - first);
  const xy = points.map((p) => [6 + ((p.at - first) / span) * 328, 6 + ((high - (p.weightKg as number)) / (high - low)) * 108]);
  return (
    <View accessible accessibilityLabel={t.body.chartLabel(t.fmt(weights[0]), t.fmt(weights[weights.length - 1]))}>
      <View style={styles.between}>
        <Text style={text.caption}>{t.fmt(Math.max(...weights))} kg</Text>
        <Text style={text.caption}>{t.body.range}</Text>
      </View>
      <Svg width="100%" height={120} viewBox="0 0 340 120" preserveAspectRatio="none">
        <Polyline points={xy.map((p) => p.join(',')).join(' ')} fill="none" stroke={c.text} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {points.length <= 30 ? xy.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3} fill={c.text} />) : null}
      </Svg>
      <View style={styles.between}>
        <Text style={text.caption}>{t.fmt(Math.min(...weights))} kg</Text>
        <Text style={text.caption}>
          {t.day(new Date(first))} – {t.day(new Date(points[points.length - 1].at))}
        </Text>
      </View>
    </View>
  );
}

export function Body({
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
  const [draft, setDraft] = useState<Partial<Record<Measure, string>>>({});
  const [wrong, setWrong] = useState(false);
  const [removing, setRemoving] = useState(0);
  const [steps, setSteps] = useState<DaySteps[] | null>(null);
  const [stepError, setStepError] = useState('');

  const weight = latest(entries, 'weightKg');
  const change = weeklyChange(entries, Date.now());
  const filled = MEASURES.filter((k) => draft[k]?.trim());
  const profile = settings.profile;
  const outdated = weight !== undefined && profile !== undefined && Math.abs(weight - profile.weightKg) >= 1;

  function save() {
    const values: Partial<Record<Measure, number>> = {};
    for (const key of filled) {
      const value = parseNumber(draft[key] as string);
      if (!inRange(key, value)) return setWrong(true);
      values[key] = value;
    }
    haptic.success();
    setWrong(false);
    setDraft({});
    const now = Date.now();
    onChange(record(entries, values, now));
    // Chưa kết nối hoặc chưa cho quyền thì chỉ lưu trong app.
    if (values.weightKg !== undefined) health.saveWeight(values.weightKg, now).catch(() => {});
  }

  function retarget() {
    if (!profile || weight === undefined) return;
    const next = { ...profile, weightKg: weight };
    const target = suggestTargets(next, settings.goal);
    haptic.success();
    onSettings({ ...settings, profile: next, kcalTarget: target.kcal, proteinTarget: target.protein });
  }

  async function sync() {
    setStepError('');
    try {
      await health.connect();
      setSteps(await health.weekOfSteps());
      const samples = await health.weights();
      onChange((all) => mergeWeights(all, samples));
    } catch (e) {
      // Lỗi của thư viện là câu tiếng Anh kỹ thuật, đổi về mã của app.
      const code = e instanceof Error ? e.message : '';
      setStepError(code === 'health_denied' ? code : 'health_unavailable');
    }
  }

  const most = Math.max(1, ...(steps ?? []).map((s) => s.steps));

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={styles.header}>
        <IconButton icon="back" label={t.meal.back} onPress={onBack} />
        <Text style={text.title}>{t.body.title}</Text>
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
        <Chart entries={entries} />
        {outdated ? <Button label={t.body.retarget(t.fmt(weight))} kind="ghost" onPress={retarget} /> : null}
      </Card>

      <Card>
        <Text style={text.name}>{t.body.today}</Text>
        <View style={styles.row}>
          {MEASURES.map((key) => (
            <Field key={key} label={t.body.measures[key]} value={draft[key] ?? ''} onChangeText={(v) => setDraft({ ...draft, [key]: v })} keyboardType="decimal-pad" />
          ))}
        </View>
        {wrong ? <Notice tone="bad">{t.body.wrong}</Notice> : null}
        <Button label={t.body.save} disabled={!filled.length} onPress={save} />
        <Text style={text.sub}>{t.body.tip}</Text>
      </Card>

        <Card>
          <Text style={text.name}>{t.body.steps}</Text>
          {steps ? (
            <>
              <Text style={num(40, c.text, true)}>{t.fmt(steps[steps.length - 1].steps)}</Text>
              {steps.map((day) => (
                <View key={day.at} style={[styles.row, { flexWrap: 'nowrap' }]}>
                  <Text style={[text.caption, { width: 72 }]}>{t.day(new Date(day.at)).slice(0, 6)}</Text>
                  <View style={{ flex: 1, height: 10, borderRadius: 3, backgroundColor: c.off }}>
                    <View style={{ width: `${(day.steps / most) * 100}%`, height: 10, borderRadius: 3, backgroundColor: c.text }} />
                  </View>
                  <Text style={[text.caption, { width: 52, textAlign: 'right' }]}>{t.fmt(day.steps)}</Text>
                </View>
              ))}
            </>
          ) : (
            <Button label={t.body.showSteps} kind="ghost" onPress={sync} />
          )}
          {stepError ? <Notice>{errorText(t, stepError)}</Notice> : null}
          <Text style={text.caption}>{t.body.stepsNote}</Text>
        </Card>

      {entries.length ? (
        <Card>
          <Text style={text.name}>{t.body.history}</Text>
          {entries.slice(0, 30).map((e) => (
            <View key={e.at} style={[styles.entry, { borderTopColor: c.line }]}>
              <View style={{ flex: 1 }}>
                <Text style={text.bold}>{t.day(new Date(e.at))}</Text>
                <Text style={text.sub}>
                  {MEASURES.filter((k) => e[k] !== undefined)
                    .map((k) => `${t.body.measures[k]}: ${t.fmt(e[k] as number)}`)
                    .join(', ')}
                </Text>
              </View>
              <Button
                kind="link"
                label={removing === e.at ? t.body.removeConfirm : t.body.remove}
                onPress={() => {
                  if (removing !== e.at) return setRemoving(e.at);
                  haptic.warning();
                  onChange(entries.filter((x) => x.at !== e.at));
                }}
              />
            </View>
          ))}
        </Card>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 32, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, paddingVertical: 6 },
});

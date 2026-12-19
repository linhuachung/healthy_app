// Mục tiêu calo và đạm: tính từ số đo hoặc tự gõ.
import { useState } from 'react';
import { Text, View } from 'react-native';
import type { Profile, Settings } from '../../domain/settings/settings.ts';
import { GOAL_KCAL, isProfileComplete, manualTargetsPatch, MAX_TARGET, parseTarget, profileFromForm, profileMissing, suggestTargets, type TargetNote } from '../../domain/settings/targets.ts';
import type { Goal } from '../../domain/shared/goal.ts';
import { useT } from '../../i18n/LangContext';
import { Button, Card, Chip, Field, Notice } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { styles } from './styles';

const ACTIVITY = [1.2, 1.375, 1.55, 1.725] as const;

export function GoalCard({
  settings,
  weightHint,
  onChange,
}: {
  settings: Settings;
  /** Lần cân mới nhất: điền sẵn khi chưa có hồ sơ. */
  weightHint?: number;
  onChange: (s: Settings) => void;
}) {
  const { c, text } = useTheme();
  const t = useT();
  const p = settings.profile;
  // Chưa có hồ sơ thì không chọn sẵn giới tính và mức vận động: quên đổi là lệch cả trăm kcal.
  const [sex, setSex] = useState<Profile['sex'] | undefined>(p?.sex);
  const [age, setAge] = useState(p ? String(p.age) : '');
  const [height, setHeight] = useState(p ? String(p.heightCm) : '');
  // Chưa gõ thì theo lần cân mới nhất, kể cả khi cân sau lúc màn này đã mở.
  const [typedWeight, setWeight] = useState(p ? String(p.weightKg) : undefined);
  const weight = typedWeight ?? String(weightHint ?? '');
  const [activity, setActivity] = useState(p?.activity ?? 0);
  const [kcal, setKcal] = useState(String(settings.kcalTarget));
  const [protein, setProtein] = useState(String(settings.proteinTarget));
  const [notes, setNotes] = useState<TargetNote[]>([]);
  const [message, setMessage] = useState('');

  const profile = profileFromForm(sex, activity, age, height, weight);
  const missing = profileMissing(profile);
  const typed = { kcal: parseTarget(kcal, 'kcal'), protein: parseTarget(protein, 'protein') };
  const changed = typed.kcal.value !== settings.kcalTarget || typed.protein.value !== settings.proteinTarget;
  const manual = manualTargetsPatch(settings, profile, kcal, protein);

  function calculate(goal: Goal = settings.goal) {
    if (!isProfileComplete(profile)) return onChange({ ...settings, goal });
    const target = suggestTargets(profile, goal);
    setKcal(String(target.kcal));
    setProtein(String(target.protein));
    setNotes(target.notes);
    const why = t.settings.explain(t.goal[goal], t.fmt(target.maintain), target.kcal - target.maintain, t.fmt(target.kcal), t.fmt(target.perKg), t.fmt(profile.weightKg), t.fmt(target.protein));
    setMessage(goal === 'cut' || goal === 'lean' ? `${why} ${t.settings.explainGain(t.goal.bulk)}` : why);
    onChange({ ...settings, goal, profile, kcalTarget: target.kcal, proteinTarget: target.protein });
  }

  function type(set: (value: string) => void, value: string) {
    set(value);
    setMessage('');
  }

  function saveTyped() {
    if (!manual) return;
    // Hiện đúng số đã lưu: "1.000,5" lưu thành 1001.
    setKcal(String(manual.kcalTarget));
    setProtein(String(manual.proteinTarget));
    setNotes([]);
    setMessage(t.settings.goalSaved);
    onChange(manual);
  }

  return (
    <Card>
      <Text style={text.name}>{t.settings.goal}</Text>
      <View style={styles.row}>
        {(Object.keys(t.goal) as Goal[]).map((g) => (
          <Chip key={g} label={t.goal[g]} on={settings.goal === g} onPress={() => calculate(g)} />
        ))}
      </View>
      <Text style={text.sub}>{t.settings.goalHelp[settings.goal](GOAL_KCAL[settings.goal])}</Text>
      <View style={styles.row}>
        <Chip label={t.settings.male} on={sex === 'male'} onPress={() => setSex('male')} />
        <Chip label={t.settings.female} on={sex === 'female'} onPress={() => setSex('female')} />
      </View>
      <View style={styles.row}>
        <Field label={t.settings.age} value={age} onChangeText={setAge} keyboardType="number-pad" />
        <Field label={t.settings.height} value={height} onChangeText={setHeight} keyboardType="decimal-pad" />
        <Field label={t.settings.weight} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
      </View>
      <View style={styles.row}>
        {ACTIVITY.map((value, i) => (
          <Chip key={value} label={t.settings.activity[i]} on={activity === value} onPress={() => setActivity(value)} />
        ))}
      </View>
      <Text style={text.sub}>{t.settings.activityHelp}</Text>
      <Button label={t.settings.calculate} disabled={missing.length > 0} onPress={() => calculate()} />
      {missing.length ? <Text style={text.sub}>{t.settings.missing(missing.map((key) => t.settings.missingNames[key]).join(', '))}</Text> : null}
      {notes.map((n) => (
        <Notice key={n.key}>{n.key === 'floor' ? t.notes.floor(n.kcal) : t.notes[n.key]}</Notice>
      ))}
      {message ? <Notice tone="ok">{message}</Notice> : null}
      <View style={styles.row}>
        <Field label={t.settings.kcalPerDay} value={kcal} onChangeText={(v) => type(setKcal, v)} keyboardType="number-pad" />
        <Field label={t.settings.proteinPerDay} value={protein} onChangeText={(v) => type(setProtein, v)} keyboardType="number-pad" />
      </View>
      {sex === 'female' ? <Text style={text.sub}>{t.settings.pregnancyNote}</Text> : null}
      {(['kcal', 'protein'] as const).map((key) =>
        typed[key].error ? (
          <Text key={key} style={[text.sub, { color: c.bad }]}>
            {key === 'kcal' ? t.settings.kcalPerDay : t.settings.proteinPerDay}: {typed[key].error === 'tooBig' ? t.editor.typedTooBig(t.fmt(MAX_TARGET[key])) : t.settings.targetInvalid}
          </Text>
        ) : null,
      )}
      {changed ? (
        <Button label={t.settings.saveGoal} disabled={!manual} onPress={saveTyped} />
      ) : null}
      <Text style={text.sub}>{t.settings.formula}</Text>
    </Card>
  );
}

// Mục tiêu calo và đạm: tính từ số đo hoặc tự gõ.
import { useState } from 'react';
import { Text, View } from 'react-native';
import type { Profile, Settings } from '../../domain/settings/settings.ts';
import { isProfileComplete, manualTargetsPatch, MAX_TARGET, parseTarget, profileFromForm, suggestTargets, type TargetNote } from '../../domain/settings/targets.ts';
import type { Goal } from '../../domain/shared/goal.ts';
import { useT } from '../../i18n/LangContext';
import { Button, Card, Chip, Field, Notice } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { styles } from './styles';

const ACTIVITY = [1.2, 1.375, 1.55, 1.725] as const;

export function GoalCard({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const { c, text } = useTheme();
  const t = useT();
  const p = settings.profile;
  const [sex, setSex] = useState<Profile['sex']>(p?.sex ?? 'male');
  const [age, setAge] = useState(p ? String(p.age) : '');
  const [height, setHeight] = useState(p ? String(p.heightCm) : '');
  const [weight, setWeight] = useState(p ? String(p.weightKg) : '');
  const [activity, setActivity] = useState(p?.activity ?? 1.55);
  const [kcal, setKcal] = useState(String(settings.kcalTarget));
  const [protein, setProtein] = useState(String(settings.proteinTarget));
  const [notes, setNotes] = useState<TargetNote[]>([]);

  const profile = profileFromForm(sex, activity, age, height, weight);
  const complete = isProfileComplete(profile);
  const typed = { kcal: parseTarget(kcal, 'kcal'), protein: parseTarget(protein, 'protein') };
  const changed = typed.kcal.value !== settings.kcalTarget || typed.protein.value !== settings.proteinTarget;
  const manual = manualTargetsPatch(settings, profile, kcal, protein);

  function calculate(goal: Goal = settings.goal) {
    if (!complete) return onChange({ ...settings, goal });
    const target = suggestTargets(profile, goal);
    setKcal(String(target.kcal));
    setProtein(String(target.protein));
    setNotes(target.notes);
    onChange({ ...settings, goal, profile, kcalTarget: target.kcal, proteinTarget: target.protein });
  }

  return (
    <Card>
      <Text style={text.name}>{t.settings.goal}</Text>
      <View style={styles.row}>
        {(Object.keys(t.goal) as Goal[]).map((g) => (
          <Chip key={g} label={t.goal[g]} on={settings.goal === g} onPress={() => calculate(g)} />
        ))}
      </View>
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
      <Button label={t.settings.calculate} disabled={!complete} onPress={() => calculate()} />
      {notes.map((n) => (
        <Notice key={n.key}>{n.key === 'floor' ? t.notes.floor(n.kcal) : t.notes[n.key]}</Notice>
      ))}
      <View style={styles.row}>
        <Field label={t.settings.kcalPerDay} value={kcal} onChangeText={setKcal} keyboardType="number-pad" />
        <Field label={t.settings.proteinPerDay} value={protein} onChangeText={setProtein} keyboardType="number-pad" />
      </View>
      {(['kcal', 'protein'] as const).map((key) =>
        typed[key].error ? (
          <Text key={key} style={[text.sub, { color: c.bad }]}>
            {key === 'kcal' ? t.settings.kcalPerDay : t.settings.proteinPerDay}: {typed[key].error === 'tooBig' ? t.editor.typedTooBig(t.fmt(MAX_TARGET[key])) : t.settings.targetInvalid}
          </Text>
        ) : null,
      )}
      {changed ? (
        <Button label={t.settings.saveGoal} disabled={!manual} onPress={() => manual && onChange(manual)} />
        ) : null}
      <Text style={text.sub}>{t.settings.formula}</Text>
    </Card>
  );
}

import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SERVER_URL } from '../config';
import { useT } from '../i18n';
import { parseNumber, suggestTargets, type TargetNote } from '../logic';
import { getAccessCode, getApiKey, getServerUrl, setAccessCode, setApiKey, setServerUrl } from '../secret';
import type { Goal, Profile, Settings as SettingsType } from '../types';
import { useTheme } from '../theme';
import { Button, Card, Chip, Field, Notice } from '../ui';

const ACTIVITY = [1.2, 1.375, 1.55, 1.725] as const;
const THEMES = ['dark', 'light', 'system'] as const;
const LANGUAGES = [
  ['vi', 'Tiếng Việt'],
  ['en', 'English'],
] as const;

export function Settings({ settings, onChange, extra }: { settings: SettingsType; onChange: (s: SettingsType) => void; extra?: ReactNode }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const [key, setKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [server, setServer] = useState(SERVER_URL);
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [hasCode, setHasCode] = useState(false);
  const [badUrl, setBadUrl] = useState(false);
  const p = settings.profile;
  const [sex, setSex] = useState<Profile['sex']>(p?.sex ?? 'male');
  const [age, setAge] = useState(p ? String(p.age) : '');
  const [height, setHeight] = useState(p ? String(p.heightCm) : '');
  const [weight, setWeight] = useState(p ? String(p.weightKg) : '');
  const [activity, setActivity] = useState(p?.activity ?? 1.55);
  const [kcal, setKcal] = useState(String(settings.kcalTarget));
  const [protein, setProtein] = useState(String(settings.proteinTarget));
  const [notes, setNotes] = useState<TargetNote[]>([]);

  useEffect(() => {
    getApiKey().then((k) => setHasKey(Boolean(k)));
    getServerUrl().then(setServer);
    getAccessCode().then((k) => setHasCode(Boolean(k)));
  }, []);

  const profile: Profile = { sex, activity, age: parseNumber(age), heightCm: parseNumber(height), weightKg: parseNumber(weight) };
  const complete = profile.age >= 10 && profile.heightCm >= 100 && profile.weightKg >= 30;

  const changed = Math.round(parseNumber(kcal)) !== settings.kcalTarget || Math.round(parseNumber(protein)) !== settings.proteinTarget;

  function calculate(goal: Goal = settings.goal) {
    if (!complete) return onChange({ ...settings, goal });
    const target = suggestTargets(profile, goal);
    setKcal(String(target.kcal));
    setProtein(String(target.protein));
    setNotes(target.notes);
    onChange({ ...settings, goal, profile, kcalTarget: target.kcal, proteinTarget: target.protein });
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Text style={text.title}>{t.settings.title}</Text>

      <Card>
        <Text style={text.sub}>{t.settings.current}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, alignItems: 'baseline' }}>
          <Text style={num(40, c.text, true)}>
            {t.fmt(settings.kcalTarget)}
            <Text style={{ fontSize: 16, color: c.muted }}> kcal</Text>
          </Text>
          <Text style={num(40, c.text, true)}>
            {t.fmt(settings.proteinTarget)}
            <Text style={{ fontSize: 16, color: c.muted }}> {t.settings.proteinUnit}</Text>
          </Text>
        </View>
      </Card>

      <Card>
        <Text style={text.name}>{t.settings.language}</Text>
        <View style={styles.row}>
          {LANGUAGES.map(([value, label]) => (
            <Chip key={value} label={label} on={(settings.lang ?? 'vi') === value} onPress={() => onChange({ ...settings, lang: value })} />
          ))}
        </View>
        <Text style={text.sub}>{t.settings.languageNote}</Text>
      </Card>

      <Card>
        <Text style={text.name}>{t.settings.theme}</Text>
        <View style={styles.row}>
          {THEMES.map((value) => (
            <Chip key={value} label={t.settings.themes[value]} on={(settings.theme ?? 'dark') === value} onPress={() => onChange({ ...settings, theme: value })} />
          ))}
        </View>
      </Card>

      {SERVER_URL ? null : (
        <Card>
          <Text style={text.name}>{t.settings.serverTitle}</Text>
          <Text style={text.sub}>{server ? t.settings.serverSaved(server) : t.settings.serverHelp}</Text>
          <View style={styles.row}>
            <Field label={t.settings.serverField} value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://…" />
          </View>
          {badUrl ? <Notice tone="bad">{t.errors.bad_server}</Notice> : null}
          <Button
            label={t.settings.saveServer}
            disabled={!url.trim()}
            onPress={async () => {
              const next = url.trim().replace(/\/+$/, '');
              if (!next.startsWith('https://')) return setBadUrl(true);
              setBadUrl(false);
              await setServerUrl(next);
              setServer(next);
              setUrl('');
            }}
          />
          {server ? (
            <Button
              label={t.settings.deleteServer}
              kind="danger"
              onPress={async () => {
                await setServerUrl('');
                setServer('');
              }}
            />
          ) : null}
        </Card>
      )}

      {server ? (
        <Card>
          <Text style={text.name}>{t.settings.codeTitle}</Text>
          <Text style={text.sub}>{hasCode ? t.settings.codeSaved : t.settings.codeHelp}</Text>
          <View style={styles.row}>
            <Field label={t.settings.codeField} value={code} onChangeText={setCode} secureTextEntry autoCapitalize="none" autoCorrect={false} />
          </View>
          <Button
            label={t.settings.saveCode}
            disabled={!code.trim()}
            onPress={async () => {
              await setAccessCode(code.trim());
              setCode('');
              setHasCode(true);
            }}
          />
          {hasCode ? (
            <Button
              label={t.settings.deleteCode}
              kind="danger"
              onPress={async () => {
                await setAccessCode('');
                setHasCode(false);
              }}
            />
          ) : null}
        </Card>
      ) : (
        <Card>
          <Text style={text.name}>{t.settings.keyTitle}</Text>
          <Text style={text.sub}>{hasKey ? t.settings.keySaved : t.settings.keyHelp}</Text>
          <View style={styles.row}>
            <Field label={t.settings.keyField} value={key} onChangeText={setKey} secureTextEntry autoCapitalize="none" autoCorrect={false} placeholder="sk-ant-…" />
          </View>
          <Button
            label={t.settings.saveKey}
            disabled={!key.trim()}
            onPress={async () => {
              await setApiKey(key.trim());
              setKey('');
              setHasKey(true);
            }}
          />
          {hasKey ? (
            <Button
              label={t.settings.deleteKey}
              kind="danger"
              onPress={async () => {
                await setApiKey('');
                setHasKey(false);
              }}
            />
          ) : null}
        </Card>
      )}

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
        {changed ? (
          <Button
            label={t.settings.saveGoal}
            disabled={parseNumber(kcal) <= 0 || parseNumber(protein) <= 0}
            onPress={() => onChange({ ...settings, profile: complete ? profile : settings.profile, kcalTarget: Math.round(parseNumber(kcal)), proteinTarget: Math.round(parseNumber(protein)) })}
          />
        ) : null}
        <Text style={text.sub}>{t.settings.formula}</Text>
      </Card>

      {extra}

      <Card>
        <Text style={text.name}>{t.settings.model}</Text>
        <View style={styles.row}>
          <Chip label={t.settings.sonnet} on={settings.model === 'claude-sonnet-5-5'} onPress={() => onChange({ ...settings, model: 'claude-sonnet-5-5' })} />
          <Chip label={t.settings.opus} on={settings.model === 'claude-opus-5-5'} onPress={() => onChange({ ...settings, model: 'claude-opus-5-5' })} />
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 32, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
});

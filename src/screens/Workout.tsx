// Màn đang tập: tick từng set, đếm giờ nghỉ.
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { haptic } from '../haptic';
import { strings, useT, type Strings } from '../i18n';
import { Icon } from '../icons';
import { advise, exercise, lastOf, nextOption, type Active, type ActiveExercise, type ActiveSet, type LoggedSet, type Place, type Session } from '../training';
import { useTheme } from '../theme';
import { Button, IconButton } from '../ui';
import { Segments } from '../viz';

export const minutesSeconds = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Tên ngày tập. Chỉ thêm A/B khi trong lịch có hai buổi cùng loại. */
export function dayTitle(t: Strings, dayId: string, planIds: string[]) {
  const base = dayId.replace(/_[ab]$/, '');
  const twins = planIds.filter((id) => id.replace(/_[ab]$/, '') === base).length > 1;
  return `${t.train.days_[base] ?? base}${twins ? ` ${dayId.slice(-1).toUpperCase()}` : ''}`;
}

export const exerciseName = (t: Strings, id: string) => t.exercises[id]?.[0] ?? id;

/** "40 kg × 8, 8, 7" hoặc "12, 10, 9" khi không có tạ. */
export function describeSets(t: Strings, id: string, sets: LoggedSet[]) {
  const unit = exercise(id).kind === 'time' ? ` ${t.train.seconds}` : '';
  const groups: { kg: number; reps: number[] }[] = [];
  for (const s of sets) {
    const last = groups[groups.length - 1];
    if (last && last.kg === s.kg) last.reps.push(s.reps);
    else groups.push({ kg: s.kg, reps: [s.reps] });
  }
  return groups.map((g) => `${g.kg ? `${t.fmt(g.kg)} kg × ` : ''}${g.reps.join(', ')}${unit}`).join('; ');
}

export function Workout({
  active,
  sessions,
  place,
  title,
  onChange,
  onSwap,
  onBack,
  onFinish,
  onDiscard,
}: {
  active: Active;
  sessions: Session[];
  place: Place;
  title: string;
  onChange: (patch: (a: Active) => Active) => void;
  onSwap: (base: string, id: string) => void;
  onBack: () => void;
  onFinish: () => void;
  onDiscard: () => void;
}) {
  const { c, text, num } = useTheme();
  const t = useT();
  const done = (e: ActiveExercise) => e.sets.every((s) => s.done);
  const [open, setOpen] = useState(() => active.exercises.findIndex((e) => !done(e)));
  const [confirm, setConfirm] = useState(false);
  const [missing, setMissing] = useState<{ key: string; field: 'kg' | 'reps' } | null>(null);
  const [now, setNow] = useState(Date.now());
  const buzzed = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const until = active.rest?.until;
  const restLeft = until ? Math.ceil((until - now) / 1000) : null;
  useEffect(() => {
    // Quá giờ lâu (mở lại app sau) thì không rung nữa.
    if (until && restLeft !== null && restLeft <= 0 && restLeft > -3 && buzzed.current !== until) {
      buzzed.current = until;
      haptic.success();
    }
  }, [until, restLeft]);

  const total = active.exercises.reduce((n, e) => n + e.sets.length, 0);
  const ticked = active.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);

  const patchExercise = (i: number, patch: (e: ActiveExercise) => ActiveExercise) =>
    onChange((a) => ({ ...a, exercises: a.exercises.map((e, j) => (j === i ? patch(e) : e)) }));

  /** Gõ số ở một set thì các set chưa tập phía sau đang giống nó đổi theo. */
  function type(i: number, at: number, field: 'kg' | 'reps', value: string) {
    setMissing(null);
    patchExercise(i, (e) => {
      const before = e.sets[at][field];
      return { ...e, sets: e.sets.map((s, j) => (j === at || (field === 'kg' && j > at && !s.done && s.kg === before) ? { ...s, [field]: value } : s)) };
    });
  }

  function tick(i: number, at: number) {
    const e = active.exercises[i];
    const set = e.sets[at];
    const key = `${i}-${at}`;
    const filled = (v: string) => Number(v.replace(',', '.')) > 0;
    // Bài có tạ mà bỏ trống kg thì lần sau không gợi ý được.
    if (!set.done && exercise(e.id).kind === 'weight' && !filled(set.kg)) return setMissing({ key, field: 'kg' });
    if (!set.done && !filled(set.reps)) return setMissing({ key, field: 'reps' });
    haptic.tap();
    setMissing(null);
    const sets = e.sets.map((s, j) => (j === at ? { ...s, done: !s.done } : s));
    const finishedExercise = sets.every((s) => s.done);
    const lastOfAll = finishedExercise && active.exercises.every((x, j) => j === i || done(x));
    onChange((a) => ({
      ...a,
      rest: !set.done && !lastOfAll ? { until: Date.now() + e.rest * 1000 } : undefined,
      exercises: a.exercises.map((x, j) => (j === i ? { ...x, sets } : x)),
    }));
    setNow(Date.now());
    if (!set.done && finishedExercise) setOpen(active.exercises.findIndex((x, j) => j !== i && !done(x)));
  }

  function swap(i: number) {
    const e = active.exercises[i];
    const id = nextOption(e.id, place, active.exercises.map((x) => x.id));
    if (id === e.id) return;
    haptic.select();
    const kind = exercise(id).kind;
    // Khoảng rep đi theo loại bài mới.
    const range = kind === 'time' ? { min: 30, max: 60 } : kind === 'body' ? { min: 8, max: 15 } : exercise(e.id).kind === 'weight' ? { min: e.min, max: e.max } : { min: 8, max: 12 };
    const sets = advise({ ...e, ...range, id, sets: e.planned }, sessions).sets;
    patchExercise(i, (x) => ({ ...x, ...range, id, sets: sets.map((s) => ({ kg: s.kg ? String(s.kg) : '', reps: String(s.reps), done: false })) }));
    onSwap(e.base, id);
  }

  const input = (value: string, label: string, onText: (v: string) => void, set: ActiveSet, decimal: boolean) => (
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={onText}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      selectTextOnFocus
      maxLength={6}
      placeholder="–"
      placeholderTextColor={c.muted}
      style={[styles.input, { borderColor: set.done ? 'transparent' : c.line, backgroundColor: set.done ? c.raised : c.bg, color: c.text }]}
    />
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <IconButton icon="back" label={t.train.back} onPress={onBack} />
        <View style={{ flex: 1 }}>
          <Text style={text.heading} accessibilityRole="header">
            {title}
          </Text>
          <Text style={text.sub}>{t.train.elapsed(Math.max(0, Math.floor((now - active.startedAt) / 60000)))}</Text>
        </View>
        <Text style={num(22)}>{t.train.progress(ticked, total)}</Text>
      </View>
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Segments value={ticked} cells={total} per={1} height={8} hi={c.text} />
      </View>

      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
        {active.exercises.map((e, i) => {
          const info = exercise(e.id);
          const name = exerciseName(t, e.id);
          const english = strings.en.exercises[e.id]?.[0];
          const count = e.sets.filter((s) => s.done).length;
          const last = lastOf(e.id, sessions);
          const isOpen = open === i;
          const { advice } = advise({ ...e, sets: e.planned }, sessions);
          return (
            <View key={e.base} style={[styles.card, { backgroundColor: c.surface }]}>
              <Pressable accessibilityRole="button" accessibilityLabel={name} accessibilityState={{ expanded: isOpen }} onPress={() => setOpen(isOpen ? -1 : i)} style={styles.cardHead}>
                <View style={{ flex: 1 }}>
                  <Text style={text.name}>{name}</Text>
                  <Text style={text.sub}>
                    {t.train.target(e.planned, e.min, e.max, info.kind === 'time')}, {t.train.restFor(minutesSeconds(e.rest))}
                  </Text>
                </View>
                {count === e.sets.length ? <Icon name="check" tint={c.good} /> : <Text style={num(18, c.muted)}>{`${count}/${e.sets.length}`}</Text>}
              </Pressable>

              {isOpen ? (
                <View style={{ gap: 8 }}>
                  {english && english !== name ? <Text style={text.caption}>{english}</Text> : null}
                  <Text style={text.body}>{t.exercises[e.id]?.[1]}</Text>
                  <View>
                    {last ? <Text style={text.sub}>{t.train.lastTime(describeSets(t, e.id, last.sets))}</Text> : null}
                    <Text style={[text.sub, { color: advice === 'up' ? c.good : c.muted }]}>{t.train.advice[advice]}</Text>
                  </View>

                  <View style={styles.setRow}>
                    <Text style={[text.caption, styles.setName]} />
                    <Text style={[text.caption, styles.column]}>{info.kind === 'body' ? t.train.extraKg : info.kind === 'time' ? '' : t.train.kg}</Text>
                    <Text style={[text.caption, styles.column]}>{info.kind === 'time' ? t.train.seconds : t.train.reps}</Text>
                    <View style={{ width: 52 }} />
                  </View>
                  {e.sets.map((set, at) => (
                    <View key={at}>
                      <View style={styles.setRow}>
                        <Text style={[text.sub, styles.setName]}>{t.train.set(at + 1)}</Text>
                        <View style={styles.column}>{info.kind === 'time' ? null : input(set.kg, `${name}, ${t.train.set(at + 1)}, ${t.train.kg}`, (v) => type(i, at, 'kg', v), set, true)}</View>
                        <View style={styles.column}>{input(set.reps, `${name}, ${t.train.set(at + 1)}, ${info.kind === 'time' ? t.train.seconds : t.train.reps}`, (v) => type(i, at, 'reps', v), set, false)}</View>
                        <Pressable
                          accessibilityRole="checkbox"
                          accessibilityLabel={`${name}, ${t.train.tick(at + 1)}`}
                          accessibilityState={{ checked: set.done }}
                          aria-checked={set.done}
                          onPress={() => tick(i, at)}
                          style={({ pressed }) => [styles.tick, { borderColor: set.done ? c.text : c.line }, set.done && { backgroundColor: c.text }, pressed && { opacity: 0.6 }]}
                        >
                          <Icon name="check" tint={set.done ? c.bg : c.muted} stroke={2.2} />
                        </Pressable>
                      </View>
                      {missing?.key === `${i}-${at}` ? <Text style={[text.sub, { color: c.warn }]}>{missing.field === 'kg' ? t.train.needKg : t.train.needReps}</Text> : null}
                    </View>
                  ))}

                  <View style={styles.cardActions}>
                    <Button kind="link" label={t.train.addSet} onPress={() => patchExercise(i, (x) => ({ ...x, sets: [...x.sets, { ...x.sets[x.sets.length - 1], done: false }] }))} />
                    {e.sets.length > 1 && !e.sets[e.sets.length - 1].done ? <Button kind="link" label={t.train.dropSet} onPress={() => patchExercise(i, (x) => ({ ...x, sets: x.sets.slice(0, -1) }))} /> : null}
                    <View style={{ flex: 1 }} />
                    {count === 0 && nextOption(e.id, place, active.exercises.map((x) => x.id)) !== e.id ? <Button kind="link" label={t.train.swap} onPress={() => swap(i)} /> : null}
                  </View>
                </View>
              ) : null}
            </View>
          );
        })}

        <Button label={t.train.finish} disabled={!ticked} onPress={onFinish} />
        {!ticked ? <Text style={[text.sub, { textAlign: 'center' }]}>{t.train.nothingDone}</Text> : null}
        <Button
          kind="link"
          label={confirm ? t.train.discardConfirm : t.train.discard}
          onPress={() => (confirm || !ticked ? onDiscard() : setConfirm(true))}
        />
      </ScrollView>

      {restLeft !== null && restLeft > -60 ? (
        <View style={[styles.rest, { backgroundColor: c.raised, borderColor: c.line }]} accessibilityLiveRegion="polite">
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <Text style={text.bold}>{restLeft > 0 ? t.train.resting : t.train.restDone}</Text>
            {restLeft > 0 ? <Text style={num(32)}>{minutesSeconds(restLeft)}</Text> : null}
          </View>
          {restLeft > 0 ? <Button kind="link" label={t.train.moreRest} onPress={() => onChange((a) => (a.rest ? { ...a, rest: { until: a.rest.until + 15000 } } : a))} /> : null}
          <Button kind="link" label={restLeft > 0 ? t.train.skip : t.train.close} onPress={() => onChange((a) => ({ ...a, rest: undefined }))} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6 },
  page: { paddingHorizontal: 12, paddingBottom: 32, gap: 8 },
  card: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  setName: { width: 48 },
  column: { flex: 1, textAlign: 'center' },
  input: { minHeight: 48, width: '100%', borderWidth: 1, borderRadius: 12, textAlign: 'center', fontFamily: 'Saira-Medium', fontSize: 20, padding: 0 },
  tick: { width: 52, height: 48, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cardActions: { flexDirection: 'row', alignItems: 'center' },
  rest: { flexDirection: 'row', alignItems: 'center', gap: 4, borderTopWidth: 1, paddingLeft: 20, paddingRight: 8, paddingVertical: 4, minHeight: 64 },
});

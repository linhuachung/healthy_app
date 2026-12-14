// Tab Lịch tập: buổi tiếp theo, tiến độ tuần, lịch sử.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { health } from '../device/health';
import { keepAwake, scheduleRest } from '../device/rest';
import { haptic } from '../haptic';
import { useT } from '../i18n';
import { newId } from '../logic';
import {
  buildPlan,
  CARDIO,
  exercise,
  finishSession,
  nextDay,
  setCount,
  startSession,
  volume,
  weekStart,
  type Active,
  type Days,
  type Place,
  type PlanDay,
  type Training,
} from '../training';
import { useTheme } from '../theme';
import type { Goal, Settings } from '../types';
import { Button, Card, Chip, Notice } from '../ui';
import { Segments } from '../viz';
import { dayTitle, describeSets, exerciseName, Workout } from './Workout';

const DAYS: Days[] = [3, 4, 5, 6];
const PLACES: Place[] = ['gym', 'home'];

export function Train({ training, settings, onChange }: { training: Training; settings: Settings; onChange: (patch: (t: Training) => Training) => void }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const [inWorkout, setInWorkout] = useState(() => Boolean(training.active));
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [saved, setSaved] = useState(0);

  const goal = training.goal ?? settings.goal;
  const { days, place, sessions, active } = training;
  const plan = buildPlan(goal, days, place, training.swaps);
  const planIds = plan.map((d) => d.id);
  const next = plan[nextDay(plan, sessions)];

  const restUntil = active?.rest?.until;
  useEffect(() => {
    scheduleRest(restUntil, t.train.restDone);
  }, [restUntil]);

  // Quên bấm Xong buổi thì sau 3 tiếng vẫn để máy tự tắt màn hình.
  const training3h = Boolean(active && inWorkout && Date.now() - active.startedAt < 3 * 3_600_000);
  useEffect(() => {
    keepAwake(training3h);
  }, [training3h]);

  const patchActive = (patch: (a: Active) => Active) => onChange((all) => (all.active ? { ...all, active: patch(all.active) } : all));

  function start(day: PlanDay) {
    haptic.tap();
    setSaved(0);
    onChange((all) => ({ ...all, active: startSession(day, all.sessions, newId(), Date.now()) }));
    setPreview(null);
    setInWorkout(true);
  }

  function finish() {
    if (!active) return;
    const session = finishSession(active, Date.now());
    // Ghi vào Apple Health / Health Connect nếu đã kết nối; không được thì bỏ qua.
    if (session) health.saveWorkout(session.startedAt, session.finishedAt).catch(() => {});
    if (!session) return;
    haptic.success();
    setSaved(setCount(session));
    onChange((all) => ({ ...all, active: undefined, sessions: [session, ...all.sessions] }));
    setInWorkout(false);
  }

  if (active && inWorkout) {
    // Lịch có thể đã đổi giữa chừng nên tên buổi lấy theo chính buổi đang tập.
    const ids = planIds.includes(active.dayId) ? planIds : [active.dayId];
    return (
      <Workout
        active={active}
        sessions={sessions}
        place={place}
        title={dayTitle(t, active.dayId, ids)}
        onChange={patchActive}
        onSwap={(base, id) => onChange((all) => ({ ...all, swaps: { ...all.swaps, [base]: id } }))}
        onBack={() => setInWorkout(false)}
        onFinish={finish}
        onDiscard={() => {
          onChange((all) => ({ ...all, active: undefined }));
          setInWorkout(false);
        }}
      />
    );
  }

  const since = weekStart(Date.now());
  const sessionsThisWeek = sessions.filter((s) => s.startedAt >= since).length;
  const cardio = training.cardio.filter((x) => x.at >= since);
  const minutes = cardio.reduce((n, x) => n + x.minutes, 0);

  const exerciseList = (day: PlanDay) =>
    day.items.map((item) => (
      <View key={item.base} style={[styles.between, styles.line, { borderTopColor: c.line }]}>
        <Text style={[text.body, { flex: 1 }]}>{exerciseName(t, item.id)}</Text>
        <Text style={text.sub}>{t.train.target(item.sets, item.min, item.max, exercise(item.id).kind === 'time')}</Text>
      </View>
    ));

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={[styles.between, { paddingHorizontal: 8 }]}>
        <View style={{ flex: 1 }}>
          <Text style={text.title}>{t.train.title}</Text>
          <Text style={text.sub}>{t.train.summary(t.goal[goal], days, place === 'home')}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={editing ? t.train.close : t.train.change}
          accessibilityState={{ expanded: editing }}
          onPress={() => setEditing(!editing)}
          hitSlop={8}
          style={({ pressed }) => [styles.pill, { borderColor: c.line }, pressed && { opacity: 0.6 }]}
        >
          <Text style={[text.sub, { color: c.text }]}>{editing ? t.train.close : t.train.change}</Text>
        </Pressable>
      </View>

      {editing ? (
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
      ) : null}

      {saved ? <Notice tone="ok">{t.train.saved(saved)}</Notice> : null}
      {active ? <Button label={t.train.resume} onPress={() => setInWorkout(true)} /> : null}

      <Card>
        <View>
          <Text style={text.sub}>{t.train.next}</Text>
          <Text style={text.heading}>{dayTitle(t, next.id, planIds)}</Text>
        </View>
        <View>{exerciseList(next)}</View>
        {active ? null : <Button label={t.train.start} icon="dumbbell" onPress={() => start(next)} />}
      </Card>

      <Card>
        <View style={styles.between}>
          <Text style={text.name}>{t.train.week}</Text>
          <Text style={num(22)}>{t.train.weekSessions(sessionsThisWeek, days)}</Text>
        </View>
        <Segments value={sessionsThisWeek} cells={days} per={1} height={14} hi={c.text} />
        <View style={[styles.between, { marginTop: 4 }]}>
          <Text style={text.name}>{t.train.cardio}</Text>
          <Text style={num(22)}>{t.train.cardioMinutes(t.fmt(minutes), t.fmt(CARDIO[goal]))}</Text>
        </View>
        <Segments value={minutes} cells={Math.ceil(CARDIO[goal] / 10)} per={10} height={14} hi={c.text} />
        <Text style={text.sub}>{t.train.cardioNote}</Text>
        <View style={styles.row}>
          {[10, 20, 30].map((m) => (
            <Chip key={m} label={t.train.addMinutes(m)} onPress={() => onChange((all) => ({ ...all, cardio: [...all.cardio.slice(-200), { at: Date.now(), minutes: m }] }))} />
          ))}
          {cardio.length ? <Button kind="link" label={t.train.undoCardio} onPress={() => onChange((all) => ({ ...all, cardio: all.cardio.slice(0, -1) }))} /> : null}
        </View>
      </Card>

      <Card>
        <Text style={text.name}>{t.train.howTitle}</Text>
        {t.train.how[goal].map((line) => (
          <Text key={line} style={text.body}>
            {line}
          </Text>
        ))}
        {goal !== settings.goal ? <Text style={[text.sub, { color: c.warn }]}>{t.train.dietDiffers(t.goal[settings.goal])}</Text> : null}
      </Card>

      <Card>
        <Text style={text.name}>{t.train.others}</Text>
        {plan.map((day) => (
          <View key={day.id}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: preview === day.id }}
              onPress={() => setPreview(preview === day.id ? null : day.id)}
              style={[styles.between, styles.line, { borderTopColor: c.line, minHeight: 48 }]}
            >
              <Text style={[text.bold, { flex: 1 }]}>{dayTitle(t, day.id, planIds)}</Text>
              <Text style={num(18, c.muted)}>{t.train.sets(day.items.reduce((n, x) => n + x.sets, 0))}</Text>
            </Pressable>
            {preview === day.id ? (
              <View style={{ paddingLeft: 12, paddingBottom: 8 }}>
                {exerciseList(day)}
                {active ? null : <Button kind="ghost" label={t.train.startThis} onPress={() => start(day)} />}
              </View>
            ) : null}
          </View>
        ))}
      </Card>

      <Card>
        <Text style={text.name}>{t.train.history}</Text>
        {sessions.length ? null : <Text style={text.sub}>{t.train.historyEmpty}</Text>}
        {sessions.slice(0, 20).map((s) => (
          <View key={s.id}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: expanded === s.id }}
              onPress={() => {
                setRemoving(null);
                setExpanded(expanded === s.id ? null : s.id);
              }}
              style={[styles.line, { borderTopColor: c.line, paddingVertical: 8 }]}
            >
              <View style={styles.between}>
                <Text style={[text.bold, { flex: 1 }]}>{dayTitle(t, s.dayId, planIds.includes(s.dayId) ? planIds : [s.dayId])}</Text>
                <Text style={text.sub}>{t.day(new Date(s.startedAt))}</Text>
              </View>
              <Text style={text.sub}>{t.train.historyMeta(Math.max(1, Math.round((s.finishedAt - s.startedAt) / 60000)), setCount(s), t.fmt(Math.round(volume(s))))}</Text>
            </Pressable>
            {expanded === s.id ? (
              <View style={{ paddingLeft: 12, gap: 4 }}>
                {s.exercises.map((e) => (
                  <View key={e.id}>
                    <Text style={text.body}>{exerciseName(t, e.id)}</Text>
                    <Text style={text.sub}>{describeSets(t, e.id, e.sets)}</Text>
                  </View>
                ))}
                <Button
                  kind="link"
                  label={removing === s.id ? t.train.removeConfirm : t.train.remove}
                  onPress={() => {
                    if (removing !== s.id) return setRemoving(s.id);
                    haptic.warning();
                    onChange((all) => ({ ...all, sessions: all.sessions.filter((x) => x.id !== s.id) }));
                  }}
                />
              </View>
            ) : null}
          </View>
        ))}
      </Card>

      <Text style={[text.sub, { paddingHorizontal: 8 }]}>{t.train.safety}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 32, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  line: { borderTopWidth: 1, paddingVertical: 6 },
  pill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
});

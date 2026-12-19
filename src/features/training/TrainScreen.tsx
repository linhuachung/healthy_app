// Tab Lịch tập: buổi tiếp theo, tiến độ tuần, lịch sử.
import { useState, type RefObject } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Settings } from '../../domain/settings/settings.ts';
import { newId } from '../../domain/shared/ids.ts';
import { completeSession, removeSession } from '../../domain/training/log.ts';
import { buildPlan, nextDay } from '../../domain/training/plan.ts';
import { finishSession, setCount, startSession } from '../../domain/training/session.ts';
import type { Active, PlanDay, Training } from '../../domain/training/types.ts';
import { useT } from '../../i18n/LangContext';
import { useServices } from '../../services/ServicesContext';
import { Button, Card, Notice } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { ExerciseList } from './ExerciseList';
import { dayTitle } from './format.ts';
import { HistoryCard } from './HistoryCard';
import { HowCard } from './HowCard';
import { PlanDaysCard } from './PlanDaysCard';
import { PlanEditor } from './PlanEditor';
import { useWorkoutDevice } from './useWorkoutDevice';
import { WeekCard } from './WeekCard';
import { WorkoutScreen } from './WorkoutScreen';

export function TrainScreen({ training, settings, onChange, backRef }: { training: Training; settings: Settings; onChange: (patch: (t: Training) => Training) => void; backRef: RefObject<(() => void) | null> }) {
  const { c, text } = useTheme();
  const t = useT();
  const { health, haptics, workout } = useServices();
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

  useWorkoutDevice(active, inWorkout, t.train.restDone);

  const patchActive = (patch: (a: Active) => Active) => onChange((all) => (all.active ? { ...all, active: patch(all.active) } : all));

  function start(day: PlanDay) {
    haptics.tap();
    workout.prepare();
    setSaved(0);
    onChange((all) => ({ ...all, active: startSession(day, all.sessions, newId(), Date.now(), t.fmt) }));
    setPreview(null);
    setInWorkout(true);
  }

  function finish() {
    if (!active) return;
    const session = finishSession(active, Date.now());
    // Ghi vào Apple Health / Health Connect nếu đã kết nối; không được thì bỏ qua.
    if (session) health.saveWorkout(session.startedAt, session.finishedAt).catch(() => {});
    if (!session) return;
    haptics.success();
    setSaved(setCount(session));
    onChange((all) => completeSession(all, session));
    setInWorkout(false);
  }

  // Nút Back của Android lùi về trang Lịch tập, giống mũi tên trong buổi tập.
  backRef.current = active && inWorkout ? () => setInWorkout(false) : null;

  if (active && inWorkout) {
    return (
      <WorkoutScreen
        active={active}
        sessions={sessions}
        place={place}
        title={dayTitle(t, active.dayId, planIds)}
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

      {editing ? <PlanEditor goal={goal} days={days} place={place} onChange={onChange} /> : null}

      {saved ? <Notice tone="ok">{t.train.saved(saved)}</Notice> : null}
      {active ? <Button label={t.train.resume} onPress={() => setInWorkout(true)} /> : null}

      <Card>
        <View>
          <Text style={text.sub}>{t.train.next}</Text>
          <Text style={text.heading}>{dayTitle(t, next.id, planIds)}</Text>
        </View>
        <View>
          <ExerciseList day={next} />
        </View>
        {active ? null : (
          <>
            <Button label={t.train.start} icon="dumbbell" onPress={() => start(next)} />
            <Text style={text.caption}>{t.train.notifyHint}</Text>
          </>
        )}
      </Card>

      <WeekCard training={training} goal={goal} onChange={onChange} />
      <HowCard goal={goal} dietGoal={settings.goal} />
      <PlanDaysCard plan={plan} canStart={!active} onStart={start} preview={preview} onPreview={setPreview} />
      <HistoryCard
        sessions={sessions}
        planIds={planIds}
        expanded={expanded}
        setExpanded={setExpanded}
        removing={removing}
        setRemoving={setRemoving}
        onRemove={(id) => onChange((all) => removeSession(all, id))}
      />

      <Text style={[text.sub, { paddingHorizontal: 8 }]}>{t.train.safety}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 32, gap: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  pill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
});

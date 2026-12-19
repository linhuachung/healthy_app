// Màn đang tập: tick từng set, đếm giờ nghỉ.
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { nextOption } from '../../domain/training/exercises.ts';
import { addSet, clearRest, dropSet, extendRest, isDone, isShort, patchExercise, swapExercise, toggleSet, typeIntoSet, type SetProblem } from '../../domain/training/session.ts';
import type { Active, ActiveExercise, Place, Session } from '../../domain/training/types.ts';
import { useT } from '../../i18n/LangContext';
import { useServices } from '../../services/ServicesContext';
import { Button, IconButton } from '../../ui/components';
import { useNow } from '../../ui/hooks/useNow';
import { Segments } from '../../ui/Segments';
import { useTheme } from '../../ui/theme';
import { ExerciseCard } from './ExerciseCard';
import { RestBar } from './RestBar';

export function WorkoutScreen({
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
  const { text, num, c } = useTheme();
  const t = useT();
  const { haptics } = useServices();
  const [open, setOpen] = useState(() => active.exercises.findIndex((e) => !isDone(e)));
  const [confirm, setConfirm] = useState(false);
  // Nhớ lúc hỏi đang có bao nhiêu set: tick thêm hay thêm bớt set thì phải hỏi lại.
  const [askedAt, setAskedAt] = useState('');
  const [missing, setMissing] = useState<{ index: number; at: number; field: 'kg' | 'reps'; problem: SetProblem } | null>(null);
  const [now, refreshNow] = useNow(500);
  const buzzed = useRef(0);

  const until = active.rest?.until;
  const restLeft = until ? Math.ceil((until - now) / 1000) : null;
  useEffect(() => {
    // Quá giờ lâu (mở lại app sau) thì không rung nữa.
    if (until && restLeft !== null && restLeft <= 0 && restLeft > -3 && buzzed.current !== until) {
      buzzed.current = until;
      haptics.success();
    }
  }, [until, restLeft]);

  const total = active.exercises.reduce((n, e) => n + e.sets.length, 0);
  const ticked = active.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  const progress = `${ticked}/${total}`;
  const asking = askedAt === progress;
  const ids = active.exercises.map((e) => e.id);

  const patch = (i: number, change: (e: ActiveExercise) => ActiveExercise) => onChange((a) => patchExercise(a, i, change));

  function type(i: number, at: number, field: 'kg' | 'reps', value: string) {
    setMissing(null);
    patch(i, (e) => typeIntoSet(e, at, field, value));
  }

  function tick(i: number, at: number) {
    const result = toggleSet(active, i, at);
    if ('missing' in result) return setMissing({ index: i, at, field: result.missing, problem: result.problem });
    haptics.tap();
    setMissing(null);
    onChange((a) => result.apply(a, Date.now()));
    refreshNow();
    if (result.openNext !== undefined) setOpen(result.openNext);
  }

  function swap(i: number) {
    const result = swapExercise(active, i, place, sessions, t.fmt);
    if (!result) return;
    haptics.select();
    // Câu báo thiếu số là của bài cũ.
    setMissing(null);
    patch(i, result.apply);
    onSwap(result.base, result.id);
  }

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
        {active.exercises.map((e, i) => (
          <ExerciseCard
            key={e.base}
            exercise={e}
            sessions={sessions}
            isOpen={open === i}
            missing={missing?.index === i ? missing : undefined}
            canSwap={nextOption(e.id, place, ids) !== e.id}
            onToggle={() => setOpen(open === i ? -1 : i)}
            onType={(at, field, value) => type(i, at, field, value)}
            onTick={(at) => tick(i, at)}
            onAddSet={() => patch(i, addSet)}
            onDropSet={() => patch(i, dropSet)}
            onSwap={() => swap(i)}
          />
        ))}

        <Button label={asking ? t.train.finishShort(ticked, total) : t.train.finish} disabled={!ticked} onPress={() => (asking || !isShort(active) ? onFinish() : setAskedAt(progress))} />
        {!ticked ? <Text style={[text.sub, { textAlign: 'center' }]}>{t.train.nothingDone}</Text> : null}
        <Button kind="link" label={confirm ? t.train.discardConfirm : t.train.discard} onPress={() => (confirm || !ticked ? onDiscard() : setConfirm(true))} />
      </ScrollView>

      {restLeft !== null && restLeft > -60 ? <RestBar left={restLeft} onMore={() => onChange(extendRest)} onClose={() => onChange(clearRest)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6 },
  page: { paddingHorizontal: 12, paddingBottom: 32, gap: 8 },
});

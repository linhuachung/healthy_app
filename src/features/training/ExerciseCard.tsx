// Một bài trong buổi đang tập: hướng dẫn, gợi ý tạ, các set.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { exercise } from '../../domain/training/exercises.ts';
import { advise, lastOf } from '../../domain/training/progress.ts';
import type { SetProblem } from '../../domain/training/session.ts';
import type { ActiveExercise, Session } from '../../domain/training/types.ts';
import { strings } from '../../i18n/index.ts';
import { useT } from '../../i18n/LangContext';
import { Button } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { useTheme } from '../../ui/theme';
import { describeSets, exerciseName, minutesSeconds, setProblemText } from './format.ts';
import { SetInput } from './SetInput';

export function ExerciseCard({
  exercise: e,
  sessions,
  isOpen,
  missing,
  canSwap,
  onToggle,
  onType,
  onTick,
  onAddSet,
  onDropSet,
  onSwap,
}: {
  exercise: ActiveExercise;
  sessions: Session[];
  isOpen: boolean;
  /** Set vừa bấm tick mà thiếu số. */
  missing?: { at: number; field: 'kg' | 'reps'; problem: SetProblem };
  canSwap: boolean;
  onToggle: () => void;
  onType: (at: number, field: 'kg' | 'reps', value: string) => void;
  onTick: (at: number) => void;
  onAddSet: () => void;
  onDropSet: () => void;
  onSwap: () => void;
}) {
  const { c, text, num } = useTheme();
  const t = useT();
  const info = exercise(e.id);
  const name = exerciseName(t, e.id);
  const english = strings.en.exercises[e.id]?.[0];
  const count = e.sets.filter((s) => s.done).length;
  const last = lastOf(e.id, sessions);
  const { advice } = advise({ ...e, sets: e.planned }, sessions);
  return (
    <View style={[styles.card, { backgroundColor: c.surface }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={name} accessibilityState={{ expanded: isOpen }} onPress={onToggle} style={styles.cardHead}>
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
            <Text style={[text.sub, { color: advice === 'up' ? c.good : c.muted }]}>{t.train.adviceFor[info.kind]?.[advice] ?? t.train.advice[advice]}</Text>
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
                <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[text.sub, styles.setName]}>{t.train.set(at + 1)}</Text>
                <View style={styles.column}>{info.kind === 'time' ? null : <SetInput value={set.kg} label={`${name}, ${t.train.set(at + 1)}, ${t.train.kg}`} onText={(v) => onType(at, 'kg', v)} done={set.done} decimal />}</View>
                <View style={styles.column}><SetInput value={set.reps} label={`${name}, ${t.train.set(at + 1)}, ${info.kind === 'time' ? t.train.seconds : t.train.reps}`} onText={(v) => onType(at, 'reps', v)} done={set.done} decimal={false} /></View>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel={`${name}, ${t.train.tick(at + 1)}`}
                  accessibilityState={{ checked: set.done }}
                  aria-checked={set.done}
                  onPress={() => onTick(at)}
                  style={({ pressed }) => [styles.tick, { borderColor: set.done ? c.text : c.line }, set.done && { backgroundColor: c.text }, pressed && { opacity: 0.6 }]}
                >
                  <Icon name="check" tint={set.done ? c.bg : c.muted} stroke={2.2} />
                </Pressable>
              </View>
              {missing?.at === at ? <Text style={[text.sub, { color: c.warn }]}>{setProblemText(t, e.id, missing.field, missing.problem)}</Text> : null}
            </View>
          ))}

          <View style={styles.cardActions}>
            <Button kind="link" label={t.train.addSet} onPress={onAddSet} />
            {e.sets.length > 1 && !e.sets[e.sets.length - 1].done ? <Button kind="link" label={t.train.dropSet} onPress={onDropSet} /> : null}
            <View style={{ flex: 1 }} />
            {count === 0 && canSwap ? <Button kind="link" label={t.train.swap} onPress={onSwap} /> : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  setName: { width: 48 },
  column: { flex: 1, textAlign: 'center' },
  tick: { width: 52, height: 48, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cardActions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
});

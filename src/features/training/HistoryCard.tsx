// 20 buổi gần nhất.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { setCount, volume } from '../../domain/training/session.ts';
import type { Session } from '../../domain/training/types.ts';
import { useT } from '../../i18n/LangContext';
import { useServices } from '../../services/ServicesContext';
import { Button, Card } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { dayTitle, describeSets, exerciseName } from './format.ts';

/** Trạng thái mở/đang xóa do màn cha giữ để không mất khi vào màn đang tập rồi quay lại. */
export function HistoryCard({
  sessions,
  planIds,
  expanded,
  setExpanded,
  removing,
  setRemoving,
  onRemove,
}: {
  sessions: Session[];
  planIds: string[];
  expanded: string | null;
  setExpanded: (id: string | null) => void;
  removing: string | null;
  setRemoving: (id: string | null) => void;
  onRemove: (id: string) => void;
}) {
  const { c, text } = useTheme();
  const t = useT();
  const { haptics } = useServices();
  return (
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
              <Text style={[text.bold, { flex: 1 }]}>{dayTitle(t, s.dayId, planIds)}</Text>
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
                  haptics.warning();
                  onRemove(s.id);
                }}
              />
            </View>
          ) : null}
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  line: { borderTopWidth: 1, paddingVertical: 6 },
});

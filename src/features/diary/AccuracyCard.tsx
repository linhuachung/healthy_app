// App nhận đúng bao nhiêu phần trăm món (100 món gần nhất).
import { StyleSheet, Text, View } from 'react-native';
import { accuracy } from '../../domain/meals/learning.ts';
import type { Meal } from '../../domain/meals/types.ts';
import { useT } from '../../i18n/LangContext';
import { useTheme } from '../../ui/theme';

export function AccuracyCard({ meals }: { meals: Meal[] }) {
  const { c, text } = useTheme();
  const t = useT();
  const score = accuracy(meals);
  const percent = score.total ? Math.floor((score.correct / score.total) * 100) : 0;
  return (
    <View style={[styles.accuracy, { backgroundColor: c.surface }]}>
      {score.total ? (
        <>
          <View style={styles.between}>
            <Text style={text.name}>{t.today_.accuracy(percent)}</Text>
            <Text style={text.sub}>{t.today_.accuracyGoal}</Text>
          </View>
          <View style={{ height: 16, justifyContent: 'center' }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: c.off, overflow: 'hidden' }}>
              <View style={{ width: `${percent}%`, height: 6, backgroundColor: c.text }} />
            </View>
            <View style={{ position: 'absolute', left: '96%', width: 3, height: 16, marginLeft: -1.5, backgroundColor: c.good }} />
          </View>
          <Text style={text.sub}>
            {t.today_.accuracyDetail(score.correct, score.total)}
          </Text>
        </>
      ) : (
        <Text style={text.sub}>{t.today_.accuracyEmpty}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  accuracy: { marginHorizontal: 12, marginTop: 8, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 10, gap: 4 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
});

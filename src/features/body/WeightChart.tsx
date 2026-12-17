// Biểu đồ cân nặng 90 ngày.
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { chartPoints, type BodyEntry } from '../../domain/body/body.ts';
import { useT } from '../../i18n/LangContext';
import { useTheme } from '../../ui/theme';

export function WeightChart({ entries }: { entries: BodyEntry[] }) {
  const { c, text } = useTheme();
  const t = useT();
  const points = chartPoints(entries, Date.now());
  if (points.length < 2) return <Text style={text.sub}>{t.body.chartEmpty}</Text>;
  const weights = points.map((p) => p.weightKg as number);
  const low = Math.min(...weights) - 0.5;
  const high = Math.max(...weights) + 0.5;
  const first = points[0].at;
  const span = Math.max(1, points[points.length - 1].at - first);
  const xy = points.map((p) => [6 + ((p.at - first) / span) * 328, 6 + ((high - (p.weightKg as number)) / (high - low)) * 108]);
  return (
    <View accessible accessibilityLabel={t.body.chartLabel(t.fmt(weights[0]), t.fmt(weights[weights.length - 1]))}>
      <View style={styles.between}>
        <Text style={text.caption}>{t.fmt(Math.max(...weights))} kg</Text>
        <Text style={text.caption}>{t.body.range}</Text>
      </View>
      <Svg width="100%" height={120} viewBox="0 0 340 120" preserveAspectRatio="none">
        <Polyline points={xy.map((p) => p.join(',')).join(' ')} fill="none" stroke={c.text} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {points.length <= 30 ? xy.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={3} fill={c.text} />) : null}
      </Svg>
      <View style={styles.between}>
        <Text style={text.caption}>{t.fmt(Math.min(...weights))} kg</Text>
        <Text style={text.caption}>
          {t.day(new Date(first))} – {t.day(new Date(points[points.length - 1].at))}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ between: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 } });

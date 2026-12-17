// Cách tập theo mục tiêu.
import { Text } from 'react-native';
import type { Goal } from '../../domain/shared/goal.ts';
import { useT } from '../../i18n/LangContext';
import { Card } from '../../ui/components';
import { useTheme } from '../../ui/theme';

export function HowCard({ goal, dietGoal }: { goal: Goal; dietGoal: Goal }) {
  const { c, text } = useTheme();
  const t = useT();
  return (
    <Card>
      <Text style={text.name}>{t.train.howTitle}</Text>
      {t.train.how[goal].map((line) => (
        <Text key={line} style={text.body}>
          {line}
        </Text>
      ))}
      {goal !== dietGoal ? <Text style={[text.sub, { color: c.warn }]}>{t.train.dietDiffers(t.goal[dietGoal])}</Text> : null}
    </Card>
  );
}

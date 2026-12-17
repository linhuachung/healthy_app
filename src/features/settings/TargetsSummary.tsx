// Mục tiêu đang áp dụng.
import { Text, View } from 'react-native';
import type { Settings } from '../../domain/settings/settings.ts';
import { useT } from '../../i18n/LangContext';
import { Card } from '../../ui/components';
import { useTheme } from '../../ui/theme';

export function TargetsSummary({ settings }: { settings: Settings }) {
  const { c, text, num } = useTheme();
  const t = useT();
  return (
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
  );
}

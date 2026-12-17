import { Text, View } from 'react-native';
import { useT } from '../../i18n/LangContext';
import { useNow } from '../../ui/hooks/useNow';
import { useTheme } from '../../ui/theme';

export function Waiting({ since }: { since: number }) {
  const { text } = useTheme();
  const t = useT();
  const [now] = useNow(1000);
  const seconds = Math.max(0, Math.round((now - since) / 1000));
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Text style={text.heading}>{t.capture.working(seconds)}</Text>
      <Text style={[text.sub, { textAlign: 'center' }]}>
        {seconds > 45 ? t.capture.slow : t.capture.usually}
      </Text>
    </View>
  );
}

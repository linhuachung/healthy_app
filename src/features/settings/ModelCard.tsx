// Chọn model Claude.
import { Text, View } from 'react-native';
import type { Settings } from '../../domain/settings/settings.ts';
import { useT } from '../../i18n/LangContext';
import { Card, Chip } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { styles } from './styles';

export function ModelCard({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const { text } = useTheme();
  const t = useT();
  return (
    <Card>
      <Text style={text.name}>{t.settings.model}</Text>
      <View style={styles.row}>
        <Chip label={t.settings.sonnet} on={settings.model === 'claude-sonnet-5-5'} onPress={() => onChange({ ...settings, model: 'claude-sonnet-5-5' })} />
        <Chip label={t.settings.opus} on={settings.model === 'claude-opus-5-5'} onPress={() => onChange({ ...settings, model: 'claude-opus-5-5' })} />
      </View>
    </Card>
  );
}

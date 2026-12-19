// Ngôn ngữ và giao diện sáng tối.
import { Text, View } from 'react-native';
import { THEMES, type Settings } from '../../domain/settings/settings.ts';
import { useT } from '../../i18n/LangContext';
import { Card, Chip } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { styles } from './styles';

const LANGUAGES = [
  ['vi', 'Tiếng Việt'],
  ['en', 'English'],
] as const;

/** Viết cả hai thứ tiếng: người không đọc được tiếng Việt vẫn phải tìm ra chỗ đổi. */
const LANGUAGE_TITLE = 'Ngôn ngữ / Language';

export function AppearanceCard({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const { text } = useTheme();
  const t = useT();
  return (
    <>
      <Card>
        <Text style={text.name}>{LANGUAGE_TITLE}</Text>
        <View style={styles.row}>
          {LANGUAGES.map(([value, label]) => (
            <Chip key={value} label={label} on={(settings.lang ?? 'vi') === value} onPress={() => onChange({ ...settings, lang: value })} />
          ))}
        </View>
        <Text style={text.sub}>{t.settings.languageNote}</Text>
      </Card>

      <Card>
        <Text style={text.name}>{t.settings.theme}</Text>
        <View style={styles.row}>
          {THEMES.map((value) => (
            <Chip key={value} label={t.settings.themes[value]} on={(settings.theme ?? 'dark') === value} onPress={() => onChange({ ...settings, theme: value })} />
          ))}
        </View>
      </Card>
    </>
  );
}

import { useColorScheme } from 'react-native';
import type { Settings } from '../domain/settings/settings.ts';
import { strings, type Lang } from '../i18n/index.ts';
import { themes } from '../ui/theme';

/** Giao diện và ngôn ngữ đang dùng, theo cài đặt và chế độ sáng tối của máy. */
export function useAppearance(settings: Settings) {
  const system = useColorScheme();
  const mode = settings.theme ?? 'dark';
  const theme = themes[mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode];
  const lang: Lang = settings.lang === 'en' ? 'en' : 'vi';
  return { theme, lang, t: strings[lang] };
}

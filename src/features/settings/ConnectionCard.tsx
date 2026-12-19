// Thẻ dành cho người làm app, chỉ hiện ở bản debug. Bản phát hành không có: AI chạy sẵn qua máy chủ của GymFood.
import { Text, View } from 'react-native';
import { useT } from '../../i18n/LangContext';
import { Button, Card, Field, Notice } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { styles } from './styles';
import { useConnection } from './useConnection';

export function ConnectionCard() {
  const { text } = useTheme();
  const t = useT();
  const link = useConnection();
  return (
    <Card>
      <Text style={text.name}>{t.settings.serverTitle}</Text>
      <Text style={text.sub}>{t.settings.serverSaved(link.server)}</Text>
      <View style={styles.row}>
        <Field label={t.settings.serverField} value={link.url} onChangeText={link.setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://…" />
      </View>
      {link.badUrl ? <Notice tone="bad">{t.errors.bad_server}</Notice> : null}
      <Button label={t.settings.saveServer} disabled={!link.url.trim()} onPress={link.saveServer} />
      <View style={styles.row}>
        <Field label={t.settings.codeField} value={link.code} onChangeText={link.setCode} autoCapitalize="none" autoCorrect={false} />
      </View>
      <Button label={t.settings.saveCode} disabled={!link.code.trim()} onPress={link.saveCode} />
      {link.codeSaved ? <Text style={text.sub}>{t.settings.codeSaved}</Text> : null}
    </Card>
  );
}

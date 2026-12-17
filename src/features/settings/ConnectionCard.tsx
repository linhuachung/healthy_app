// Cách gọi Claude: máy chủ trung gian + mã truy cập, hoặc API key riêng.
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
  const { server, hasKey, hasCode } = link;
  return (
    <>
      {link.builtInServer ? null : (
        <Card>
          <Text style={text.name}>{t.settings.serverTitle}</Text>
          <Text style={text.sub}>{server ? t.settings.serverSaved(server) : t.settings.serverHelp}</Text>
          <View style={styles.row}>
            <Field label={t.settings.serverField} value={link.url} onChangeText={link.setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://…" />
          </View>
          {link.badUrl ? <Notice tone="bad">{t.errors.bad_server}</Notice> : null}
          <Button label={t.settings.saveServer} disabled={!link.url.trim()} onPress={link.saveServer} />
          {server ? <Button label={t.settings.deleteServer} kind="danger" onPress={link.deleteServer} /> : null}
        </Card>
      )}

      {server ? (
        <Card>
          <Text style={text.name}>{t.settings.codeTitle}</Text>
          <Text style={text.sub}>{hasCode ? t.settings.codeSaved : t.settings.codeHelp}</Text>
          <View style={styles.row}>
            <Field label={t.settings.codeField} value={link.code} onChangeText={link.setCode} secureTextEntry autoCapitalize="none" autoCorrect={false} />
          </View>
          <Button label={t.settings.saveCode} disabled={!link.code.trim()} onPress={link.saveCode} />
          {hasCode ? <Button label={t.settings.deleteCode} kind="danger" onPress={link.deleteCode} /> : null}
        </Card>
      ) : (
        <Card>
          <Text style={text.name}>{t.settings.keyTitle}</Text>
          <Text style={text.sub}>{hasKey ? t.settings.keySaved : t.settings.keyHelp}</Text>
          <View style={styles.row}>
            <Field label={t.settings.keyField} value={link.key} onChangeText={link.setKey} secureTextEntry autoCapitalize="none" autoCorrect={false} placeholder="sk-ant-…" />
          </View>
          <Button label={t.settings.saveKey} disabled={!link.key.trim()} onPress={link.saveKey} />
          {hasKey ? <Button label={t.settings.deleteKey} kind="danger" onPress={link.deleteKey} /> : null}
        </Card>
      )}
    </>
  );
}

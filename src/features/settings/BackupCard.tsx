// Sao lưu ra file và khôi phục từ file.
import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { backupFileName, buildBackup, parseBackup, type AppData } from '../../domain/backup/backup.ts';
import { DEFAULT_SETTINGS } from '../../domain/settings/settings.ts';
import { errorText } from '../../i18n/index.ts';
import { useT } from '../../i18n/LangContext';
import { useServices } from '../../services/ServicesContext';
import { Button, Card, Notice } from '../../ui/components';
import { useTheme } from '../../ui/theme';

export function BackupCard({ data, restored, onRestore }: { data: AppData; restored: boolean; onRestore: (next: AppData) => void }) {
  const { text } = useTheme();
  const t = useT();
  const { files, haptics } = useServices();
  const [found, setFound] = useState<AppData | null>(null);
  const [error, setError] = useState('');

  async function run(work: () => Promise<void>) {
    setError('');
    try {
      await work();
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      setError(t.errors[code] ? code : 'backup_failed');
    }
  }

  const save = () => run(() => files.save(backupFileName(Date.now()), buildBackup(data, Date.now())));
  // Gọi files.pick ngay trong cú chạm, trình duyệt mới cho mở hộp chọn file.
  const open = () =>
    run(async () => {
      const content = await files.pick();
      if (content !== null) setFound(parseBackup(content, DEFAULT_SETTINGS));
    });

  return (
    <Card>
      <Text style={text.name}>{t.backup.title}</Text>
      <Text style={text.sub}>{Platform.OS === 'ios' ? t.backup.helpIos : t.backup.helpAndroid}</Text>
      {found ? (
        <View style={{ gap: 8 }}>
          <Notice>{t.backup.confirm(found.meals.length, found.training.sessions.length, found.body.length)}</Notice>
          <Button
            label={t.backup.replace}
            kind="danger"
            onPress={() => {
              haptics.warning();
              onRestore(found);
              setFound(null);
            }}
          />
          <Button label={t.backup.cancel} kind="ghost" onPress={() => setFound(null)} />
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <Button label={t.backup.save} onPress={save} />
          <Button label={t.backup.restore} kind="ghost" onPress={open} />
        </View>
      )}
      {restored ? <Notice tone="ok">{t.backup.done}</Notice> : null}
      {error ? <Notice tone="bad">{errorText(t, error)}</Notice> : null}
    </Card>
  );
}

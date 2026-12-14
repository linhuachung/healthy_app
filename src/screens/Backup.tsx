// Sao lưu ra file và khôi phục từ file.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { buildBackup, parseBackup, type Data } from '../backup';
import { pickFile, saveFile } from '../device/files';
import { haptic } from '../haptic';
import { errorText, useT } from '../i18n';
import { DEFAULT_SETTINGS } from '../storage';
import { useTheme } from '../theme';
import { Button, Card, Notice } from '../ui';

export function Backup({ data, restored, onRestore }: { data: Data; restored: boolean; onRestore: (next: Data) => void }) {
  const { text } = useTheme();
  const t = useT();
  const [found, setFound] = useState<Data | null>(null);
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

  const save = () => run(() => saveFile(`gymfood-${new Date().toISOString().slice(0, 10)}.json`, buildBackup(data, Date.now())));
  // Gọi pickFile ngay trong cú chạm, trình duyệt mới cho mở hộp chọn file.
  const open = () =>
    run(async () => {
      const content = await pickFile();
      if (content !== null) setFound(parseBackup(content, DEFAULT_SETTINGS));
    });

  return (
    <Card>
      <Text style={text.name}>{t.backup.title}</Text>
      <Text style={text.sub}>{t.backup.help}</Text>
      {found ? (
        <View style={{ gap: 8 }}>
          <Notice>{t.backup.confirm(found.meals.length, found.training.sessions.length, found.body.length)}</Notice>
          <Button
            label={t.backup.replace}
            kind="danger"
            onPress={() => {
              haptic.warning();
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

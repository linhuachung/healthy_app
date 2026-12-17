import { View } from 'react-native';
import { useT } from '../i18n/LangContext';
import { Button, Notice } from '../ui/components';

/** Nhắc nhập khóa và báo ảnh đang chờ, hiện đầu màn Nhật ký. */
export function Notices({ hasKey, job, onSettings, onJob }: { hasKey: boolean; job?: 'busy' | 'error' | 'empty'; onSettings: () => void; onJob: () => void }) {
  const t = useT();
  return (
    <>
      {!hasKey ? (
        <View style={{ gap: 8 }}>
          <Notice>{t.app.noKey}</Notice>
          <Button label={t.app.enterKey} onPress={onSettings} />
        </View>
      ) : null}
      {job ? <Button label={job === 'busy' ? t.app.seeProgress : t.app.photoNeedsYou} kind="ghost" onPress={onJob} /> : null}
    </>
  );
}

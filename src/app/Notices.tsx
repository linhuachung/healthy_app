import { useT } from '../i18n/LangContext';
import { Button } from '../ui/components';

/** Báo ảnh đang chờ, hiện đầu màn Nhật ký. */
export function Notices({ job, onJob }: { job: 'busy' | 'error' | 'empty'; onJob: () => void }) {
  const t = useT();
  return <Button label={job === 'busy' ? t.app.seeProgress : t.app.photoNeedsYou} kind="ghost" onPress={onJob} />;
}

// Đồng hồ nghỉ giữa set.
import { StyleSheet, Text, View } from 'react-native';
import { useT } from '../../i18n/LangContext';
import { Button } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { minutesSeconds } from './format.ts';

export function RestBar({ left, onMore, onClose }: { left: number; onMore: () => void; onClose: () => void }) {
  const { c, text, num } = useTheme();
  const t = useT();
  return (
    <View style={[styles.rest, { backgroundColor: c.raised, borderColor: c.line }]} accessibilityLiveRegion="polite">
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
        <Text style={text.bold}>{left > 0 ? t.train.resting : t.train.restDone}</Text>
        {left > 0 ? <Text style={num(32)}>{minutesSeconds(left)}</Text> : null}
      </View>
      {left > 0 ? <Button kind="link" label={t.train.moreRest} onPress={onMore} /> : null}
      <Button kind="link" label={left > 0 ? t.train.skip : t.train.close} onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  rest: { flexDirection: 'row', alignItems: 'center', gap: 4, borderTopWidth: 1, paddingLeft: 20, paddingRight: 8, paddingVertical: 4, minHeight: 64 },
});

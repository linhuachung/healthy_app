// 30 lần ghi gần nhất, xóa được từng dòng.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { hasMeasure, MEASURES, type BodyEntry } from '../../domain/body/body.ts';
import { useT } from '../../i18n/LangContext';
import { useServices } from '../../services/ServicesContext';
import { Button, Card } from '../../ui/components';
import { useTheme } from '../../ui/theme';

export function BodyHistory({ entries, onRemove }: { entries: BodyEntry[]; onRemove: (at: number) => void }) {
  const { c, text } = useTheme();
  const t = useT();
  const { haptics } = useServices();
  const [removing, setRemoving] = useState(0);
  return (
    <Card>
      <Text style={text.name}>{t.body.history}</Text>
      {entries.filter(hasMeasure).slice(0, 30).map((e) => (
        <View key={e.at} style={[styles.entry, { borderTopColor: c.line }]}>
          <View style={{ flex: 1 }}>
            <Text style={text.bold}>{t.day(new Date(e.at))}</Text>
            <Text style={text.sub}>
              {MEASURES.filter((k) => e[k] !== undefined)
                .map((k) => `${t.body.measures[k]}: ${t.fmt(e[k] as number)}`)
                .join(', ')}
            </Text>
          </View>
          <Button
            kind="link"
            label={removing === e.at ? t.body.removeConfirm : t.body.remove}
            onPress={() => {
              if (removing !== e.at) return setRemoving(e.at);
              haptics.warning();
              onRemove(e.at);
            }}
          />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({ entry: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, paddingVertical: 6 } });

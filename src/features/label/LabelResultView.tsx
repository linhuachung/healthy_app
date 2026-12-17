// Kết quả: xếp hạng theo mục tiêu, bảng trên 100 g, cảnh báo, thành phần.
import { StyleSheet, Text, View } from 'react-native';
import type { LabelResult } from '../../domain/label/types.ts';
import { useT } from '../../i18n/LangContext';
import { Notice } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { useTheme } from '../../ui/theme';

const STEPS = ['limit', 'ok', 'good'] as const;
export const TONE = { limit: 'bad', ok: 'warn', good: 'good' } as const;
const ROWS = ['carbs', 'fat', 'sugar', 'satFat', 'sodiumMg'] as const;

export function LabelResultView({ result, fromBarcode, skipped, photoCount }: { result: LabelResult; fromBarcode: boolean; skipped: number; photoCount: number }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const rowName = { carbs: t.carbs, fat: t.fat, sugar: t.label.sugar, satFat: t.label.satFat, sodiumMg: t.label.sodium };
  const rating = result.readable ? result.rating : null;
  const tone = rating ? c[TONE[rating]] : c.text;

  return (
    <>
  {!result.readable ? <Notice>{result.summary || t.label.unreadable}</Notice> : null}
  {result.readable && rating ? (
    <>
      <View style={{ gap: 6 }}>
        <Text style={[text.title, { fontSize: 22, lineHeight: 32 }]}>{result.product || t.label.product}</Text>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {STEPS.map((step) => {
            const on = step === result.rating;
            return (
              <View key={step} style={{ flex: 1, gap: 2 }}>
                <View style={{ height: 8, borderRadius: 2, backgroundColor: on ? c[TONE[step]] : c.off }} />
                <View style={{ flexDirection: 'row', gap: 4, justifyContent: 'center', alignItems: 'center' }}>
                  {on ? <Icon name="check" size={14} tint={tone} stroke={2.6} /> : null}
                  <Text style={[text.caption, on && { color: c.text, fontFamily: 'BeVietnamPro-SemiBold' }]}>{t.label.rating[step]}</Text>
                </View>
              </View>
            );
          })}
        </View>
        <Text style={text.body}>
          <Text style={{ fontFamily: 'BeVietnamPro-SemiBold', color: tone }}>{t.label.verdict[rating]}</Text> {result.summary}
        </Text>
        {result.reasons.map((r) => (
          <Text key={r} style={text.sub}>
            • {r}
          </Text>
        ))}
        <Text style={text.sub}>{t.label.disclaimer}</Text>
        {fromBarcode ? <Text style={text.caption}>{t.barcode.source}</Text> : null}
      </View>
      {skipped ? <Notice>{t.label.skipped(photoCount - skipped, skipped)}</Notice> : null}

      <View style={[styles.table, { backgroundColor: c.surface }]}>
        <Text style={text.sub}>{t.label.per100}</Text>
        <View style={{ flexDirection: 'row', gap: 24 }}>
          {(
            [
              ['kcal', 'kcal'],
              ['protein', t.label.proteinUnit],
            ] as const
          ).map(([key, unit]) => (
            <View key={key} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {key === 'protein' ? <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: c.protein }} /> : null}
              <Text style={num(result.per100[key] < 0 ? 22 : 40, c.text, true)}>
                {result.per100[key] < 0 ? t.label.notStated : t.fmt(result.per100[key])}
                {result.per100[key] < 0 ? null : <Text style={{ fontFamily: 'Saira-Light', fontSize: 15, color: c.muted }}> {unit}</Text>}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.grid}>
          {ROWS.map((key) => (
            <View key={key} style={[styles.kv, { borderTopColor: c.line }]}>
              <Text style={text.sub}>{rowName[key]}</Text>
              <Text style={result.per100[key] < 0 ? text.sub : num(16)}>{result.per100[key] < 0 ? t.label.notStated : `${t.fmt(result.per100[key])} ${key === 'sodiumMg' ? 'mg' : 'g'}`}</Text>
            </View>
          ))}
        </View>
      </View>

      {result.flags.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <Text style={text.name}>{t.label.flags}</Text>
          {result.flags.map((flag) => (
            <View key={flag} style={[styles.tag, { borderColor: c.warn }]}>
              <Icon name="warn" size={14} tint={c.warn} stroke={2} />
              <Text style={[text.sub, { color: c.warn }]}>{flag}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {result.ingredients.length ? (
        <View>
          <Text style={text.name}>{t.label.ingredients}</Text>
          <Text style={text.sub}>{result.ingredients.join(', ')}</Text>
        </View>
      ) : null}
    </>
  ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  table: { marginHorizontal: -12, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, gap: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  kv: { width: '46%', minHeight: 30, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6, borderTopWidth: 1 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2 },
});

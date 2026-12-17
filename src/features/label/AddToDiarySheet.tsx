// Bảng dưới đáy: gõ số gram đã ăn rồi thêm vào nhật ký.
import { StyleSheet, Text, View } from 'react-native';
import { missingMacros, portionOf } from '../../domain/label/portion.ts';
import type { LabelResult } from '../../domain/label/types.ts';
import { MAX_GRAMS, parseGrams } from '../../domain/shared/numbers.ts';
import { useT } from '../../i18n/LangContext';
import { Button, Field } from '../../ui/components';
import { Segments } from '../../ui/Segments';
import { useTheme } from '../../ui/theme';

export const eatenGrams = (input: string) => parseGrams(input).grams;

export function AddToDiarySheet({
  result,
  eaten,
  onEaten,
  eatenToday,
  kcalTarget,
  onAdd,
}: {
  result: LabelResult;
  eaten: string;
  onEaten: (value: string) => void;
  eatenToday: number;
  kcalTarget: number;
  onAdd: () => void;
}) {
  const { c, text, num } = useTheme();
  const t = useT();
  const parsed = parseGrams(eaten);
  const grams = parsed.grams;
  const gramsError = parsed.error === 'tooBig' ? t.editor.gramsTooBig(t.fmt(MAX_GRAMS)) : parsed.error === 'invalid' ? t.editor.gramsInvalid : '';
  const missing = missingMacros(result).map((k) => t[k].toLowerCase());
  return (
    <View style={[styles.sheet, { backgroundColor: c.raised }]}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-end' }}>
        <View style={{ width: 200, flexDirection: 'row' }}>
          <Field big label={t.label.eaten} value={eaten} onChangeText={onEaten} keyboardType="decimal-pad" />
        </View>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          {grams > 0 ? (
            <>
              <Text style={num(22)}>
                +{t.fmt(Math.round(portionOf(result.per100.kcal, grams)))}
                <Text style={{ fontFamily: 'Saira-Light', fontSize: 13, color: c.muted }}> kcal</Text>
              </Text>
              <Text style={text.sub}>{t.label.plusProtein(t.fmt(portionOf(result.per100.protein, grams)))}</Text>
            </>
          ) : null}
        </View>
      </View>
      {gramsError ? <Text style={[text.caption, { color: c.bad }]}>{gramsError}</Text> : null}
      {grams > 0 && missing.length ? <Text style={text.caption}>{t.label.missing(missing.join(', '))}</Text> : null}
      <Segments
        value={eatenToday + portionOf(result.per100.kcal, grams)}
        prev={eatenToday}
        cells={78}
        per={kcalTarget / 78}
        height={12}
        gap={2}
        hi={c.energy}
        lo={c.energyPrev}
      />
      <View style={styles.between}>
        <Text style={text.caption}>{grams > 0 ? t.label.afterAdd : t.label.eatenToday}</Text>
        <Text style={text.caption}>
          {t.fmt(Math.round(eatenToday + portionOf(result.per100.kcal, grams)))} / {t.fmt(kcalTarget)} kcal
        </Text>
      </View>
      <Button label={t.label.add} disabled={grams <= 0} onPress={onAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 14, gap: 6 },
});

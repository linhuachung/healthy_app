import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COOKING_METHODS } from '../../domain/meals/cooking.ts';
import { buildEditedDish, hasEdits, kcalFromMacros, MAX_TYPED, NUMBERS, previewText, typedProblems } from '../../domain/meals/dishEdit.ts';
import { scaleDish } from '../../domain/meals/nutrition.ts';
import type { Dish, Nutrition } from '../../domain/meals/types.ts';
import { MAX_GRAMS, parseGrams } from '../../domain/shared/numbers.ts';
import { useT } from '../../i18n/LangContext';
import { useServices } from '../../services/ServicesContext';
import { Button, Chip, Field, IconButton } from '../../ui/components';
import { useTheme } from '../../ui/theme';

export function DishEditor({
  dish,
  suggestions,
  onSave,
  onRename,
  onClose,
}: {
  /** undefined = thêm món mới. Luôn truyền bản mới nhất của món. */
  dish?: Dish;
  suggestions: string[];
  onSave: (dish: Dish, recalculate: boolean) => void;
  onRename: (name: string, grams: number) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { c, text, num } = useTheme();
  const t = useT();
  const { haptics } = useServices();
  // Giữ tên và cách nấu lúc mở để biết người dùng có đổi không.
  const [opened] = useState(dish);
  const [name, setName] = useState(dish?.name ?? '');
  const [method, setMethod] = useState(dish?.method ?? 'khác');
  const [grams, setGrams] = useState(dish ? String(dish.grams) : '150');
  const [typed, setTyped] = useState<Partial<Record<keyof Nutrition, string>>>({});
  const [manual, setManual] = useState(false);
  const [inPhoto, setInPhoto] = useState(true);

  const nameInput = useRef<ComponentRef<typeof TextInput>>(null);
  const parsed = parseGrams(grams);
  const weight = parsed.grams;
  const base = dish ? (dish.baseGrams ?? opened?.grams ?? dish.grams) : 0;
  const scaled = dish && weight > 0 ? scaleDish(dish, weight) : dish;
  /** Cùng định dạng với phần còn lại của màn (13,5), parseAmount đọc lại được cả hai dấu. */
  const shown = (key: keyof Nutrition) => typed[key] ?? (scaled ? t.fmt(scaled[key]) : '');
  const setWeight = (g: number) => {
    haptics.select();
    setGrams(String(Math.min(MAX_GRAMS, Math.max(5, Math.round(g)))));
  };
  const gramsError = parsed.error === 'tooBig' ? t.editor.gramsTooBig(t.fmt(MAX_GRAMS)) : parsed.error ? t.editor.gramsInvalid : '';

  const problems = typedProblems(typed, scaled);
  const macroKcal = kcalFromMacros(typed, scaled);
  /** Dòng tóm tắt không lặp lại số đang báo lỗi (vd. "-5 g carb"): ô lỗi giữ số app tính. */
  const preview = (key: keyof Nutrition) => previewText(typed[key], scaled ? t.fmt(scaled[key]) : '', problems[key]);
  const problemText = (key: keyof Nutrition) => {
    const p = problems[key];
    return p === 'tooBig' ? t.editor.typedTooBig(t.fmt(MAX_TYPED[key])) : p === 'zeroKcal' ? t.editor.typedZeroKcal : p ? t.editor.typedInvalid : '';
  };
  const hasProblem = Object.keys(problems).length > 0;
  const valid = !parsed.error && weight > 0 && !hasProblem;
  const canSave = valid && Boolean(name.trim());

  function save(newName = name) {
    if (!valid || !newName.trim()) return;
    const { dish: next, recalculate } = buildEditedDish(dish, opened, { name: newName, method, weight, typed, inPhoto });
    onSave(next, recalculate);
  }

  /** Chạm một tên gợi ý: giữ khẩu phần, cách nấu và số đang chỉnh dở. */
  function pickName(next: string) {
    if (hasEdits(opened, method, typed)) save(next);
    else onRename(next, weight > 0 ? weight : (dish?.grams ?? 0));
  }

  // autoFocus trong Modal không bật bàn phím trên Android: đợi Modal hiện xong rồi mới focus.
  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={onClose}
      onShow={() => {
        if (!dish) setTimeout(() => nameInput.current?.focus(), 150);
      }}
    >
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={[styles.between, { paddingTop: insets.top + 8, paddingHorizontal: 16 }]}>
          <Text style={text.title}>{dish ? t.editor.editTitle : t.editor.addTitle}</Text>
          <Button label={t.editor.cancel} kind="link" onPress={onClose} />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
          {dish && suggestions.length ? (
            <View style={{ gap: 8 }}>
              <Text style={text.name}>{t.editor.changeTo}</Text>
              <View style={styles.row}>
                {suggestions.map((s) => (
                  <Chip key={s} label={s} onPress={() => pickName(s)} />
                ))}
              </View>
            </View>
          ) : null}
          <View style={styles.row}>
            <Field label={t.editor.name} value={name} onChangeText={setName} placeholder={t.editor.namePlaceholder} inputRef={nameInput} returnKeyType="done" />
          </View>

          <Text style={text.name}>{t.editor.portion}</Text>
          <View style={[styles.row, { alignItems: 'flex-end', flexWrap: 'nowrap' }]}>
            <IconButton icon="minus" label={t.editor.less} background={c.surface} onPress={() => setWeight(weight - 10)} />
            <Field label={t.editor.portionGrams} value={grams} onChangeText={setGrams} keyboardType="decimal-pad" />
            <IconButton icon="plus" label={t.editor.more} background={c.surface} onPress={() => setWeight(weight + 10)} />
          </View>
          {gramsError ? <Text style={[text.sub, { color: c.bad }]}>{gramsError}</Text> : null}
          {base > 0 ? (
            <View style={styles.row}>
              {[0.5, 0.75, 1, 1.5, 2].map((k) => (
                <Chip key={k} label={`× ${String(k).replace('.', t.fmt(0.5)[1])}`} on={weight === Math.round(base * k)} onPress={() => setWeight(base * k)} />
              ))}
            </View>
          ) : null}
          {dish ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, alignItems: 'baseline' }}>
              <Text style={num(34)}>{preview('kcal')}</Text>
              <Text style={[text.sub, { flexShrink: 1 }]}>
                {t.editor.summary(preview('protein'), preview('carbs'), preview('fat'))}
              </Text>
            </View>
          ) : null}

          <Text style={text.name}>{t.editor.method}</Text>
          <View style={styles.row}>
            {COOKING_METHODS.map((m) => (
              <Chip key={m} label={t.method[m]} on={m === method} onPress={() => setMethod(m)} />
            ))}
          </View>

          <Pressable accessibilityRole="button" accessibilityState={{ expanded: manual }} onPress={() => setManual(!manual)} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={[text.bold, { textDecorationLine: 'underline' }]}>{t.editor.manual}</Text>
          </Pressable>
          {manual ? (
            <>
            <View style={styles.row}>
              {NUMBERS.map((key) => (
                <Field key={key} label={key === 'kcal' ? t.editor.kcalField : t.grams(t[key])} value={shown(key)} onChangeText={(v) => setTyped((t) => ({ ...t, [key]: v }))} keyboardType="decimal-pad" placeholder={t.editor.auto} />
              ))}
            </View>
            <Button label={t.editor.kcalFromMacros} kind="ghost" disabled={macroKcal === null} onPress={() => macroKcal !== null && setTyped((now) => ({ ...now, kcal: t.fmt(macroKcal) }))} />
            </>
          ) : null}
          {dish?.ingredients.length ? <Text style={text.sub}>{t.editor.ingredients(dish.ingredients.join(', '))}</Text> : null}
          <Text style={text.sub}>{t.editor.hint}</Text>

          {!dish ? (
            <View style={styles.between}>
              <Text style={[text.body, { flex: 1 }]}>{t.editor.missed}</Text>
              <Switch value={inPhoto} onValueChange={setInPhoto} accessibilityLabel={t.editor.inPhoto} trackColor={{ true: c.good }} />
            </View>
          ) : (
            <View style={{ gap: 10, marginTop: 16 }}>
              <Button
                label={dish.aiName !== undefined ? t.editor.wrong : t.editor.delete}
                kind="danger"
                icon="trash"
                onPress={() => {
                  haptics.warning();
                  onSave({ ...dish, removed: 'wrong' }, false);
                }}
              />
              <Button label={t.editor.notEaten} kind="ghost" onPress={() => onSave({ ...dish, removed: 'notEaten' }, false)} />
            </View>
          )}
        </ScrollView>
        <View style={[styles.bar, { borderTopColor: c.line, paddingBottom: insets.bottom + 10 }]}>
          {/* Lỗi ô số nằm ngay trên nút Lưu: đặt trong trang cuộn thì bàn phím che mất, chỉ thấy nút tắt. */}
          {NUMBERS.filter((key) => problems[key]).map((key) => (
            <Text key={key} accessibilityRole="alert" style={[text.sub, { color: c.bad }]}>
              {`${key === 'kcal' ? t.editor.kcalField : t.grams(t[key])}: ${problemText(key)}`}
            </Text>
          ))}
          <View style={{ flexDirection: 'row' }}>
            <Button label={t.editor.save} grow={1} onPress={() => save()} disabled={!canSave} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 12, paddingBottom: 32 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  bar: { gap: 8, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
});

import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptic } from '../haptic';
import { useT } from '../i18n';
import { COOKING_METHODS, newId, normName, parseNumber, scaleDish } from '../logic';
import { useTheme } from '../theme';
import type { Dish, Nutrition } from '../types';
import { Button, Chip, Field, IconButton } from '../ui';

const NUMBERS = ['kcal', 'protein', 'carbs', 'fat'] as const;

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
  // Giữ tên và cách nấu lúc mở để biết người dùng có đổi không.
  const [opened] = useState(dish);
  const [name, setName] = useState(dish?.name ?? '');
  const [method, setMethod] = useState(dish?.method ?? 'khác');
  const [grams, setGrams] = useState(dish ? String(dish.grams) : '150');
  const [typed, setTyped] = useState<Partial<Record<keyof Nutrition, string>>>({});
  const [manual, setManual] = useState(false);
  const [inPhoto, setInPhoto] = useState(true);

  const weight = Math.round(parseNumber(grams));
  const base = dish ? (dish.baseGrams ?? opened?.grams ?? dish.grams) : 0;
  const scaled = dish && weight > 0 ? scaleDish(dish, weight) : dish;
  const value = (key: keyof Nutrition) => typed[key] ?? (scaled ? String(scaled[key]) : '');
  /** Số để đọc (13,5), khác với giá trị trong ô nhập. */
  const shown = (key: keyof Nutrition) => typed[key] ?? (scaled ? t.fmt(scaled[key]) : '');
  const setWeight = (g: number) => {
    haptic.select();
    setGrams(String(Math.max(5, Math.round(g))));
  };

  function save(newName = name) {
    // Ô bị xóa trống coi như không gõ, để app tự tính.
    const keep: Partial<Nutrition> = {};
    for (const key of NUMBERS) {
      const v = typed[key];
      if (v !== undefined && v.trim() !== '') keep[key] = parseNumber(v);
    }
    const renamed = !opened || normName(opened.name) !== normName(newName) || opened.method !== method;
    const current: Dish = scaled ?? {
      id: newId(),
      name: '',
      method,
      grams: weight,
      kcal: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      ingredients: [],
      missedByApp: inPhoto,
    };
    const recalculate = (renamed || Boolean(dish?.stale)) && Object.keys(keep).length < NUMBERS.length;
    onSave({ ...current, ...keep, name: newName.trim(), method, grams: weight, unsure: false, stale: recalculate, manual: recalculate ? keep : undefined }, recalculate);
  }

  /** Chạm một tên gợi ý: giữ khẩu phần, cách nấu và số đang chỉnh dở. */
  function pickName(next: string) {
    const edited = method !== opened?.method || Object.values(typed).some((v) => v?.trim());
    if (edited) save(next);
    else onRename(next, weight > 0 ? weight : (dish?.grams ?? 0));
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.bg }}>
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
            <Field label={t.editor.name} value={name} onChangeText={setName} placeholder={t.editor.namePlaceholder} autoFocus={!dish} returnKeyType="done" />
          </View>

          <Text style={text.name}>{t.editor.portion}</Text>
          <View style={[styles.row, { alignItems: 'flex-end', flexWrap: 'nowrap' }]}>
            <IconButton icon="minus" label={t.editor.less} background={c.surface} onPress={() => setWeight(weight - 10)} />
            <Field label={t.editor.portionGrams} value={grams} onChangeText={setGrams} keyboardType="decimal-pad" />
            <IconButton icon="plus" label={t.editor.more} background={c.surface} onPress={() => setWeight(weight + 10)} />
          </View>
          {base > 0 ? (
            <View style={styles.row}>
              {[0.5, 0.75, 1, 1.5, 2].map((k) => (
                <Chip key={k} label={`× ${String(k).replace('.', t.fmt(0.5)[1])}`} on={weight === Math.round(base * k)} onPress={() => setWeight(base * k)} />
              ))}
            </View>
          ) : null}
          {dish ? (
            <View style={{ flexDirection: 'row', gap: 16, alignItems: 'baseline' }}>
              <Text style={num(34)}>{shown('kcal')}</Text>
              <Text style={text.sub}>
                {t.editor.summary(shown('protein'), shown('carbs'), shown('fat'))}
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
            <View style={styles.row}>
              {NUMBERS.map((key) => (
                <Field key={key} label={key === 'kcal' ? t.editor.kcalField : t.grams(t[key])} value={value(key)} onChangeText={(v) => setTyped((t) => ({ ...t, [key]: v }))} keyboardType="decimal-pad" placeholder={t.editor.auto} />
              ))}
            </View>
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
                  haptic.warning();
                  onSave({ ...dish, removed: 'wrong' }, false);
                }}
              />
              <Button label={t.editor.notEaten} kind="ghost" onPress={() => onSave({ ...dish, removed: 'notEaten' }, false)} />
            </View>
          )}
        </ScrollView>
        <View style={[styles.bar, { borderTopColor: c.line, paddingBottom: insets.bottom + 10 }]}>
          <Button label={t.editor.save} grow={1} onPress={() => save()} disabled={!name.trim() || weight <= 0} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 12, paddingBottom: 32 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  bar: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1 },
});

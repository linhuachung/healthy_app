import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../icons';
import { errorText, useT } from '../i18n';
import { scaleDish, totals } from '../logic';
import { useTheme } from '../theme';
import type { Dish, Meal, Nutrition } from '../types';
import { Button, Chip, IconButton, Notice } from '../ui';
import { Segments } from '../viz';
import { DishEditor } from './DishEditor';

export const clock = (ts: number) => new Date(ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

export function MealScreen({
  meal,
  before,
  kcalTarget,
  proteinTarget,
  busy,
  error,
  suggest,
  onSaveDish,
  onRename,
  onRetry,
  onDelete,
  onDone,
}: {
  meal: Meal;
  /** Tổng các bữa trước đó trong cùng ngày. */
  before: Nutrition;
  kcalTarget: number;
  proteinTarget: number;
  /** id các món đang tính lại. */
  busy: string[];
  error?: string;
  suggest: (dish: Dish) => string[];
  onSaveDish: (dish: Dish, recalculate: boolean) => void;
  onRename: (dish: Dish, name: string) => void;
  onRetry: (dish: Dish) => void;
  onDelete: () => void;
  onDone: () => void;
}) {
  const { c, text, num } = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const screen = useWindowDimensions();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = meal.dishes.find((d) => d.id === editingId);
  const visible = meal.dishes.filter((d) => !d.removed);
  const removed = meal.dishes.filter((d) => d.removed);
  const sum = totals(meal.dishes);
  const pending = visible.filter((d) => d.stale).length;
  const unsure = visible.filter((d) => d.unsure).length;
  const share = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
  const heroHeight = Math.round(Math.min(screen.width, 440) * 0.56) + insets.top;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        {meal.thumb ? (
          <View style={{ height: heroHeight }}>
            <Image source={{ uri: meal.thumb }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
            <LinearGradient colors={[`${c.bg}C0`, `${c.bg}00`, `${c.bg}00`, c.bg]} locations={[0, 0.34, 0.68, 1]} style={StyleSheet.absoluteFill} />
          </View>
        ) : (
          <View style={{ height: insets.top + 64 }} />
        )}

        <View style={styles.pad}>
          <View style={[styles.between, { alignItems: 'flex-end', flexWrap: 'wrap' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              {/* Từ 1.000 kcal thì thu nhỏ để ba cột bên phải còn đủ chỗ. */}
              <Text style={num(sum.kcal >= 1000 ? 46 : 60, c.text, true)}>{t.fmt(sum.kcal)}</Text>
              <Text style={[text.sub, { fontSize: 18 }]}>kcal</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 12, paddingBottom: sum.kcal >= 1000 ? 4 : 10, marginLeft: 'auto' }}>
              {(
                [
                  [t.protein, sum.protein],
                  [t.carbs, sum.carbs],
                  [t.fat, sum.fat],
                ] as const
              ).map(([label, value]) => (
                <View key={label} style={{ alignItems: 'flex-end' }}>
                  <Text style={num(22)}>
                    {t.fmt(value)}
                    <Text style={{ fontFamily: 'Saira-Light', fontSize: 13, color: c.muted }}> g</Text>
                  </Text>
                  <Text style={text.caption}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={{ gap: 5, marginTop: 4 }}>
            <Segments value={before.kcal + sum.kcal} prev={before.kcal} cells={78} per={kcalTarget / 78} height={20} gap={2} hi={c.energy} lo={c.energyPrev} />
            <Segments value={before.protein + sum.protein} prev={before.protein} cells={Math.ceil(proteinTarget / 5)} per={5} height={8} hi={c.protein} lo={c.proteinPrev} />
          </View>
          <View style={[styles.between, { marginTop: 6 }]}>
            <View style={styles.legend}>
              <View style={[styles.key, { backgroundColor: c.energy }]} />
              <View style={[styles.key, { backgroundColor: c.protein }]} />
              <Text style={text.caption}>
                {t.meal.thisMeal(share(sum.kcal, kcalTarget), share(sum.protein, proteinTarget))}
              </Text>
            </View>
            {before.kcal ? (
              <View style={styles.legend}>
                <View style={[styles.key, { backgroundColor: c.energyPrev }]} />
                <View style={[styles.key, { backgroundColor: c.proteinPrev }]} />
                <Text style={text.caption}>{t.meal.before}</Text>
              </View>
            ) : null}
          </View>
          <Text style={[text.sub, { marginTop: 12 }]}>
            {visible.length ? t.meal.saved : t.meal.empty}
          </Text>
          {unsure ? <Text style={[text.bold, { color: c.warn }]}>{t.meal.needCheck(unsure)}</Text> : null}
          {pending ? <Text style={[text.sub, { color: c.warn }]}>{t.meal.pending(pending)}</Text> : null}
        </View>

        <View style={{ paddingHorizontal: 12, paddingTop: 8, gap: 8 }}>
          {error ? <Notice tone="bad">{errorText(t, error)}</Notice> : null}

          {visible.map((d) => {
            const loading = busy.includes(d.id);
            return (
              <View key={d.id} style={[styles.dish, { backgroundColor: c.surface }]}>
                <Pressable accessibilityRole="button" accessibilityLabel={t.meal.edit(d.name)} onPress={() => setEditingId(d.id)} style={({ pressed }) => [{ flexDirection: 'row', gap: 10, alignItems: 'center' }, pressed && { opacity: 0.6 }]}>
                  <Text style={[text.name, { flex: 1 }]}>{d.name}</Text>
                  {loading ? (
                    <ActivityIndicator color={c.text} />
                  ) : (
                    <Text style={num(22)}>
                      {d.stale ? '?' : t.fmt(d.kcal)}
                      <Text style={{ fontFamily: 'Saira-Light', fontSize: 13, color: c.muted }}> kcal</Text>
                    </Text>
                  )}
                  <Icon name="edit" size={18} tint={c.muted} />
                </Pressable>
                <Pressable onPress={() => setEditingId(d.id)} style={({ pressed }) => [pressed && { opacity: 0.6 }]}>
                  <Text style={text.sub} numberOfLines={1}>
                    {t.meal.about(t.method[d.method] ?? d.method, t.fmt(d.grams))}
                    {d.ingredients.length ? `: ${d.ingredients.join(', ')}` : ''}
                  </Text>
                  <View style={styles.macros}>
                    {(
                      [
                        [t.protein, d.protein],
                        [t.carbs, d.carbs],
                        [t.fat, d.fat],
                      ] as const
                    ).map(([name, grams], i) => (
                      <View key={name} style={styles.legend}>
                        {i === 0 ? <View style={[styles.key, { backgroundColor: c.protein }]} /> : null}
                        <Text style={text.sub}>
                          {name} <Text style={{ fontFamily: 'Saira-Medium', fontSize: 15, color: c.text }}>{t.fmt(grams)} g</Text>
                        </Text>
                      </View>
                    ))}
                  </View>
                </Pressable>
                {d.unsure ? (
                  <View style={{ gap: 8, marginTop: 4 }}>
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      <Icon name="warn" size={15} tint={c.warn} stroke={2} />
                      <Text style={[text.sub, { color: c.warn }]}>{t.meal.unsure}</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                      <Chip label={t.meal.correct} on onPress={() => onSaveDish({ ...d, unsure: false }, false)} />
                      {suggest(d)
                        .slice(0, 3)
                        .map((name) => (
                          <Chip key={name} label={name} onPress={() => onRename(d, name)} />
                        ))}
                    </ScrollView>
                  </View>
                ) : null}
                {d.stale && !loading ? (
                  <View style={{ gap: 8, marginTop: 8 }}>
                    <Notice>{t.meal.stale}</Notice>
                    <Button label={t.meal.recalculate} kind="ghost" onPress={() => onRetry(d)} />
                  </View>
                ) : null}
              </View>
            );
          })}

          {removed.map((d) => (
            <View key={d.id} style={[styles.between, { paddingHorizontal: 12 }]}>
              <Text style={[text.sub, { flex: 1 }]}>
                {t.meal.removed(d.name, d.removed === 'wrong')}
              </Text>
              <Button label={t.meal.restore} kind="link" onPress={() => onSaveDish({ ...d, removed: undefined }, false)} />
            </View>
          ))}
          <View style={{ alignItems: 'center', marginTop: 12 }}>
            <Button label={t.meal.remove} kind="link" onPress={onDelete} />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bar, { backgroundColor: c.bg }]}>
        <View style={{ width: 160 }}>
          <Button label={t.meal.add} kind="ghost" icon="plus" onPress={() => setEditingId('new')} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label={t.meal.done} onPress={onDone} />
        </View>
      </View>
      <View style={[styles.back, { top: insets.top + 8 }]}>
        <IconButton icon="back" label={t.meal.back} background={`${c.bg}E0`} onPress={onDone} />
      </View>
      <View style={[styles.time, { top: insets.top + 13, backgroundColor: `${c.bg}E0` }]}>
        <Text style={[text.sub, { color: c.text }]}>{t.meal.at(clock(meal.createdAt))}</Text>
      </View>

      {editingId ? (
        <DishEditor
          key={editingId}
          dish={editing}
          suggestions={editing ? suggest(editing) : []}
          onClose={() => setEditingId(null)}
          onSave={(dish, recalculate) => {
            setEditingId(null);
            onSaveDish(dish, recalculate);
          }}
          onRename={(name, grams) => {
            setEditingId(null);
            if (editing) onRename(scaleDish(editing, grams), name);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 24 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  key: { width: 8, height: 8, borderRadius: 2 },
  dish: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10 },
  macros: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16 },
  chips: { gap: 8 },
  bar: { flexDirection: 'row', gap: 12, paddingHorizontal: 24, paddingVertical: 10 },
  back: { position: 'absolute', left: 16 },
  time: { position: 'absolute', right: 16, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
});

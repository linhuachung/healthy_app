// Màn kết quả của một bữa.
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scaleDish } from '../../domain/meals/nutrition.ts';
import type { Dish, Meal, Nutrition } from '../../domain/meals/types.ts';
import { errorText } from '../../i18n/index.ts';
import { useT } from '../../i18n/LangContext';
import { Button, IconButton, Notice } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { DishCard } from './DishCard';
import { DishEditor } from './DishEditor';
import { MealHeader } from './MealHeader';
import { RemovedDishes } from './RemovedDishes';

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
  const { c, text } = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const screen = useWindowDimensions();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = meal.dishes.find((d) => d.id === editingId);
  const visible = meal.dishes.filter((d) => !d.removed);
  const removed = meal.dishes.filter((d) => d.removed);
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

        <MealHeader dishes={meal.dishes} before={before} kcalTarget={kcalTarget} proteinTarget={proteinTarget} />

        <View style={{ paddingHorizontal: 12, paddingTop: 8, gap: 8 }}>
          {error ? <Notice tone="bad">{errorText(t, error)}</Notice> : null}

          {visible.map((d) => (
            <DishCard
              key={d.id}
              dish={d}
              loading={busy.includes(d.id)}
              suggestions={d.unsure ? suggest(d) : []}
              onEdit={() => setEditingId(d.id)}
              onConfirm={() => onSaveDish({ ...d, unsure: false }, false)}
              onRename={(name) => onRename(d, name)}
              onRetry={() => onRetry(d)}
            />
          ))}

          <RemovedDishes dishes={removed} onRestore={(d) => onSaveDish({ ...d, removed: undefined }, false)} />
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
        <Text style={[text.sub, { color: c.text }]}>{t.meal.at(t.clock(meal.createdAt))}</Text>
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
  bar: { flexDirection: 'row', gap: 12, paddingHorizontal: 24, paddingVertical: 10 },
  back: { position: 'absolute', left: 16 },
  time: { position: 'absolute', right: 16, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
});

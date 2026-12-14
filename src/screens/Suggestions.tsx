// Ăn gì cho phần còn lại trong ngày.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { haptic } from '../haptic';
import { useT } from '../i18n';
import { newId } from '../logic';
import { favourites, suggest, type Food } from '../suggest';
import { useTheme } from '../theme';
import type { Meal } from '../types';
import { Button, Card } from '../ui';

export function Suggestions({ meals, kcalLeft, proteinLeft, onAdd }: { meals: Meal[]; kcalLeft: number; proteinLeft: number; onAdd: (meal: Meal) => void }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const options = open ? suggest(kcalLeft, proteinLeft, favourites(meals), page) : [];
  const name = (f: Food) => f.name ?? t.foods[f.id];

  function add(foods: Food[]) {
    haptic.success();
    onAdd({
      id: newId(),
      createdAt: Date.now(),
      dishes: foods.map((f) => ({ id: newId(), name: name(f), method: 'khác', grams: f.grams, kcal: f.kcal, protein: f.protein, carbs: f.carbs, fat: f.fat, ingredients: [] })),
    });
    setOpen(false);
  }

  // Hết calo rồi thì không gợi ý ăn thêm.
  if (kcalLeft < 100) return null;
  if (!open) return <Button label={t.suggest.open} kind="ghost" onPress={() => setOpen(true)} />;

  return (
    <Card>
      <View style={styles.between}>
        <Text style={text.name}>{t.suggest.title}</Text>
        <Button label={t.suggest.close} kind="link" onPress={() => setOpen(false)} />
      </View>
      <Text style={text.sub}>{t.suggest.left(t.fmt(kcalLeft), t.fmt(Math.max(0, Math.round(proteinLeft))))}</Text>
      {options.map((o) => (
        <View key={o.foods.map((f) => f.id).join()} style={[styles.option, { borderTopColor: c.line }]}>
          {o.foods.map((f) => (
            <View key={f.id} style={styles.between}>
              <Text style={[text.bold, { flex: 1 }]}>{name(f)}</Text>
              <Text style={text.sub}>{t.suggest.grams(t.fmt(f.grams))}</Text>
            </View>
          ))}
          <View style={styles.between}>
            <Text style={num(18)}>{t.suggest.total(t.fmt(o.kcal), t.fmt(Math.round(o.protein)))}</Text>
            <Button label={t.suggest.add} kind="link" onPress={() => add(o.foods)} />
          </View>
        </View>
      ))}
      <Button label={t.suggest.more} kind="ghost" onPress={() => setPage(page + 1)} />
      <Text style={text.caption}>{t.suggest.note}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  option: { borderTopWidth: 1, paddingTop: 8 },
});

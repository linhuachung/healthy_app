// Món đã xóa hoặc không ăn, có nút lấy lại.
import { StyleSheet, Text, View } from 'react-native';
import type { Dish } from '../../domain/meals/types.ts';
import { useT } from '../../i18n/LangContext';
import { Button } from '../../ui/components';
import { useTheme } from '../../ui/theme';

export function RemovedDishes({ dishes, onRestore }: { dishes: Dish[]; onRestore: (dish: Dish) => void }) {
  const { text } = useTheme();
  const t = useT();
  return (
    <>
      {dishes.map((d) => (
        <View key={d.id} style={styles.row}>
          <Text style={[text.sub, { flex: 1 }]}>{t.meal.removed(d.name, d.removed === 'wrong')}</Text>
          <Button label={t.meal.restore} kind="link" onPress={() => onRestore(d)} />
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingHorizontal: 12 } });

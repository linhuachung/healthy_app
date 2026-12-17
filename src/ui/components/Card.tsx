import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';

export function Card({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return <View style={[styles.card, { backgroundColor: c.surface }]}>{children}</View>;
}

const styles = StyleSheet.create({ card: { borderRadius: 20, padding: 16, gap: 12 } });

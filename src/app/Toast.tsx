import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '../i18n/LangContext';
import { useTheme } from '../ui/theme';

export interface ToastData {
  kind: 'recognized' | 'deleted';
  count?: number;
  run: () => void;
}

/** Thanh báo nổi, tự tắt sau 6 giây. */
export function useToastTimeout(toast: ToastData | null, clear: () => void) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(clear, 6000);
    return () => clearTimeout(timer);
  }, [toast]);
}

export function Toast({ toast, onClose }: { toast: ToastData; onClose: () => void }) {
  const { c, text } = useTheme();
  const t = useT();
  return (
    <View accessibilityLiveRegion="polite" style={[styles.toast, { backgroundColor: c.raised, borderColor: c.line }]}>
      <Text style={[text.bold, { flex: 1 }]}>{toast.kind === 'deleted' ? t.app.mealDeleted : t.app.recognized(toast.count ?? 0)}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          toast.run();
          onClose();
        }}
        style={styles.action}
      >
        <Text style={[text.bold, { textDecorationLine: 'underline' }]}>{toast.kind === 'deleted' ? t.app.undo : t.app.view}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', left: 12, right: 12, bottom: 88, minHeight: 56, borderRadius: 16, borderWidth: 1, paddingLeft: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  action: { minHeight: 54, paddingHorizontal: 16, justifyContent: 'center' },
});

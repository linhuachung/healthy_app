// Quét mã vạch bằng camera. Gõ tay được khi mã bị mờ.
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { cleanCode, validCode } from '../barcode';
import { haptic } from '../haptic';
import { useT } from '../i18n';
import { useTheme } from '../theme';
import { Button, Field, IconButton } from '../ui';

export const hasScanner = true;

export function Scanner({ onCode, onClose }: { onCode: (code: string) => void; onClose: () => void }) {
  const { c, text } = useTheme();
  const t = useT();
  const [permission, request] = useCameraPermissions();
  const [typed, setTyped] = useState('');
  const sent = useRef(false);

  function send(code: string) {
    if (sent.current || !validCode(cleanCode(code))) return;
    sent.current = true;
    haptic.success();
    onCode(cleanCode(code));
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
          <KeyboardAvoidingView behavior="padding" style={{ flex: 1, padding: 16, gap: 12 }}>
            <View style={styles.header}>
              <IconButton icon="back" label={t.meal.back} onPress={onClose} />
              <Text style={text.heading}>{t.barcode.title}</Text>
            </View>
            <View style={[styles.view, { backgroundColor: c.surface }]}>
              {permission?.granted ? (
                <CameraView
                  style={StyleSheet.absoluteFill}
                  barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
                  onBarcodeScanned={(r) => send(r.data)}
                />
              ) : (
                <View style={{ gap: 12, padding: 24 }}>
                  <Text style={[text.body, { textAlign: 'center' }]}>{t.barcode.needCamera}</Text>
                  {permission?.canAskAgain ? <Button label={t.barcode.allow} onPress={request} /> : null}
                </View>
              )}
            </View>
            <Text style={text.sub}>{t.barcode.hint}</Text>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
              <Field label={t.barcode.typed} value={typed} onChangeText={setTyped} keyboardType="number-pad" maxLength={14} />
              <Button label={t.barcode.find} disabled={!validCode(cleanCode(typed))} onPress={() => send(typed)} />
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  view: { flex: 1, borderRadius: 20, overflow: 'hidden', justifyContent: 'center' },
});

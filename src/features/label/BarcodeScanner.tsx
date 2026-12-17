// Quét mã vạch bằng camera. Gõ tay được khi mã bị mờ.
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { CodeScanner } from 'react-native-vision-camera-barcode-scanner';
import { cleanCode, validCode } from '../../domain/label/product.ts';
import { useT } from '../../i18n/LangContext';
import { useServices } from '../../services/ServicesContext';
import { Button, Field, IconButton } from '../../ui/components';
import { useTheme } from '../../ui/theme';

export function BarcodeScanner({ onCode, onClose }: { onCode: (code: string) => void; onClose: () => void }) {
  const { c, text } = useTheme();
  const t = useT();
  const { haptics } = useServices();
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const [typed, setTyped] = useState('');
  const sent = useRef(false);

  useEffect(() => {
    if (!hasPermission && canRequestPermission) requestPermission();
  }, [hasPermission, canRequestPermission, requestPermission]);

  function send(code: string) {
    if (sent.current || !validCode(cleanCode(code))) return;
    sent.current = true;
    haptics.success();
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
              {hasPermission && device ? (
                <CodeScanner
                  style={StyleSheet.absoluteFill}
                  isActive
                  barcodeFormats={['ean-13', 'ean-8', 'upc-a', 'upc-e']}
                  onBarcodeScanned={(found) => found.forEach((b) => send(b.rawValue ?? ''))}
                  onError={() => {}}
                />
              ) : (
                <View style={{ gap: 12, padding: 24 }}>
                  <Text style={[text.body, { textAlign: 'center' }]}>{t.barcode.needCamera}</Text>
                  <Button label={t.barcode.allow} onPress={() => (canRequestPermission ? requestPermission() : Linking.openSettings())} />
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

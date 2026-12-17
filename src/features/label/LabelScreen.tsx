// Tab Quét nhãn: chụp tối đa 3 ảnh hoặc quét mã vạch.
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { canAddToDiary, mealFromLabel } from '../../domain/label/portion.ts';
import type { LabelResult } from '../../domain/label/types.ts';
import type { Meal } from '../../domain/meals/types.ts';
import type { Settings } from '../../domain/settings/settings.ts';
import { errorText } from '../../i18n/index.ts';
import { useT } from '../../i18n/LangContext';
import { useServices } from '../../services/ServicesContext';
import { Viewfinder } from '../../ui/art';
import { Button, Notice } from '../../ui/components';
import { useTheme } from '../../ui/theme';
import { AddToDiarySheet, eatenGrams } from './AddToDiarySheet';
import { BarcodeScanner } from './BarcodeScanner';
import { LabelResultView } from './LabelResultView';
import { useLabelAnalysis } from './useLabelAnalysis';

export function LabelScreen({ settings, eatenToday, onAdd }: { settings: Settings; eatenToday: number; onAdd: (meal: Meal) => void }) {
  const { c, text } = useTheme();
  const t = useT();
  const { haptics } = useServices();
  const { photos, result, eaten, setEaten, busy, error, skipped, scanning, setScanning, fromBarcode, reset, add, analyze, scanned } = useLabelAnalysis(settings);

  function addToDiary(label: LabelResult) {
    onAdd(mealFromLabel(label, eatenGrams(eaten), photos[0]?.thumb, t.label.product));
    haptics.success();
    reset();
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.between}>
          <Text style={text.title}>{t.label.title}</Text>
          {(photos.length || result) && !busy ? <Button label={t.label.reset} kind="link" onPress={() => reset()} /> : null}
        </View>
        {!result ? <Text style={text.sub}>{t.label.intro}</Text> : null}

        {photos.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {photos.map((p, i) => (
              <Image key={i} source={{ uri: p.thumb }} style={{ width: 52, height: 52, borderRadius: 12 }} />
            ))}
            {!busy && (result || photos.length < 3) ? (
              <View style={{ marginLeft: 'auto' }}>
                <Button label={result ? t.label.scanAnother : t.label.addPhoto} kind="ghost" icon="plus" onPress={() => add('camera')} />
              </View>
            ) : null}
          </View>
        ) : result ? null : (
          <View style={[styles.frame, { backgroundColor: c.surface }]}>
            <Viewfinder kind="label" />
          </View>
        )}
        {error ? <Notice tone="bad">{errorText(t, error)}</Notice> : null}

        {busy ? (
          <View style={{ padding: 24, gap: 10, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={c.text} />
            <Text style={text.sub}>{photos.length ? t.label.reading : t.barcode.looking}</Text>
          </View>
        ) : !result ? (
          <View style={{ gap: 10 }}>
            {photos.length ? <Button label={t.label.analyze} onPress={analyze} /> : <Button label={t.label.shoot} icon="camera" onPress={() => add('camera')} />}
            {photos.length < 3 ? <Button label={t.label.library} kind="ghost" icon="image" onPress={() => add('library')} /> : <Text style={text.sub}>{t.label.maxPhotos}</Text>}
            {!photos.length ? <Button label={t.barcode.scan} kind="ghost" icon="scan" onPress={() => setScanning(true)} /> : null}
          </View>
        ) : null}

        {result ? <LabelResultView result={result} fromBarcode={fromBarcode} skipped={skipped} photoCount={photos.length} /> : null}
      </ScrollView>
      {scanning ? <BarcodeScanner onCode={scanned} onClose={() => setScanning(false)} /> : null}

      {result && canAddToDiary(result) ? (
        <AddToDiarySheet result={result} eaten={eaten} onEaten={setEaten} eatenToday={eatenToday} kcalTarget={settings.kcalTarget} onAdd={() => addToDiary(result)} />
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 24, paddingTop: 6, paddingBottom: 24, gap: 14 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  frame: { width: '100%', maxWidth: 360, alignSelf: 'center', aspectRatio: 392 / 420, borderRadius: 20, overflow: 'hidden' },
});

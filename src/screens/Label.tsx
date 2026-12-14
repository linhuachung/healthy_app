import { useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { maxImages } from '../ai/provider';
import { analyzeLabel, analyzeProduct } from '../analyze';
import { Viewfinder } from '../art';
import { lookup } from '../barcode';
import { Scanner } from '../device/scanner';
import { haptic } from '../haptic';
import { Icon } from '../icons';
import { takePhoto, type Photo } from '../image';
import { errorText, useT } from '../i18n';
import { newId, parseNumber } from '../logic';
import { useTheme } from '../theme';
import type { LabelResult, Meal, Settings } from '../types';
import { Button, Field, Notice } from '../ui';
import { Segments } from '../viz';

const STEPS = ['limit', 'ok', 'good'] as const;
const TONE = { limit: 'bad', ok: 'warn', good: 'good' } as const;

const ROWS = ['carbs', 'fat', 'sugar', 'satFat', 'sodiumMg'] as const;

export function Label({ settings, eatenToday, onAdd }: { settings: Settings; eatenToday: number; onAdd: (meal: Meal) => void }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const rowName = { carbs: t.carbs, fat: t.fat, sugar: t.label.sugar, satFat: t.label.satFat, sodiumMg: t.label.sodium };
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [result, setResult] = useState<LabelResult | null>(null);
  const [eaten, setEaten] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [skipped, setSkipped] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [fromBarcode, setFromBarcode] = useState(false);

  function reset(next: Photo[] = []) {
    setPhotos(next);
    setResult(null);
    setEaten('');
    setError('');
    setSkipped(0);
    setFromBarcode(false);
  }

  async function add(source: 'camera' | 'library') {
    setError('');
    try {
      const photo = await takePhoto(source);
      if (!photo) return;
      // Đã có kết quả thì ảnh mới là của sản phẩm mới.
      reset(result ? [photo] : [...photos, photo].slice(0, 3));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'photo_failed');
    }
  }

  async function analyze() {
    setBusy(true);
    setError('');
    try {
      const label = await analyzeLabel(photos, settings);
      setSkipped(Math.max(0, photos.length - (await maxImages())));
      setResult(label);
      haptic.success();
    } catch (e) {
      haptic.error();
      setError(e instanceof Error ? e.message : 'unknown');
    } finally {
      setBusy(false);
    }
  }

  async function scanned(code: string) {
    setScanning(false);
    reset();
    setBusy(true);
    try {
      const label = await analyzeProduct(await lookup(code), settings);
      setResult(label);
      setFromBarcode(true);
      haptic.success();
    } catch (e) {
      haptic.error();
      setError(e instanceof Error ? e.message : 'unknown');
    } finally {
      setBusy(false);
    }
  }

  const grams = Math.round(parseNumber(eaten));
  const part = (v: number) => Math.round(Math.max(0, v) * grams) / 100;
  const canAdd = Boolean(result?.readable && result.per100.kcal >= 0);
  const missing = result ? (['protein', 'carbs', 'fat'] as const).filter((k) => result.per100[k] < 0).map((k) => t[k].toLowerCase()) : [];

  function addToDiary(label: LabelResult) {
    const { per100 } = label;
    onAdd({
      id: newId(),
      createdAt: Date.now(),
      thumb: photos[0]?.thumb,
      dishes: [
        {
          id: newId(),
          name: label.product || t.label.product,
          method: 'khác',
          grams,
          kcal: Math.round(part(per100.kcal)),
          protein: part(per100.protein),
          carbs: part(per100.carbs),
          fat: part(per100.fat),
          ingredients: [],
        },
      ],
    });
    haptic.success();
    reset();
  }

  const rating = result?.readable ? result.rating : null;
  const tone = rating ? c[TONE[rating]] : c.text;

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

        {result && !result.readable ? <Notice>{result.summary || t.label.unreadable}</Notice> : null}
        {result?.readable && rating ? (
          <>
            <View style={{ gap: 6 }}>
              <Text style={[text.title, { fontSize: 22, lineHeight: 32 }]}>{result.product || t.label.product}</Text>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {STEPS.map((step) => {
                  const on = step === result.rating;
                  return (
                    <View key={step} style={{ flex: 1, gap: 2 }}>
                      <View style={{ height: 8, borderRadius: 2, backgroundColor: on ? c[TONE[step]] : c.off }} />
                      <View style={{ flexDirection: 'row', gap: 4, justifyContent: 'center', alignItems: 'center' }}>
                        {on ? <Icon name="check" size={14} tint={tone} stroke={2.6} /> : null}
                        <Text style={[text.caption, on && { color: c.text, fontFamily: 'BeVietnamPro-SemiBold' }]}>{t.label.rating[step]}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
              <Text style={text.body}>
                <Text style={{ fontFamily: 'BeVietnamPro-SemiBold', color: tone }}>{t.label.verdict[rating]}</Text> {result.summary}
              </Text>
              {result.reasons.map((r) => (
                <Text key={r} style={text.sub}>
                  • {r}
                </Text>
              ))}
              <Text style={text.sub}>{t.label.disclaimer}</Text>
              {fromBarcode ? <Text style={text.caption}>{t.barcode.source}</Text> : null}
            </View>
            {skipped ? <Notice>{t.label.skipped(photos.length - skipped, skipped)}</Notice> : null}

            <View style={[styles.table, { backgroundColor: c.surface }]}>
              <Text style={text.sub}>{t.label.per100}</Text>
              <View style={{ flexDirection: 'row', gap: 24 }}>
                {(
                  [
                    ['kcal', 'kcal'],
                    ['protein', t.label.proteinUnit],
                  ] as const
                ).map(([key, unit]) => (
                  <View key={key} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    {key === 'protein' ? <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: c.protein }} /> : null}
                    <Text style={num(result.per100[key] < 0 ? 22 : 40, c.text, true)}>
                      {result.per100[key] < 0 ? t.label.notStated : t.fmt(result.per100[key])}
                      <Text style={{ fontFamily: 'Saira-Light', fontSize: 15, color: c.muted }}> {unit}</Text>
                    </Text>
                  </View>
                ))}
              </View>
              <View style={styles.grid}>
                {ROWS.map((key) => (
                  <View key={key} style={[styles.kv, { borderTopColor: c.line }]}>
                    <Text style={text.sub}>{rowName[key]}</Text>
                    <Text style={result.per100[key] < 0 ? text.sub : num(16)}>{result.per100[key] < 0 ? t.label.notStated : `${t.fmt(result.per100[key])} ${key === 'sodiumMg' ? 'mg' : 'g'}`}</Text>
                  </View>
                ))}
              </View>
            </View>

            {result.flags.length ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <Text style={text.name}>{t.label.flags}</Text>
                {result.flags.map((flag) => (
                  <View key={flag} style={[styles.tag, { borderColor: c.warn }]}>
                    <Icon name="warn" size={14} tint={c.warn} stroke={2} />
                    <Text style={[text.sub, { color: c.warn }]}>{flag}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            {result.ingredients.length ? (
              <View>
                <Text style={text.name}>{t.label.ingredients}</Text>
                <Text style={text.sub}>{result.ingredients.join(', ')}</Text>
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>
      {scanning ? <Scanner onCode={scanned} onClose={() => setScanning(false)} /> : null}

      {canAdd && result ? (
        <View style={[styles.sheet, { backgroundColor: c.raised }]}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-end' }}>
            <View style={{ width: 200, flexDirection: 'row' }}>
              <Field big label={t.label.eaten} value={eaten} onChangeText={setEaten} keyboardType="decimal-pad" />
            </View>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              {grams > 0 ? (
                <>
                  <Text style={num(22)}>
                    +{t.fmt(Math.round(part(result.per100.kcal)))}
                    <Text style={{ fontFamily: 'Saira-Light', fontSize: 13, color: c.muted }}> kcal</Text>
                  </Text>
                  <Text style={text.sub}>{t.label.plusProtein(t.fmt(part(result.per100.protein)))}</Text>
                </>
              ) : null}
            </View>
          </View>
          {grams > 0 && missing.length ? <Text style={text.caption}>{t.label.missing(missing.join(', '))}</Text> : null}
          <Segments
            value={eatenToday + part(result.per100.kcal)}
            prev={eatenToday}
            cells={78}
            per={settings.kcalTarget / 78}
            height={12}
            gap={2}
            hi={c.energy}
            lo={c.energyPrev}
          />
          <View style={styles.between}>
            <Text style={text.caption}>{grams > 0 ? t.label.afterAdd : t.label.eatenToday}</Text>
            <Text style={text.caption}>
              {t.fmt(Math.round(eatenToday + part(result.per100.kcal)))} / {t.fmt(settings.kcalTarget)} kcal
            </Text>
          </View>
          <Button label={t.label.add} disabled={grams <= 0} onPress={() => addToDiary(result)} />
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 24, paddingTop: 6, paddingBottom: 24, gap: 14 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  frame: { width: '100%', maxWidth: 360, alignSelf: 'center', aspectRatio: 392 / 420, borderRadius: 20, overflow: 'hidden' },
  table: { marginHorizontal: -12, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, gap: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  kv: { width: '46%', minHeight: 30, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6, borderTopWidth: 1 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2 },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 14, gap: 6 },
});

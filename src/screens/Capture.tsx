import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg from 'react-native-svg';
import { Corners, ShutterRing, Viewfinder } from '../art';
import { haptic } from '../haptic';
import { Icon } from '../icons';
import type { Photo } from '../image';
import { errorText, useT } from '../i18n';
import { useTheme } from '../theme';
import { Button, Notice } from '../ui';

/** Một lượt phân tích ảnh; do App giữ để chuyển tab không mất. */
export interface Job {
  id: string;
  photo: Photo;
  status: 'busy' | 'error' | 'empty';
  error?: string;
  startedAt: number;
}

/** Vạch quét dọc ảnh trong lúc chờ. */
function ScanLine({ height }: { height: number }) {
  const { c } = useTheme();
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced) return;
      const step = (toValue: number) => Animated.timing(y, { toValue, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' });
      loop = Animated.loop(Animated.sequence([step(1), step(0)]));
      loop.start();
    });
    return () => loop?.stop();
  }, [y]);
  return <Animated.View style={[styles.scan, { backgroundColor: c.text, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [12, Math.max(12, height - 15)] }) }] }]} />;
}

function Waiting({ since }: { since: number }) {
  const { text } = useTheme();
  const t = useT();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.round((now - since) / 1000));
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Text style={text.heading}>{t.capture.working(seconds)}</Text>
      <Text style={[text.sub, { textAlign: 'center' }]}>
        {seconds > 45 ? t.capture.slow : t.capture.usually}
      </Text>
    </View>
  );
}

export function Capture({
  job,
  error,
  left,
  onPick,
  onRetry,
  onDiscard,
  onManual,
}: {
  job: Job | null;
  /** Lỗi khi mở camera hoặc xử lý ảnh. */
  error: string;
  /** Calo và đạm còn lại trong ngày. */
  left: { kcal: number; protein: number };
  onPick: (source: 'camera' | 'library') => void;
  onRetry: () => void;
  onDiscard: () => void;
  onManual: () => void;
}) {
  const { c, text } = useTheme();
  const t = useT();
  const [panel, setPanel] = useState(0);
  const strong = { color: c.text, fontFamily: 'BeVietnamPro-SemiBold' };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View>
        <Text style={text.title}>{t.capture.title}</Text>
        <Text style={text.sub}>
          {left.kcal >= 0 ? (
            <>
              {t.capture.leftStart}
              <Text style={strong}>{t.fmt(left.kcal)} kcal</Text>
            </>
          ) : (
            <>
              {t.capture.overStart}
              <Text style={[strong, { color: c.warn }]}>{t.fmt(-left.kcal)} kcal</Text>
            </>
          )}
          {left.protein > 0 ? (
            <>
              {t.capture.and}
              <Text style={strong}>{t.capture.gramsProtein(t.fmt(Math.round(left.protein)))}</Text>
            </>
          ) : (
            t.capture.proteinDone
          )}
        </Text>
      </View>
      {error ? <Notice tone="bad">{errorText(t, error)}</Notice> : null}

      <View style={[styles.panel, { backgroundColor: c.surface }]} onLayout={(e) => setPanel(e.nativeEvent.layout.height)}>
        {job ? (
          <>
            <Image source={{ uri: job.photo.thumb }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <View style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox="0 0 392 420">
                <Corners />
              </Svg>
            </View>
            {job.status === 'busy' ? <ScanLine height={panel} /> : null}
          </>
        ) : (
          <>
            <Viewfinder kind="meal" />
            <Text style={[text.bold, styles.frameText]}>{t.capture.frame}</Text>
          </>
        )}
      </View>

      {job?.status === 'busy' ? (
        <>
          <Waiting since={job.startedAt} />
          <Button label={t.capture.cancel} kind="link" onPress={onDiscard} />
          <Text style={[text.caption, { textAlign: 'center' }]}>{t.capture.cancelNote}</Text>
        </>
      ) : null}
      {job?.status === 'error' ? (
        <View style={{ gap: 10 }}>
          <Notice tone="bad">{errorText(t, job.error ?? 'unknown')}</Notice>
          <Button label={t.capture.retry} onPress={onRetry} />
          <Button label={t.capture.another} kind="ghost" icon="camera" onPress={() => onPick('camera')} />
          <Button label={t.capture.discard} kind="link" onPress={onDiscard} />
        </View>
      ) : null}
      {job?.status === 'empty' ? (
        <View style={{ gap: 10 }}>
          <Notice>{t.capture.noFood}</Notice>
          <Button label={t.capture.again} icon="camera" onPress={() => onPick('camera')} />
          <Button label={t.capture.manual} kind="ghost" onPress={onManual} />
          <Button label={t.capture.discard} kind="link" onPress={onDiscard} />
        </View>
      ) : null}

      {!job ? (
        <>
          <View style={{ gap: 10 }}>
            <View style={styles.tip}>
              <Icon name="camera" size={22} tint={c.muted} />
              <Text style={[text.body, { flex: 1 }]}>{t.capture.tipAngle}</Text>
            </View>
            <View style={styles.tip}>
              <Icon name="chopsticks" size={22} tint={c.muted} />
              <Text style={[text.body, { flex: 1 }]}>{t.capture.tipScale}</Text>
            </View>
          </View>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" accessibilityLabel={t.capture.library} onPress={() => onPick('library')} style={({ pressed }) => [styles.side, pressed && { opacity: 0.6 }]}>
              <View style={[styles.library, { backgroundColor: c.raised }]}>
                <Icon name="image" />
              </View>
              <Text style={[text.sub, { textAlign: 'center' }]}>{t.capture.libraryShort}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.capture.shoot}
              onPress={() => {
                haptic.tap();
                onPick('camera');
              }}
              style={({ pressed }) => [styles.shutter, pressed && { transform: [{ scale: 0.97 }] }]}
            >
              <View>
                <ShutterRing />
                <View style={[StyleSheet.absoluteFill, styles.center]}>
                  <Icon name="camera" size={26} tint={c.bg} stroke={2} />
                </View>
              </View>
              <Text style={text.bold}>{t.capture.shoot}</Text>
            </Pressable>
            <View style={styles.side} />
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 24, paddingTop: 6, paddingBottom: 24, gap: 14 },
  panel: { width: '100%', maxWidth: 392, alignSelf: 'center', aspectRatio: 392 / 420, borderRadius: 20, overflow: 'hidden' },
  frameText: { position: 'absolute', left: 0, right: 0, bottom: '3%', textAlign: 'center' },
  scan: { position: 'absolute', left: 16, right: 16, top: 0, height: 3, borderRadius: 2, opacity: 0.85 },
  tip: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  side: { width: 96, alignItems: 'center', gap: 6 },
  library: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  shutter: { alignItems: 'center', gap: 4 },
  center: { alignItems: 'center', justifyContent: 'center' },
});

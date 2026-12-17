import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet } from 'react-native';
import { useTheme } from '../../ui/theme';

/** Vạch quét dọc ảnh trong lúc chờ. */
export function ScanLine({ height }: { height: number }) {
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

const styles = StyleSheet.create({
  scan: { position: 'absolute', left: 16, right: 16, top: 0, height: 3, borderRadius: 2, opacity: 0.85 },
});

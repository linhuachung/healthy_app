// Các hình đo: đồng hồ calo trong ngày và thanh vạch.
import { useState } from 'react';
import { StyleSheet, Text, View, type TextStyle } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { useT } from './i18n';
import { totals } from './logic';
import { useTheme } from './theme';
import type { Meal } from './types';

/** Thanh chia ô: phần đã có từ trước (mờ) rồi phần mới (sáng), ô lẻ tô một phần. */
export function Segments({
  value,
  prev = 0,
  cells,
  per,
  height,
  gap = 3,
  hi,
  lo,
}: {
  value: number;
  prev?: number;
  cells: number;
  per: number;
  height: number;
  gap?: number;
  hi: string;
  lo?: string;
}) {
  const { c } = useTheme();
  const count = Math.max(1, Math.min(78, cells));
  const width = (392 - gap * (count - 1)) / count;
  const parts: [number, number, string][] = [
    [0, prev, lo ?? hi],
    [prev, value, hi],
  ];
  return (
    <Svg width="100%" height={height} viewBox={`0 0 392 ${height}`} preserveAspectRatio="none">
      {Array.from({ length: count }, (_, i) => {
        const x = i * (width + gap);
        return [
          <Rect key={i} x={x} y={0} width={width} height={height} rx={1.5} fill={c.off} />,
          ...parts.map(([from, to, fill], j) => {
            const a = Math.max(i * per, from);
            const b = Math.min((i + 1) * per, to);
            return b > a ? <Rect key={`${i}-${j}`} x={x + (width * (a - i * per)) / per} y={0} width={(width * (b - a)) / per} height={height} fill={fill} /> : null;
          }),
        ];
      })}
    </Svg>
  );
}

const TICKS = 78;
const START = 135;
const SWEEP = 270;
const CX = 220;
const CY = 160;

const point = (r: number, deg: number) => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)];
const arc = (r: number, from: number, to: number) => {
  const [x0, y0] = point(r, from);
  const [x1, y1] = point(r, to);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
const hhmm = (ts: number) => new Date(ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

/** Đồng hồ calo: 78 vạch là mục tiêu ngày, vành trong chia cung theo từng bữa. */
export function DayDial({ meals, target }: { meals: Meal[]; target: number }) {
  const { c, text, num } = useTheme();
  const t = useT();
  const [width, setWidth] = useState(0);
  const s = width / 440;

  const list = [...meals].sort((a, b) => a.createdAt - b.createdAt).map((m) => ({ id: m.id, at: m.createdAt, ...totals(m.dishes) }));
  const sum = totals(meals.flatMap((m) => m.dishes));
  const left = target - sum.kcal;
  const per = target / TICKS;
  const angle = (kcal: number) => START + SWEEP * Math.min(1, Math.max(0, kcal / target));
  const now = angle(sum.kcal);

  let acc = 0;
  const slices = list.map((m) => {
    const from = angle(acc);
    acc += m.kcal;
    return { ...m, from, to: angle(acc) };
  });
  // Nhiều bữa thì chỉ ghi giờ cho cung đủ dài, khỏi chồng chữ.
  const labelled = slices.filter((m) => m.to - m.from >= (slices.length > 4 ? 22 : 10));

  /** Đặt chữ theo đường chân chữ, tọa độ của hình 440 x 292. */
  const at = (baseline: number, look: TextStyle, box: object, value: React.ReactNode, key?: string) => {
    const size = (look.fontSize as number) ?? 13;
    const line = (look.lineHeight as number) ?? size * 1.3;
    const k = String(look.fontFamily).startsWith('Saira-Medium') ? 0.348 : 0.368;
    return (
      <Text key={key} allowFontScaling={false} style={[look, styles.abs, { top: baseline * s - line / 2 - k * size }, box]}>
        {value}
      </Text>
    );
  };
  const middle = { left: 0, right: 0, textAlign: 'center' as const };
  const big = t.fmt(Math.abs(left));

  return (
    <View onLayout={(e) => setWidth(Math.min(440, e.nativeEvent.layout.width))} style={{ alignItems: 'center' }}>
      <View style={{ width: width || '100%', height: 292 * s }}>
        {width ? (
          <>
            <Svg width={width} height={292 * s} viewBox="0 0 440 292" fill="none">
              {Array.from({ length: TICKS }, (_, i) => {
                const a = START + ((i + 0.5) * SWEEP) / TICKS;
                const [x0, y0] = point(130, a);
                const [x1, y1] = point(150, a);
                return <Line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={(i + 0.5) * per <= sum.kcal ? c.energy : c.off} strokeWidth={4} />;
              })}
              {slices.map((m) => (m.to - m.from > 5 ? <Path key={m.id} d={arc(120, m.from + 2, m.to - 2)} stroke={c.energy} strokeWidth={3} /> : null))}
              {now < START + SWEEP - 3 ? <Path d={arc(120, now + 1.3, START + SWEEP)} stroke={c.off} strokeWidth={1} /> : null}
              <Line x1={point(123, now)[0]} y1={point(123, now)[1]} x2={point(156, now)[0]} y2={point(156, now)[1]} stroke={c.text} strokeWidth={2.5} strokeLinecap="round" />
            </Svg>
            {labelled.map((m) => {
              const [x, y] = point(99, (m.from + m.to) / 2);
              return at(y + 4, { ...num(12 * Math.max(s, 0.9), c.muted) }, { left: x * s - 24, width: 48, textAlign: 'center' }, hhmm(m.at), m.id);
            })}
            {at(182, { ...num((big.length > 3 ? 64 : 80) * s, c.text, true) }, middle, big)}
            {at(208, { ...text.body, color: left < 0 ? c.warn : c.muted }, middle, left < 0 ? t.dial.over : t.dial.left)}
            {at(
              248,
              num(20 * s),
              middle,
              <>
                {t.fmt(sum.kcal)}
                <Text style={{ fontFamily: 'Saira-Light', color: c.muted }}> / {t.fmt(target)}</Text>
              </>,
            )}
            {at(272, text.caption, middle, t.dial.perTick(t.fmt(Math.round(per))))}
            {(
              [
                ['left', t.carbs, sum.carbs],
                ['right', t.fat, sum.fat],
              ] as const
            ).map(([side, label, grams]) => (
              <View key={side} style={[StyleSheet.absoluteFill]} pointerEvents="none">
                {at(
                  262,
                  num(26 * s),
                  { [side]: 24 * s },
                  <>
                    {t.fmt(Math.round(grams))}
                    <Text style={{ fontFamily: 'Saira-Light', fontSize: 15 * s, color: c.muted }}> g</Text>
                  </>,
                )}
                {at(284, text.sub, { [side]: 24 * s }, label)}
              </View>
            ))}
          </>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ abs: { position: 'absolute' } });

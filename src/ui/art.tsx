// Hình hướng dẫn chụp (nét vẽ, không phải camera sống) và vành nút chụp.
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { useTheme } from './theme';

/** Bốn góc khung ngắm trong hình 392 x 420. */
export function Corners() {
  const { c } = useTheme();
  return (
    <>
      {(
        [
          [14, 14, 1, 1],
          [378, 14, -1, 1],
          [14, 406, 1, -1],
          [378, 406, -1, -1],
        ] as const
      ).map(([x, y, sx, sy]) => (
        <Path key={`${x}-${y}`} d={`M${x} ${y + 30 * sy}V${y + 10 * sy}Q${x} ${y} ${x + 10 * sx} ${y}H${x + 30 * sx}`} stroke={c.text} strokeWidth={3} strokeLinecap="round" fill="none" />
      ))}
    </>
  );
}

export function Viewfinder({ kind }: { kind: 'meal' | 'label' }) {
  const { c } = useTheme();
  return (
    <Svg width="100%" height="100%" viewBox="0 0 392 420" fill="none">
      {Array.from({ length: 72 }, (_, i) => {
        const a = (i * 5 * Math.PI) / 180;
        const major = i % 18 === 0;
        const r = major ? 170 : 176;
        return (
          <Line key={i} x1={196 + r * Math.cos(a)} y1={196 + r * Math.sin(a)} x2={196 + 184 * Math.cos(a)} y2={196 + 184 * Math.sin(a)} stroke={major ? c.muted : c.line} strokeWidth={major ? 2 : 1.5} />
        );
      })}
      {kind === 'meal' ? (
        <G stroke={c.muted} strokeWidth={1.5} strokeLinecap="round">
          <Circle cx={178} cy={206} r={96} />
          <Circle cx={178} cy={206} r={72} opacity={0.55} />
          <Path d="M140 196q8-34 46-30q30 8 20 36q-14 24-46 18q-24-6-20-24Z" />
          <Path d="M192 230q24-20 46-4q0 22-24 26q-22 0-22-22Z" />
          <Circle cx={270} cy={124} r={44} fill={c.surface} />
          <Circle cx={270} cy={124} r={32} opacity={0.55} />
          <Path d="M288 320L330 176M304 324L338 178" />
        </G>
      ) : (
        <G stroke={c.muted} strokeWidth={1.5} strokeLinecap="round">
          <Rect x={112} y={84} width={168} height={224} rx={8} />
          <Path d="M130 112h132" strokeWidth={6} />
          <Path d="M130 134h132M130 164h70M234 164h28M130 188h54M234 188h28M130 212h82M234 212h28M130 236h62M234 236h28M130 270h132M130 286h96" />
        </G>
      )}
      <Corners />
    </Svg>
  );
}

export function ShutterRing() {
  const { c } = useTheme();
  return (
    <Svg width={104} height={104} viewBox="0 0 104 104">
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i * 7.5 * Math.PI) / 180;
        return <Line key={i} x1={52 + 45 * Math.cos(a)} y1={52 + 45 * Math.sin(a)} x2={52 + 51 * Math.cos(a)} y2={52 + 51 * Math.sin(a)} stroke={c.muted} strokeWidth={2} />;
      })}
      <Circle cx={52} cy={52} r={39} fill={c.text} />
    </Svg>
  );
}

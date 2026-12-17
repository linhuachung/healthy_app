// Thanh vạch đo.
import Svg, { Rect } from 'react-native-svg';
import { useTheme } from './theme';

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

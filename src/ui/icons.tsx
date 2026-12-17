import Svg, { Path } from 'react-native-svg';
import { useTheme } from './theme';

const PATHS = {
  dial: 'M4.6 18.4A9.5 9.5 0 1 1 19.4 18.4M12 13l4-4',
  camera: 'M4 8h3l1.8-2.5h6.4L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM12 16.500a3.400 3.400 0 1 0 0-6.800 3.400 3.400 0 0 0 0 6.800Z',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9v6M11 9v6M13.500 9v6M16.500 9v6',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',
  dumbbell: 'M7 7v10M4 9.500v5M17 7v10M20 9.500v5M7 12h10',
  timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4l2.500 1.500M9.500 2.500h5',
  back: 'M15 5l-7 7 7 7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  edit: 'M5 19l1-4L16 5l3 3L9 18ZM14 7l3 3',
  warn: 'M12 4l9 16H3ZM12 10v4.500M12 17.300v.200',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  image: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM4 17l5-5 4 4 3-3 4 4M15.500 8.500h.100',
  chopsticks: 'M5 21L13 3M10 21L17 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, tint, stroke = 1.7 }: { name: IconName; size?: number; tint?: string; stroke?: number }) {
  const { c } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={PATHS[name]} stroke={tint ?? c.text} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

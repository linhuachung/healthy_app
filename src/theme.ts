// Giao diện "đồng hồ đo": nền xanh dầu, số Saira. Cam chỉ là calo, xanh băng chỉ là đạm.
import { createContext, useContext } from 'react';
import type { TextStyle } from 'react-native';

export type Scheme = 'dark' | 'light';

export interface Palette {
  bg: string;
  surface: string;
  raised: string;
  line: string;
  /** Vạch chưa đạt. */
  off: string;
  /** Chữ chính, cũng là màu nút chính (chữ trên nút dùng `bg`). */
  text: string;
  muted: string;
  energy: string;
  energyPrev: string;
  protein: string;
  proteinPrev: string;
  good: string;
  warn: string;
  bad: string;
}

export const palettes: Record<Scheme, Palette> = {
  dark: {
    bg: '#0C2630',
    surface: '#123440',
    raised: '#184350',
    line: '#285766',
    off: '#234956',
    text: '#F3EEE2',
    muted: '#9FBCC4',
    energy: '#FF9F5C',
    energyPrev: '#A9714C',
    protein: '#7ED3F2',
    proteinPrev: '#54899C',
    good: '#7DD6A8',
    warn: '#F0CB62',
    bad: '#FF8A80',
  },
  light: {
    bg: '#EDF3F3',
    surface: '#FFFFFF',
    raised: '#DCEAEC',
    line: '#BFD3D7',
    off: '#CBDBDE',
    text: '#0C2630',
    muted: '#466670',
    energy: '#C2530B',
    energyPrev: '#D99A6C',
    protein: '#0B7496',
    proteinPrev: '#6FA9BC',
    good: '#146C47',
    warn: '#7D5700',
    bad: '#B3261E',
  },
};

// Font nằm trong assets/fonts, tên file trùng tên PostScript nên dùng chung cho iOS và Android.

/** Chữ Việt có dấu chồng cao nên lineHeight khoảng 1,4 lần cỡ chữ. */
const style = (fontFamily: string, fontSize: number, lineHeight: number, color: string): TextStyle => ({ fontFamily, fontSize, lineHeight, color });

function build(scheme: Scheme) {
  const c = palettes[scheme];
  return {
    scheme,
    c,
    text: {
      title: style('BeVietnamPro-SemiBold', 28, 40, c.text),
      heading: style('BeVietnamPro-SemiBold', 18, 26, c.text),
      name: style('BeVietnamPro-SemiBold', 16, 24, c.text),
      body: style('BeVietnamPro-Regular', 15, 23, c.text),
      bold: style('BeVietnamPro-SemiBold', 15, 23, c.text),
      sub: style('BeVietnamPro-Regular', 13, 20, c.muted),
      caption: style('BeVietnamPro-Regular', 12, 18, c.muted),
    },
    /** Kiểu chữ số. */
    num: (size: number, color: string = c.text, light = false): TextStyle => ({
      ...style(light ? 'Saira-Light' : 'Saira-Medium', size, Math.round(size * 1.25), color),
      fontVariant: ['tabular-nums'],
    }),
  };
}

export const themes = { dark: build('dark'), light: build('light') };
export type Theme = ReturnType<typeof build>;

export const ThemeContext = createContext<Theme>(themes.dark);
export const useTheme = () => useContext(ThemeContext);

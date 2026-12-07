import { colors, palette } from './colors';

export { colors, palette };

/** 여백 단위 (4의 배수) */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

/** 글자 크기. 폰트는 우선 기기 기본 글꼴을 쓰고, 나중에 브랜드 글꼴로 바꿉니다. */
export const typography = {
  title: { fontSize: 26, fontWeight: '700', letterSpacing: -0.5 },
  heading: { fontSize: 19, fontWeight: '600', letterSpacing: -0.3 },
  body: { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  caption: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
} as const;

export const theme = { colors, palette, spacing, radius, typography };
export type Theme = typeof theme;

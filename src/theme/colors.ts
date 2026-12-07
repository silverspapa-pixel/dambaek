/**
 * 담백 색상표: 오트밀 베이지 + 먹색.
 * 화면에서는 이 이름(palette.xxx)만 쓰고 색 코드를 직접 적지 않습니다.
 */
export const palette = {
  // 바탕 (오트밀 베이지)
  oatmeal: '#EFE7DA',
  oatmealLight: '#F7F2EA',
  oatmealDeep: '#E2D6C3',

  // 글자·선 (먹색)
  ink: '#2B2A28',
  inkSoft: '#5C5953',
  inkFaint: '#8E897F',
  line: '#D6CBB8',

  // 포인트
  coffee: '#8A6A4F', // 커피 브라운: 버튼, 강조
  sage: '#7E9479', // '오늘 시간 돼요' 켜짐
  danger: '#B5523B', // 신고, 스캠 경고

  white: '#FFFFFF',
} as const;

export const colors = {
  background: palette.oatmeal,
  surface: palette.oatmealLight,
  surfaceMuted: palette.oatmealDeep,
  text: palette.ink,
  textSecondary: palette.inkSoft,
  textMuted: palette.inkFaint,
  border: palette.line,
  primary: palette.ink,
  onPrimary: palette.oatmealLight,
  accent: palette.coffee,
  available: palette.sage,
  danger: palette.danger,
} as const;

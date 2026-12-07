import { Text, type TextProps } from 'react-native';

import { colors, typography } from '@/theme';

type Variant = keyof typeof typography;
type Tone = 'default' | 'secondary' | 'muted' | 'accent' | 'inverse';

const toneColor: Record<Tone, string> = {
  default: colors.text,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  accent: colors.accent,
  inverse: colors.onPrimary,
};

type Props = TextProps & { variant?: Variant; tone?: Tone };

/** 담백 기본 글자. 모든 화면에서 Text 대신 이걸 씁니다. */
export function AppText({ variant = 'body', tone = 'default', style, ...rest }: Props) {
  return <Text style={[typography[variant], { color: toneColor[tone] }, style]} {...rest} />;
}

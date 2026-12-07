import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

import { AppText } from './AppText';

type Props = TextInputProps & { maxLength: number; hint?: string };

/** 글자 수 표시가 붙은 입력 칸 */
export function TextField({ value = '', maxLength, hint, style, ...rest }: Props) {
  return (
    <View style={styles.wrap}>
      <TextInput
        value={value}
        maxLength={maxLength}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, style]}
        {...rest}
      />
      <View style={styles.row}>
        <AppText variant="caption" tone="muted" style={styles.flex}>
          {hint ?? ''}
        </AppText>
        <AppText variant="caption" tone="muted">
          {value.length}/{maxLength}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  input: {
    ...typography.body,
    color: colors.text,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
});

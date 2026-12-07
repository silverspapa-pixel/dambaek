import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';

type Props = {
  step: number;
  total: number;
  title: string;
  description?: string;
  children?: ReactNode;
  nextLabel?: string;
  nextDisabled?: boolean;
  onNext: () => void;
  busy?: boolean;
};

/** 가입 단계 화면 공통 틀: 진행 막대, 제목, 내용, 아래 '다음' 버튼 */
export function StepScreen({
  step,
  total,
  title,
  description,
  children,
  nextLabel = '다음',
  nextDisabled,
  onNext,
  busy,
}: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.progress}>
          <View style={[styles.progressFill, { width: `${(step / total) * 100}%` }]} />
        </View>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <AppText variant="caption" tone="muted">
            {step} / {total}
          </AppText>
          <AppText variant="title">{title}</AppText>
          {description ? <AppText tone="secondary">{description}</AppText> : null}
          <View style={styles.body}>{children}</View>
        </ScrollView>
        <View style={styles.footer}>
          <Button
            label={busy ? '잠시만요…' : nextLabel}
            onPress={onNext}
            disabled={nextDisabled || busy}
            style={(nextDisabled || busy) && styles.disabled}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  progress: {
    height: 4,
    marginHorizontal: spacing.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primary },
  content: { padding: spacing.xl, gap: spacing.md },
  body: { marginTop: spacing.md, gap: spacing.md },
  footer: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, paddingTop: spacing.sm },
  disabled: { opacity: 0.35 },
});

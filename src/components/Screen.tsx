import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

type Props = {
  children: ReactNode;
  /** 내용이 길면 스크롤 (기본 켜짐) */
  scroll?: boolean;
  /** 탭 화면은 위쪽 여백을 헤더가 처리하므로 기본은 아래만 */
  edges?: Edge[];
};

/** 모든 화면의 바탕: 오트밀 배경 + 안전 여백 + 기본 패딩 */
export function Screen({ children, scroll = true, edges = ['bottom'] }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
      ) : (
        <View style={[styles.content, styles.fill]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.lg },
  fill: { flex: 1 },
});

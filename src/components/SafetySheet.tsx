import { Pressable, StyleSheet } from 'react-native';

import { useSafety } from '@/features/safety';
import { spacing } from '@/theme';

import { AppText } from './AppText';

type Props = { person: { id: string; nickname: string }; onDone?: () => void; inHeader?: boolean };

/** 카드·대화 화면에 붙는 작은 '차단·신고' 버튼 (시트는 SafetyProvider가 띄움) */
export function SafetyLink({ person, onDone, inHeader }: Props) {
  const { openSheet } = useSafety();
  return (
    <Pressable onPress={() => openSheet(person, onDone)} accessibilityRole="button" hitSlop={8} style={[styles.link, inHeader && styles.header]}>
      <AppText variant="caption" tone="muted">
        차단·신고
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { alignSelf: 'flex-end', paddingVertical: spacing.xs },
  header: { paddingHorizontal: spacing.lg },
});

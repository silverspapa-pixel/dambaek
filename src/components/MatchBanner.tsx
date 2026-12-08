import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useLikes } from '@/features/likes/LikesProvider';
import { colors, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';

/** 방금 매칭되면 화면 맨 위에 뜨는 알림 */
export function MatchBanner() {
  const { justMatched, dismissMatch } = useLikes();
  if (!justMatched) return null;
  return (
    <Card style={styles.card}>
      <AppText variant="heading">☕ {justMatched.nickname}님과 매칭됐어요!</AppText>
      <AppText variant="caption" tone="secondary">
        서로 좋아요를 눌렀어요. 첫 만남은 낮 시간, 사람 많은 카페에서 30분 커피를 추천해요.
      </AppText>
      <View style={styles.row}>
        <Button
          label="연결 보기"
          onPress={() => {
            dismissMatch();
            router.navigate('/chats');
          }}
          style={styles.flex}
        />
        <Button label="닫기" variant="outline" onPress={dismissMatch} style={styles.flex} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { borderColor: colors.available, borderWidth: 1.5 },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  flex: { flex: 1 },
});

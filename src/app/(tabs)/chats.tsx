import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, MatchBanner, PersonCard, Screen } from '@/components';
import { useAuth } from '@/features/auth';
import { demoLastMessage } from '@/features/chat/useChat';
import { useLikes } from '@/features/likes/LikesProvider';
import { spacing } from '@/theme';

/** 연결 탭: 매칭된 사람, 나를 좋아한 사람(무료로 다 보임) */
export default function Connections() {
  const { likers, matches, refresh } = useLikes();
  const { isDemo } = useAuth();
  const [, setTick] = useState(0);

  // 대화하고 돌아오면 마지막 메시지를 새로 보여줌
  useFocusEffect(
    useCallback(() => {
      if (isDemo) setTick((t) => t + 1);
      else refresh().catch(() => {});
    }, [isDemo, refresh]),
  );

  const noteFor = (m: (typeof matches)[number]) => {
    const last = isDemo ? demoLastMessage(m.id) : m.last_message ? { body: m.last_message, mine: !!m.last_message_mine } : null;
    return last ? `${last.mine ? '나: ' : ''}${last.body}` : '아직 대화 전이에요';
  };

  return (
    <Screen>
      <MatchBanner />

      <View style={styles.head}>
        <AppText variant="heading">서로 좋아요 ({matches.length})</AppText>
        <AppText variant="caption" tone="muted">
          매칭 후 7일 동안 아무도 말을 걸지 않으면 조용히 정리돼요.
        </AppText>
      </View>
      {matches.length === 0 ? (
        <Card>
          <AppText tone="secondary">아직 매칭이 없어요. 오늘의 추천에서 좋아요를 눌러 보세요.</AppText>
        </Card>
      ) : (
        matches.map((m) => (
          <PersonCard
            key={m.id}
            person={m}
            note={noteFor(m)}
          />
        ))
      )}

      <View style={styles.head}>
        <AppText variant="heading">나를 좋아한 사람 ({likers.length})</AppText>
        <AppText variant="caption" tone="muted">
          담백에서는 누가 나를 좋아했는지 무료로 다 보여요. 좋아요를 돌려주면 바로 매칭돼요.
        </AppText>
        {isDemo ? (
          <AppText variant="caption" tone="muted">
            체험용 예시예요 (실제 사용자 아님)
          </AppText>
        ) : null}
      </View>
      {likers.length === 0 ? (
        <Card>
          <AppText tone="secondary">아직 없어요.</AppText>
        </Card>
      ) : (
        likers.map((l) => <PersonCard key={l.id} person={l} />)
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: spacing.xs, marginTop: spacing.sm },
});

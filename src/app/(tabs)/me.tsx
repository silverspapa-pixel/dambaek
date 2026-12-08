import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components';
import { REGIONS } from '@/constants/regions';
import { useAuth } from '@/features/auth';
import { useSafety } from '@/features/safety';
import { isSupabaseConfigured } from '@/lib/env';

export default function Me() {
  const { profile: saved, demoProfile, isDemo, signOut } = useAuth();
  const profile = isDemo ? demoProfile : saved;
  const { blocked, unblock } = useSafety();
  const region = REGIONS.find((r) => r.id === profile?.region_id)?.name;

  return (
    <Screen>
      <Card>
        <AppText variant="heading">{profile?.nickname ?? '내 프로필'}{isDemo ? ' (체험 중)' : ''}</AppText>
        {profile?.bio ? <AppText tone="secondary">{profile.bio}</AppText> : null}
        {profile ? (
          <AppText variant="caption" tone="muted">
            {[region, profile.mbti, ...(profile.interests ?? [])].filter(Boolean).join(' · ')}
          </AppText>
        ) : null}
        {isDemo ? (
          <AppText variant="caption" tone="muted">
            체험 모드에서는 입력한 내용이 저장되지 않아요.
          </AppText>
        ) : null}
      </Card>
      <Card>
        <AppText variant="heading">차단한 사람 ({blocked.length})</AppText>
        {blocked.length === 0 ? (
          <AppText variant="caption" tone="muted">
            차단한 사람이 없어요. 카드나 대화 화면의 '차단·신고'로 할 수 있어요.
          </AppText>
        ) : (
          <>
            <AppText variant="caption" tone="muted">
              차단을 풀어도 지워진 대화와 매칭은 돌아오지 않아요.
            </AppText>
            {blocked.map((b) => (
              <View key={b.id} style={styles.row}>
                <AppText style={styles.flex}>{b.nickname}</AppText>
                <Button
                  label="풀기"
                  variant="outline"
                  style={styles.small}
                  onPress={() => unblock(b.id).catch((e) => console.warn(e))}
                />
              </View>
            ))}
          </>
        )}
      </Card>
      <Button label={isDemo ? '체험 끝내기' : '로그아웃'} variant="outline" onPress={signOut} />
      <Card>
        <AppText variant="caption" tone="muted">
          개발 정보
        </AppText>
        <AppText>
          서버(Supabase) 연결: {isSupabaseConfigured ? '키 설정됨' : '아직 키 없음 (.env 확인)'}
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  small: { minHeight: 36, paddingVertical: 4, paddingHorizontal: 16 },
});

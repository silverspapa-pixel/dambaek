import { AppText, Button, Card, Screen } from '@/components';
import { REGIONS } from '@/constants/regions';
import { useAuth } from '@/features/auth';
import { isSupabaseConfigured } from '@/lib/env';

export default function Me() {
  const { profile: saved, demoProfile, isDemo, signOut } = useAuth();
  const profile = isDemo ? demoProfile : saved;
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

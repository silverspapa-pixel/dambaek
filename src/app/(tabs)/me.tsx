import { AppText, Card, Screen } from '@/components';
import { isSupabaseConfigured } from '@/lib/env';

export default function Me() {
  return (
    <Screen>
      <Card>
        <AppText variant="heading">내 프로필</AppText>
        <AppText tone="secondary">사진, 한 줄 소개, 요즘 관심사, MBTI(선택)가 들어갈 자리예요.</AppText>
      </Card>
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

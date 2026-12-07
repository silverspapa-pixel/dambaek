import { router } from 'expo-router';

import { AppText, Button, Card, Screen } from '@/components';

/** 기획안의 가입 8화면. 하나씩 실제 화면으로 바꿔 나갈 예정입니다. */
const STEPS = [
  { title: '시작', desc: '헌장 한 문장, 약관·개인정보 동의' },
  { title: '로그인 수단', desc: '카카오·애플·구글 중 하나' },
  { title: '본인인증', desc: '성인 확인·중복가입 방지. 실명·전화번호는 저장하지 않음' },
  { title: '닉네임·사진', desc: '사진 2~3장, 얼굴 1장 이상. 위치 정보(EXIF) 삭제' },
  { title: '나를 한 줄로', desc: '한 줄 소개, MBTI(선택)' },
  { title: '요즘 관심사', desc: '태그 1~5개' },
  { title: '권역 선택', desc: 'GPS 대신 직접 고르기' },
  { title: '실물 인증', desc: '지정 포즈 셀카' },
];

export default function Signup() {
  return (
    <Screen>
      <AppText variant="title">3분이면 끝나요</AppText>
      <AppText tone="secondary">
        매칭과 안전에 꼭 필요한 것만 받고, 받은 것도 다 저장하지 않습니다.
      </AppText>
      {STEPS.map((step, i) => (
        <Card key={step.title}>
          <AppText variant="heading">
            {i + 1}. {step.title}
          </AppText>
          <AppText variant="caption" tone="secondary">
            {step.desc}
          </AppText>
        </Card>
      ))}
      <AppText variant="caption" tone="muted">
        (준비 중) 지금은 화면 뼈대만 있어요.
      </AppText>
      <Button label="일단 둘러보기" onPress={() => router.replace('/(tabs)')} />
    </Screen>
  );
}

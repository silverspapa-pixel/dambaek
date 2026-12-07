import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Card, StepScreen } from '@/components';
import { CHARTER_HEADLINE } from '@/constants/charter';
import { SIGNUP_TOTAL, useSignupDraft } from '@/features/signup/SignupDraft';
import { colors, radius, spacing } from '@/theme';

const ITEMS = [
  '(필수) 이용약관 동의',
  '(필수) 개인정보 수집·이용 동의',
  '(필수) 만 19세 이상이에요',
];

/** 가입 1단계: 받는 정보 먼저 보여 주고 동의 받기 */
export default function Terms() {
  const { draft, update } = useSignupDraft();
  const agreed = draft.agreedTerms;

  return (
    <StepScreen
      step={1}
      total={SIGNUP_TOTAL}
      title="시작하기 전에"
      description={CHARTER_HEADLINE}
      nextDisabled={!agreed}
      onNext={() => router.push('/nickname')}
    >
      <Card>
        <AppText variant="heading">담백이 받는 것</AppText>
        <AppText variant="caption" tone="secondary">
          닉네임, 사진, 한 줄 소개, 관심사, 자주 있는 권역, 나이·성별(본인인증 결과)
        </AppText>
        <AppText variant="heading">받지 않는 것</AppText>
        <AppText variant="caption" tone="secondary">
          실명, 전화번호, 직업·학력·연봉, 키, 종교, 정밀 위치, 연락처
        </AppText>
      </Card>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agreed }}
        onPress={() => update({ agreedTerms: !agreed })}
        style={styles.row}
      >
        <Box checked={agreed} />
        <AppText variant="heading">모두 동의해요</AppText>
      </Pressable>
      <View style={styles.items}>
        {ITEMS.map((item) => (
          <AppText key={item} variant="caption" tone="secondary">
            {item}
          </AppText>
        ))}
      </View>
    </StepScreen>
  );
}

function Box({ checked }: { checked: boolean }) {
  return (
    <View style={[styles.box, checked && styles.boxOn]}>
      {checked ? (
        <AppText variant="caption" tone="inverse">
          ✓
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  items: { paddingLeft: 36, gap: spacing.xs },
  box: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary },
});

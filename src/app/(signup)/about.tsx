import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Chip, StepScreen, TextField } from '@/components';
import { MBTI_TYPES } from '@/constants/interests';
import { PROFILE_LIMITS as L } from '@/features/profile';
import { SIGNUP_TOTAL, useSignupDraft } from '@/features/signup/SignupDraft';
import { spacing } from '@/theme';

export default function About() {
  const { draft, update } = useSignupDraft();

  return (
    <StepScreen
      step={3}
      total={SIGNUP_TOTAL}
      title="나를 한 줄로"
      description="직업이나 스펙 말고, 요즘의 나를 짧게 적어 주세요. 비워 둬도 괜찮아요."
      onNext={() => router.push('/interests')}
    >
      <TextField
        value={draft.bio ?? ''}
        onChangeText={(t) => update({ bio: t })}
        maxLength={L.bioMax}
        placeholder="예: 퇴근하고 한강 걷는 게 요즘 낙이에요"
        multiline
      />
      <AppText variant="heading">MBTI (선택)</AppText>
      <AppText variant="caption" tone="muted">
        프로필에만 보이고, 추천이나 필터에는 쓰지 않아요.
      </AppText>
      <View style={styles.chips}>
        {MBTI_TYPES.map((t) => (
          <Chip
            key={t}
            label={t}
            selected={draft.mbti === t}
            onPress={() => update({ mbti: draft.mbti === t ? null : t })}
          />
        ))}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});

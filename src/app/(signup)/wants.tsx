import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Chip, StepScreen } from '@/components';
import { INTERESTED_IN_OPTIONS } from '@/features/profile';
import { SIGNUP_TOTAL, useSignupDraft } from '@/features/signup/SignupDraft';
import { spacing } from '@/theme';

/** 만나고 싶은 사람. 서로 조건이 맞는 사람끼리만 추천됩니다. */
export default function Wants() {
  const { draft, update } = useSignupDraft();

  return (
    <StepScreen
      step={6}
      total={SIGNUP_TOTAL}
      title="누구를 만나고 싶어요?"
      description="서로 원하는 경우에만 추천해 드려요."
      nextDisabled={!draft.interested_in}
      onNext={() => router.push('/pledge')}
    >
      <View style={styles.chips}>
        {INTERESTED_IN_OPTIONS.map((o) => (
          <Chip
            key={o.id}
            label={o.name}
            selected={draft.interested_in === o.id}
            onPress={() => update({ interested_in: o.id })}
          />
        ))}
      </View>
      <AppText variant="caption" tone="muted">
        내 성별은 본인인증 결과를 써요. 따로 입력하지 않아요.
      </AppText>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});

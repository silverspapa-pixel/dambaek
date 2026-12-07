import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Chip, StepScreen } from '@/components';
import { REGIONS } from '@/constants/regions';
import { SIGNUP_TOTAL, useSignupDraft } from '@/features/signup/SignupDraft';
import { spacing } from '@/theme';

export default function Region() {
  const { draft, update } = useSignupDraft();

  return (
    <StepScreen
      step={5}
      total={SIGNUP_TOTAL}
      title="주로 어디에 있어요?"
      description="회사나 자주 노는 곳 근처면 돼요. 위치(GPS)는 쓰지 않아요."
      nextDisabled={!draft.region_id}
      onNext={() => router.push('/pledge')}
    >
      <View style={styles.chips}>
        {REGIONS.map((r) => (
          <Chip
            key={r.id}
            label={r.name}
            selected={draft.region_id === r.id}
            onPress={() => update({ region_id: r.id })}
          />
        ))}
      </View>
      <AppText variant="caption" tone="muted">
        '오늘 시간 돼요'를 켤 때는 그날 있을 권역을 따로 고를 수 있어요.
      </AppText>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});

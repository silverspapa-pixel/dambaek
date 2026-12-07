import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Chip, StepScreen } from '@/components';
import { SUGGESTED_INTERESTS } from '@/constants/interests';
import { PROFILE_LIMITS as L } from '@/features/profile';
import { SIGNUP_TOTAL, useSignupDraft } from '@/features/signup/SignupDraft';
import { spacing } from '@/theme';

export default function Interests() {
  const { draft, update } = useSignupDraft();
  const picked = draft.interests ?? [];
  const full = picked.length >= L.interestsMax;

  function toggle(tag: string) {
    update({
      interests: picked.includes(tag) ? picked.filter((t) => t !== tag) : [...picked, tag],
    });
  }

  return (
    <StepScreen
      step={4}
      total={SIGNUP_TOTAL}
      title="요즘 관심사"
      description={`${L.interestsMin}~${L.interestsMax}개 골라 주세요. 추천 이유로 보여 드려요. (${picked.length}/${L.interestsMax})`}
      nextDisabled={picked.length < L.interestsMin}
      onNext={() => router.push('/region')}
    >
      <View style={styles.chips}>
        {SUGGESTED_INTERESTS.map((tag) => {
          const selected = picked.includes(tag);
          return (
            <Chip
              key={tag}
              label={tag}
              selected={selected}
              disabled={!selected && full}
              onPress={() => toggle(tag)}
            />
          );
        })}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});

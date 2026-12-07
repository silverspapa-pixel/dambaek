import { router } from 'expo-router';

import { StepScreen, TextField } from '@/components';
import { PROFILE_LIMITS as L } from '@/features/profile';
import { SIGNUP_TOTAL, useSignupDraft } from '@/features/signup/SignupDraft';

export default function Nickname() {
  const { draft, update } = useSignupDraft();
  const value = draft.nickname ?? '';
  const ok = value.trim().length >= L.nicknameMin;

  return (
    <StepScreen
      step={2}
      total={SIGNUP_TOTAL}
      title="뭐라고 부를까요?"
      description="실명 대신 편한 닉네임이면 돼요."
      nextDisabled={!ok}
      onNext={() => router.push('/about')}
    >
      <TextField
        value={value}
        onChangeText={(t) => update({ nickname: t })}
        maxLength={L.nicknameMax}
        placeholder="예: 퇴근길라떼"
        hint={`${L.nicknameMin}~${L.nicknameMax}자`}
        autoFocus
        autoCorrect={false}
      />
    </StepScreen>
  );
}

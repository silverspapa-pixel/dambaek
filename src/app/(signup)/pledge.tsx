import { useState } from 'react';
import { Alert, Platform, StyleSheet, Switch, View } from 'react-native';

import { AppText, Card, StepScreen } from '@/components';
import { useAuth } from '@/features/auth';
import { finishOnboarding, updateMyProfile } from '@/features/profile';
import { SIGNUP_TOTAL, useSignupDraft } from '@/features/signup/SignupDraft';
import { colors, spacing } from '@/theme';

/** 마지막 단계: 자율 서약 후 한 번에 저장 */
export default function Pledge() {
  const { draft, update } = useSignupDraft();
  const { isDemo, finishDemoOnboarding, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);

  async function onFinish() {
    if (isDemo) {
      const { agreedTerms: _a, ...demoProfile } = draft;
      finishDemoOnboarding(demoProfile);
      return;
    }
    setBusy(true);
    try {
      const { agreedTerms: _agreed, ...profile } = draft;
      await updateMyProfile({ ...profile, nickname: profile.nickname?.trim() });
      await finishOnboarding();
      await refreshProfile(); // 가입 완료 → 탭 화면으로 자동 이동
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (Platform.OS === 'web') console.warn(message);
      else Alert.alert('저장하지 못했어요', message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <StepScreen
      step={7}
      total={SIGNUP_TOTAL}
      title="마지막으로 약속 하나"
      description="확인하거나 표시하지 않아요. 양심에 맡길게요."
      nextLabel={isDemo ? '체험 시작하기' : '가입 마치기'}
      nextDisabled={!draft.pledge_single}
      busy={busy}
      onNext={onFinish}
    >
      <Card>
        <View style={styles.row}>
          <AppText variant="heading" style={styles.flex}>
            지금 결혼했거나 연애 중이 아니에요
          </AppText>
          <Switch
            value={Boolean(draft.pledge_single)}
            onValueChange={(v) => update({ pledge_single: v })}
            trackColor={{ true: colors.available, false: colors.border }}
            thumbColor={colors.surface}
            accessibilityLabel="결혼·연애 중 아님 서약"
          />
        </View>
        <AppText variant="caption" tone="muted">
          돌싱도 물론 괜찮아요.
        </AppText>
      </Card>
      <Card>
        <AppText variant="caption" tone="secondary">
          본인인증, 사진 등록, 셀카 실물 인증은 준비 중이에요. 출시 전에 이 앞 단계에 들어가요.
        </AppText>
      </Card>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
});

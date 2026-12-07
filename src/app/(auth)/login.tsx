import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components';
import { signInWithProvider, useAuth, type SocialProvider } from '@/features/auth';
import { isSupabaseConfigured } from '@/lib/env';
import { colors, radius, spacing } from '@/theme';

const PROVIDERS: { id: SocialProvider; label: string; bg: string; fg: string }[] = [
  { id: 'kakao', label: '카카오로 시작하기', bg: '#FEE500', fg: '#191919' },
  { id: 'apple', label: 'Apple로 시작하기', bg: '#000000', fg: '#FFFFFF' },
  { id: 'google', label: 'Google로 시작하기', bg: '#FFFFFF', fg: '#1F1F1F' },
];

/** 가입 2단계: 로그인 수단. 로그인 식별값만 받고 이메일·친구목록은 요청하지 않습니다. */
export default function Login() {
  const { startDemo } = useAuth();
  const [busy, setBusy] = useState<SocialProvider | null>(null);

  const providers = PROVIDERS.filter((p) => p.id !== 'apple' || Platform.OS !== 'android');

  async function onPress(provider: SocialProvider) {
    setBusy(provider);
    try {
      await signInWithProvider(provider);
      // 성공하면 로그인 상태가 바뀌면서 가입 화면으로 자동 이동합니다.
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (Platform.OS === 'web') console.warn(message);
      else Alert.alert('로그인하지 못했어요', message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <Screen>
      <AppText variant="title">가볍게 시작해요</AppText>
      <AppText tone="secondary">
        로그인에 필요한 값만 받아요. 이메일이나 친구 목록은 가져오지 않아요.
      </AppText>

      <View style={styles.list}>
        {providers.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            disabled={!isSupabaseConfigured || busy !== null}
            onPress={() => onPress(p.id)}
            style={({ pressed }) => [
              styles.social,
              { backgroundColor: p.bg },
              (pressed || busy === p.id) && styles.pressed,
              !isSupabaseConfigured && styles.disabled,
            ]}
          >
            <AppText variant="heading" style={[styles.socialLabel, { color: p.fg }]}>
              {busy === p.id ? '여는 중…' : p.label}
            </AppText>
          </Pressable>
        ))}
      </View>

      {!isSupabaseConfigured && (
        <Card>
          <AppText variant="caption" tone="secondary">
            아직 서버 키가 없어서 로그인 버튼이 꺼져 있어요. 그동안 체험 모드로 가입 화면을 둘러볼 수
            있어요(저장은 안 돼요).
          </AppText>
          <Button label="체험 모드로 둘러보기" variant="outline" onPress={startDemo} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, marginTop: spacing.lg },
  social: {
    minHeight: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  socialLabel: { fontSize: 16 },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
});

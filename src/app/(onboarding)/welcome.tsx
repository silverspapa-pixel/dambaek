import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Screen } from '@/components';
import { CHARTER_HEADLINE } from '@/constants/charter';
import { spacing } from '@/theme';

/** 가입 1단계: 시작 화면. 헌장 한 문장을 먼저 보여 줍니다. */
export default function Welcome() {
  return (
    <Screen scroll={false} edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <AppText style={styles.logo}>담백</AppText>
        <AppText variant="heading" tone="secondary">
          오늘, 커피 한잔 할래요?
        </AppText>
      </View>
      <View style={styles.bottom}>
        <AppText variant="caption" tone="muted" style={styles.center}>
          {CHARTER_HEADLINE}
        </AppText>
        <Button label="시작하기" onPress={() => router.push('/signup')} />
        <Button label="둘러보기" variant="outline" onPress={() => router.replace('/(tabs)')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  logo: { fontSize: 56, lineHeight: 68, fontWeight: '800', letterSpacing: -2 },
  bottom: { gap: spacing.md },
  center: { textAlign: 'center' },
});

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/features/auth';
import { LikesProvider } from '@/features/likes/LikesProvider';
import { SafetyProvider } from '@/features/safety';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SafetyProvider>
          <LikesProvider>
            <StatusBar style="dark" />
            <RootStack />
          </LikesProvider>
        </SafetyProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

/**
 * 로그인 상태에 따라 갈 수 있는 화면 묶음을 정합니다.
 * 상태가 바뀌면(로그인, 가입 완료, 로그아웃) 알맞은 화면으로 자동으로 이동합니다.
 */
function RootStack() {
  const { status } = useAuth();
  if (status === 'loading') return null; // 확인하는 동안은 스플래시 화면이 보임

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Protected guard={status === 'signedOut'}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'needsOnboarding'}>
        <Stack.Screen name="(signup)" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'ready'}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="chat/[id]"
          options={{
            headerShown: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
            headerShadowVisible: false,
            headerBackButtonDisplayMode: 'minimal',
          }}
        />
      </Stack.Protected>
    </Stack>
  );
}

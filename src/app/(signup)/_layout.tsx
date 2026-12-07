import { Stack } from 'expo-router';

import { SignupDraftProvider } from '@/features/signup/SignupDraft';
import { colors } from '@/theme';

export default function SignupLayout() {
  return (
    <SignupDraftProvider>
      <Stack
        screenOptions={{
          title: '',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </SignupDraftProvider>
  );
}

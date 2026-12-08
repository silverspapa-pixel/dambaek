import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { LikesProvider } from '@/features/likes/LikesProvider';
import { colors } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function tabIcon(name: IconName) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} color={color as string} size={size} />
  );
}

export default function TabsLayout() {
  return (
    <LikesProvider>
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textMuted,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: '오늘', tabBarIcon: tabIcon('cafe-outline') }} />
      <Tabs.Screen
        name="chats"
        options={{ title: '연결', tabBarIcon: tabIcon('heart-outline') }}
      />
      <Tabs.Screen
        name="charter"
        options={{ title: '헌장', tabBarIcon: tabIcon('document-text-outline') }}
      />
      <Tabs.Screen name="me" options={{ title: '내 정보', tabBarIcon: tabIcon('person-outline') }} />
    </Tabs>
    </LikesProvider>
  );
}

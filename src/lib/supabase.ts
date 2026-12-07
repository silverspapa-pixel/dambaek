import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { env, isSupabaseConfigured } from './env';

/**
 * Supabase 연결.
 * .env 에 키가 없으면 null 이라서, 키 없이도 화면 작업은 할 수 있습니다.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabasePublishableKey, {
      auth: {
        // 웹 미리보기(서버 렌더링)에서는 AsyncStorage가 없어서 기본 저장소를 씁니다.
        ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: 'pkce', // 소셜 로그인 후 앱으로 돌아올 때 쓰는 안전한 방식
      },
    })
  : null;

// 앱이 화면에 있을 때만 로그인 토큰을 자동으로 갱신합니다 (Supabase 권장 방식).
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}

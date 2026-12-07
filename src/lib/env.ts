/**
 * 환경변수 읽기.
 * EXPO_PUBLIC_ 으로 시작하는 값만 앱에 들어갑니다. 값은 .env 파일에 두세요(.env.example 참고).
 */
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabasePublishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
};

export const isSupabaseConfigured =
  env.supabaseUrl.startsWith('https://') && env.supabasePublishableKey.length > 0;

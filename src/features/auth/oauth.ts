import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export type SocialProvider = 'kakao' | 'apple' | 'google';

/**
 * 로그인 후 돌아올 주소.
 * - Expo Go: exp://... 로 시작
 * - 실제 앱: dambaek://auth/callback
 * 두 주소 모두 Supabase > Authentication > URL Configuration > Redirect URLs 에 등록해야 합니다.
 */
export const redirectTo = makeRedirectUri({ scheme: 'dambaek', path: 'auth/callback' });

/**
 * 카카오·애플·구글 로그인.
 * 브라우저 창에서 로그인하고, 돌아오면 받은 코드를 로그인 정보로 바꿉니다.
 * 이메일·친구목록 권한은 요청하지 않습니다(각 서비스 설정에서도 끄기).
 */
export async function signInWithProvider(provider: SocialProvider): Promise<'ok' | 'cancelled'> {
  if (!supabase) throw new Error('Supabase 키가 없어요. .env 파일을 확인해 주세요.');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return 'cancelled';

  const url = new URL(result.url);
  const errorDescription = url.searchParams.get('error_description');
  if (errorDescription) throw new Error(errorDescription);

  const code = url.searchParams.get('code');
  if (!code) throw new Error('로그인 응답에 코드가 없어요.');

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) throw exchangeError;
  return 'ok';
}

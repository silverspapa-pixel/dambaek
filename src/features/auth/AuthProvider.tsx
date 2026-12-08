import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { getMyProfile, type Profile, type ProfileEditable } from '@/features/profile';
import { supabase } from '@/lib/supabase';

/**
 * 앱이 지금 어떤 상태인지:
 * - loading: 확인 중
 * - signedOut: 로그인 전 → 시작·로그인 화면
 * - needsOnboarding: 로그인은 했는데 가입 단계를 아직 안 끝냄 → 가입 화면
 * - ready: 가입 완료 → 탭 화면
 */
export type AuthStatus = 'loading' | 'signedOut' | 'needsOnboarding' | 'ready';

type AuthContextValue = {
  status: AuthStatus;
  session: Session | null;
  profile: Profile | null;
  /** 체험 모드: 서버 없이 화면만 둘러보기 (저장 안 됨) */
  isDemo: boolean;
  startDemo: () => void;
  /** 체험 모드에서 가입 단계에 입력한 값 (저장 안 됨) */
  demoProfile: ProfileEditable | null;
  finishDemoOnboarding: (profile: ProfileEditable) => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [demo, setDemo] = useState<null | { profile: ProfileEditable | null }>(null);

  const loadProfile = useCallback(async (s: Session | null) => {
    if (!s) {
      setProfile(null);
      return;
    }
    try {
      setProfile(await getMyProfile());
    } catch (e) {
      console.warn('프로필을 불러오지 못했어요', e);
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      await loadProfile(data.session);
      if (active) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      // 이 콜백 안에서 바로 Supabase를 다시 부르면 멈출 수 있어서 한 박자 늦춥니다.
      setTimeout(() => loadProfile(next), 0);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const value = useMemo<AuthContextValue>(() => {
    let status: AuthStatus;
    if (demo) {
      status = demo.profile ? 'ready' : 'needsOnboarding';
    } else if (loading) {
      status = 'loading';
    } else if (!session) {
      status = 'signedOut';
    } else {
      status = profile?.onboarded_at ? 'ready' : 'needsOnboarding';
    }

    return {
      status,
      session,
      profile,
      isDemo: Boolean(demo),
      demoProfile: demo?.profile ?? null,
      startDemo: () => setDemo({ profile: null }),
      finishDemoOnboarding: (p) => setDemo({ profile: p }),
      refreshProfile: () => loadProfile(session),
      signOut: async () => {
        if (demo) {
          setDemo(null);
          return;
        }
        await supabase?.auth.signOut();
      },
    };
  }, [demo, loading, session, profile, loadProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth 는 AuthProvider 안에서만 쓸 수 있어요.');
  return ctx;
}

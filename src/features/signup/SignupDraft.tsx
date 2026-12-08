import { createContext, useContext, useState, type ReactNode } from 'react';

import type { ProfileEditable } from '@/features/profile';

/** 가입 단계를 오가는 동안 입력값을 잠시 들고 있는 곳. 마지막 단계에서 한 번에 저장합니다. */
type Draft = ProfileEditable & { agreedTerms: boolean };

type Ctx = { draft: Draft; update: (changes: Partial<Draft>) => void };

const SignupDraftContext = createContext<Ctx | null>(null);

export function SignupDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>({
    agreedTerms: false,
    nickname: '',
    bio: '',
    mbti: null,
    interests: [],
    region_id: null,
    pledge_single: false,
    interested_in: null,
  });
  const update = (changes: Partial<Draft>) => setDraft((d) => ({ ...d, ...changes }));
  return <SignupDraftContext.Provider value={{ draft, update }}>{children}</SignupDraftContext.Provider>;
}

export function useSignupDraft() {
  const ctx = useContext(SignupDraftContext);
  if (!ctx) throw new Error('useSignupDraft 는 가입 화면 안에서만 쓸 수 있어요.');
  return ctx;
}

/** 가입 단계 순서 (본인인증·사진·셀카 인증은 대행사 계약 후 이 사이에 들어갑니다) */
export const SIGNUP_STEPS = ['terms', 'nickname', 'about', 'interests', 'region', 'wants', 'pledge'] as const;
export const SIGNUP_TOTAL = SIGNUP_STEPS.length;

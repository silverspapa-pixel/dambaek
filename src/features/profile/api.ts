import { supabase } from '@/lib/supabase';

import type { Profile, ProfileEditable } from './types';
import { validateProfile } from './validate';

function client() {
  if (!supabase) throw new Error('Supabase 키가 없어요. .env 파일을 확인해 주세요.');
  return supabase;
}

async function myId(): Promise<string> {
  const { data, error } = await client().auth.getUser();
  if (error || !data.user) throw new Error('로그인이 필요해요.');
  return data.user.id;
}

/** 내 프로필 읽기 (계정이 생기면 빈 프로필이 자동으로 만들어져 있음) */
export async function getMyProfile(): Promise<Profile> {
  const id = await myId();
  const { data, error } = await client().from('profiles').select('*').eq('id', id).single();
  if (error) throw error;
  return data as Profile;
}

/** 내 프로필 고치기 */
export async function updateMyProfile(changes: ProfileEditable): Promise<Profile> {
  const errors = validateProfile(changes);
  if (errors.length > 0) throw new Error(errors.join('\n'));
  const id = await myId();
  const { data, error } = await client()
    .from('profiles')
    .update(changes)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as Profile;
}

/** 가입 8단계 마무리 표시 (필수 항목이 빠져 있으면 DB가 거절함) */
export async function finishOnboarding(): Promise<Profile> {
  const id = await myId();
  const { data, error } = await client()
    .from('profiles')
    .update({ onboarded_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as Profile;
}

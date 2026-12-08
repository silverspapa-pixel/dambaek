import { supabase } from '@/lib/supabase';

import type { Liker, Match } from './types';

function client() {
  if (!supabase) throw new Error('Supabase 키가 없어요.');
  return supabase;
}

/** 내가 좋아요를 보낸 사람 id 목록 */
export async function getMySentLikes(userId: string): Promise<string[]> {
  const { data, error } = await client().from('likes').select('to_id').eq('from_id', userId);
  if (error) throw error;
  return (data ?? []).map((r) => r.to_id as string);
}

export async function sendLike(userId: string, toId: string): Promise<void> {
  const { error } = await client().from('likes').insert({ from_id: userId, to_id: toId });
  if (error) throw error;
}

export async function cancelLike(userId: string, toId: string): Promise<void> {
  const { error } = await client().from('likes').delete().eq('from_id', userId).eq('to_id', toId);
  if (error) throw error;
}

/** 나를 좋아한 사람 (무료, 아직 매칭 안 된 사람만) */
export async function getPeopleWhoLikedMe(): Promise<Liker[]> {
  const { data, error } = await client().rpc('get_people_who_liked_me');
  if (error) throw error;
  return (data ?? []) as Liker[];
}

export async function getMyMatches(): Promise<Match[]> {
  const { data, error } = await client().rpc('get_my_matches');
  if (error) throw error;
  return (data ?? []) as Match[];
}

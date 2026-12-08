import { supabase } from '@/lib/supabase';

import type { BlockedPerson, ReportReason } from './types';

function client() {
  if (!supabase) throw new Error('Supabase 키가 없어요.');
  return supabase;
}

export async function getMyBlocks(): Promise<BlockedPerson[]> {
  const { data, error } = await client().rpc('get_my_blocks');
  if (error) throw error;
  return (data ?? []) as BlockedPerson[];
}

export async function blockUser(userId: string, targetId: string): Promise<void> {
  const { error } = await client().from('blocks').insert({ blocker_id: userId, blocked_id: targetId });
  // 이미 차단한 사람이면(중복) 그냥 넘어감
  if (error && error.code !== '23505') throw error;
}

export async function unblockUser(userId: string, targetId: string): Promise<void> {
  const { error } = await client().from('blocks').delete().eq('blocker_id', userId).eq('blocked_id', targetId);
  if (error) throw error;
}

/** 신고 (서버가 최근 대화를 증거로 보관하고 차단까지 함) */
export async function reportUser(targetId: string, reason: ReportReason, detail?: string): Promise<void> {
  const { error } = await client().rpc('report_user', { target: targetId, reason, detail: detail ?? null });
  if (error) throw error;
}

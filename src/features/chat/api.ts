import type { RealtimeChannel } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

import type { Message } from './types';

function client() {
  if (!supabase) throw new Error('Supabase 키가 없어요.');
  return supabase;
}

/** 두 사람 id를 DB 순서(작은 쪽이 앞)로 */
export function pairOf(me: string, other: string): [string, string] {
  return me < other ? [me, other] : [other, me];
}

type Row = { id: number; sender_id: string; body: string; flagged: boolean; created_at: string };
const toMessage = (r: Row): Message => ({ ...r, id: String(r.id) });

export async function listMessages(me: string, other: string): Promise<Message[]> {
  const [a, b] = pairOf(me, other);
  const { data, error } = await client()
    .from('messages')
    .select('id, sender_id, body, flagged, created_at')
    .eq('user_a', a)
    .eq('user_b', b)
    .order('created_at', { ascending: true })
    .limit(500);
  if (error) throw error;
  return (data as Row[]).map(toMessage);
}

export async function sendMessage(me: string, other: string, body: string): Promise<Message> {
  const [a, b] = pairOf(me, other);
  const { data, error } = await client()
    .from('messages')
    .insert({ user_a: a, user_b: b, sender_id: me, body: body.trim() })
    .select('id, sender_id, body, flagged, created_at')
    .single();
  if (error) throw error;
  return toMessage(data as Row);
}

/** 새 메시지가 오면 onMessage 호출. 돌려준 함수를 부르면 구독 끝 */
export function subscribeMessages(me: string, other: string, onMessage: (m: Message) => void) {
  const [a, b] = pairOf(me, other);
  const channel: RealtimeChannel = client()
    .channel(`messages:${a}:${b}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `user_a=eq.${a}` },
      (payload) => {
        const row = payload.new as Row & { user_b: string };
        if (row.user_b === b) onMessage(toMessage(row));
      },
    )
    .subscribe();
  return () => {
    client().removeChannel(channel);
  };
}

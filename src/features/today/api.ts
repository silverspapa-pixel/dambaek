import { seoulToday } from '@/lib/seoul';
import { supabase } from '@/lib/supabase';

import type { Recommendation, TodayPlan } from './types';

function client() {
  if (!supabase) throw new Error('Supabase 키가 없어요.');
  return supabase;
}

/** 오늘(서울 기준) 켜 둔 기록. 없거나 어제 것이면 null */
export async function getMyTodayPlan(userId: string): Promise<TodayPlan | null> {
  const { data, error } = await client()
    .from('daily_availability')
    .select('time_slot, region_id, day')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return data.day === seoulToday() ? { time_slot: data.time_slot, region_id: data.region_id } : null;
}

/** '오늘 시간 돼요' 켜기·바꾸기 (날짜는 서버가 서울 기준 오늘로 정함) */
export async function setMyTodayPlan(userId: string, plan: TodayPlan): Promise<void> {
  const { error } = await client()
    .from('daily_availability')
    .upsert({ user_id: userId, ...plan }, { onConflict: 'user_id' });
  if (error) throw error;
}

/** 끄기: 기록을 바로 지움 */
export async function clearMyTodayPlan(userId: string): Promise<void> {
  const { error } = await client().from('daily_availability').delete().eq('user_id', userId);
  if (error) throw error;
}

/** 오늘의 추천 (최대 10명, 추천 이유 포함) */
export async function getTodayRecommendations(): Promise<Recommendation[]> {
  const { data, error } = await client().rpc('get_today_recommendations', { max_count: 10 });
  if (error) throw error;
  return (data ?? []) as Recommendation[];
}

import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/features/auth';
import { useSafety } from '@/features/safety';

import { clearMyTodayPlan, getMyTodayPlan, getTodayRecommendations, setMyTodayPlan } from './api';
import { demoRecommendations } from './demo';
import type { Recommendation, TodayPlan } from './types';

/** '오늘' 화면의 상태: 내 오늘 계획 + 오늘의 추천. 체험 모드면 서버 대신 예시를 씀 */
export function useToday() {
  const { session, profile, isDemo, demoProfile } = useAuth();
  const userId = session?.user.id ?? null;
  const { blockedIds } = useSafety();
  const [plan, setPlan] = useState<TodayPlan | null>(null);
  const [people, setPeople] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const interests = (isDemo ? demoProfile?.interests : profile?.interests) ?? [];
  const homeRegion = (isDemo ? demoProfile?.region_id : profile?.region_id) ?? null;
  const wants = (isDemo ? demoProfile?.interested_in : profile?.interested_in) ?? 'any';

  const refresh = useCallback(
    async (nextPlan: TodayPlan | null) => {
      if (isDemo || !userId) {
        setPeople(demoRecommendations(interests, homeRegion, nextPlan, wants));
        return;
      }
      setPeople(await getTodayRecommendations());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isDemo, userId, interests.join(','), homeRegion, wants],
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const current = isDemo || !userId ? null : await getMyTodayPlan(userId);
        if (!active) return;
        setPlan(current);
        await refresh(current);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isDemo, userId, refresh]);

  const save = useCallback(
    async (next: TodayPlan | null) => {
      const before = plan;
      setPlan(next); // 화면은 바로 바꾸고, 실패하면 되돌림
      setError(null);
      try {
        if (!isDemo && userId) {
          if (next) await setMyTodayPlan(userId, next);
          else await clearMyTodayPlan(userId);
        }
        await refresh(next);
      } catch (e) {
        setPlan(before);
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [plan, isDemo, userId, refresh],
  );

  const visible = people.filter((p) => !blockedIds.has(p.id));

  return { plan, people: visible, loading, error, save, isDemo };
}

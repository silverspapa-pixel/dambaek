import type { InterestedIn } from '@/features/profile';

import type { Recommendation, TodayPlan } from './types';

/**
 * 체험 모드용 예시 사람들 (실제 사용자 아님).
 * 서버 없이도 추천 카드가 어떻게 보이는지 확인하는 용도입니다.
 */
type DemoPerson = Omit<Recommendation, 'shared_interests' | 'reasons'> & { gender: 'male' | 'female' };

export const DEMO_PEOPLE: DemoPerson[] = [
  { id: 'demo-1', gender: 'female', nickname: '한강러너', age: 31, bio: '퇴근하고 한강 5km가 요즘 낙이에요', mbti: 'ENFP', interests: ['러닝', '커피', '한강 산책'], region_id: 'yeouido', available_today: true, today_time_slot: 'after_work', today_region_id: 'yeouido' },
  { id: 'demo-2', gender: 'male', nickname: '전시보는사람', age: 29, bio: '주말마다 전시 하나씩', mbti: null, interests: ['전시', '사진', '카페 투어'], region_id: 'mapo', available_today: true, today_time_slot: 'lunch', today_region_id: 'gongdeok' },
  { id: 'demo-3', gender: 'female', nickname: '빵지순례', age: 34, bio: '맛있는 빵집 알려 주면 커피 살게요', mbti: 'ISFJ', interests: ['빵지순례', '커피'], region_id: 'hongdae', available_today: false, today_time_slot: null, today_region_id: null },
  { id: 'demo-4', gender: 'male', nickname: '보드게임고수', age: 27, bio: null, mbti: 'INTP', interests: ['보드게임', '게임'], region_id: 'dangsan', available_today: false, today_time_slot: null, today_region_id: null },
];

/** 서버의 추천 순서·이유 규칙을 앱 안에서 그대로 흉내 냄 */
export function demoRecommendations(
  myInterests: string[],
  myRegion: string | null,
  plan: TodayPlan | null,
  wants: InterestedIn | null = 'any',
): Recommendation[] {
  // 체험 모드에선 내 성별을 모르니, 내가 만나고 싶은 쪽만 맞춰 거름
  return DEMO_PEOPLE.filter((p) => !wants || wants === 'any' || p.gender === wants).map(({ gender: _g, ...p }) => {
    const shared = p.interests.filter((i) => myInterests.includes(i));
    const samePlan =
      !!plan && p.available_today && p.today_region_id === plan.region_id && p.today_time_slot === plan.time_slot;
    const reasons = [
      samePlan ? '오늘 같은 시간·같은 동네' : p.available_today ? '오늘 시간 돼요' : null,
      shared.length ? `관심사 ${shared.join(', ')} 겹침` : null,
      p.region_id === myRegion ? '같은 생활 권역' : null,
    ].filter((r): r is string => r !== null);
    return { ...p, shared_interests: shared, reasons, _rank: [samePlan, !!plan && p.available_today, shared.length, p.region_id === myRegion] };
  })
    .sort((a, b) => {
      for (let i = 0; i < a._rank.length; i++) {
        const d = Number(b._rank[i]) - Number(a._rank[i]);
        if (d) return d;
      }
      return 0;
    })
    .map(({ _rank: _r, ...rest }) => rest);
}

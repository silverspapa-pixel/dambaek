import type { RegionId, TimeSlotId } from '@/constants/regions';

export type TodayPlan = { time_slot: TimeSlotId; region_id: RegionId };

/** get_today_recommendations 함수가 돌려주는 한 사람 */
export type Recommendation = {
  id: string;
  nickname: string;
  age: number | null;
  bio: string | null;
  mbti: string | null;
  interests: string[];
  region_id: RegionId | null;
  available_today: boolean;
  today_time_slot: TimeSlotId | null;
  today_region_id: RegionId | null;
  shared_interests: string[];
  reasons: string[];
};

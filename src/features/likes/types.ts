import type { RegionId } from '@/constants/regions';

/** 연결 탭 카드에 보여 줄 칸 (서버 함수가 돌려주는 것과 같음) */
export type MiniProfile = {
  id: string;
  nickname: string;
  age: number | null;
  bio: string | null;
  mbti: string | null;
  interests: string[];
  region_id: RegionId | null;
};

export type Liker = MiniProfile & { liked_at: string };
export type Match = MiniProfile & {
  matched_at: string;
  last_message?: string | null;
  last_message_at?: string | null;
  last_message_mine?: boolean | null;
};

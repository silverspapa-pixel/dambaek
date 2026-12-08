import type { RegionId } from '@/constants/regions';

export type InterestedIn = 'male' | 'female' | 'any';

export const INTERESTED_IN_OPTIONS: { id: InterestedIn; name: string }[] = [
  { id: 'female', name: '여성' },
  { id: 'male', name: '남성' },
  { id: 'any', name: '상관없어요' },
];

/** supabase/migrations 의 profiles 표와 같은 모양 */
export type Profile = {
  id: string;
  nickname: string | null;
  bio: string | null;
  mbti: string | null;
  interests: string[];
  region_id: RegionId | null;
  pledge_single: boolean;
  /** 만나고 싶은 사람 (가입 때 선택) */
  interested_in: InterestedIn | null;
  birth_year: number | null;
  gender: 'male' | 'female' | null;
  identity_verified_at: string | null;
  selfie_verified_at: string | null;
  status: 'active' | 'paused' | 'suspended';
  onboarded_at: string | null;
  created_at: string;
  updated_at: string;
};

/** 앱에서 사용자가 직접 바꿀 수 있는 칸만 (인증·상태 칸은 서버만 바꿈) */
export type ProfileEditable = Partial<
  Pick<Profile, 'nickname' | 'bio' | 'mbti' | 'interests' | 'region_id' | 'pledge_single' | 'interested_in'>
>;

export const PROFILE_LIMITS = {
  nicknameMin: 2,
  nicknameMax: 12,
  bioMax: 60,
  interestsMin: 1,
  interestsMax: 5,
  photosMax: 3,
} as const;

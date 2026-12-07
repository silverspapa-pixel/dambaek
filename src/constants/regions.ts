/** 서비스 권역. GPS 대신 사용자가 직접 고릅니다(정밀 위치 수집 안 함). */
export const REGIONS = [
  { id: 'hongdae', name: '홍대', phase: 1 },
  { id: 'mapo', name: '마포', phase: 1 },
  { id: 'gongdeok', name: '공덕', phase: 1 },
  { id: 'yeouido', name: '여의도', phase: 1 },
  { id: 'yeongdeungpo', name: '영등포', phase: 1 },
  { id: 'dangsan', name: '당산', phase: 1 },
  { id: 'gwanghwamun', name: '광화문', phase: 2 },
  { id: 'gangnam', name: '강남', phase: 3 },
] as const;

export type RegionId = (typeof REGIONS)[number]['id'];

/** '오늘 시간 돼요' 시간대 */
export const TIME_SLOTS = [
  { id: 'lunch', name: '점심' },
  { id: 'after_work', name: '퇴근 후' },
] as const;

export type TimeSlotId = (typeof TIME_SLOTS)[number]['id'];

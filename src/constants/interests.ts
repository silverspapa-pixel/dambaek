/**
 * '요즘 관심사' 추천 태그. 사용자가 직접 입력도 할 수 있게 만들 예정입니다.
 * 가입 시 1~5개 (필수 1개).
 */
export const SUGGESTED_INTERESTS = [
  '커피', '카페 투어', '전시', '러닝', '한강 산책', '등산', '요가', '클라이밍',
  '맛집', '빵지순례', '와인', '요리', '독서', '영화', '공연', '음악',
  '사진', '여행', '반려동물', '게임', '보드게임', '자전거', '테니스', '헬스',
] as const;

/** MBTI 선택지 (선택 항목, 표시만) */
export const MBTI_TYPES = [
  'ISTJ', 'ISFJ', 'INFJ', 'INTJ', 'ISTP', 'ISFP', 'INFP', 'INTP',
  'ESTP', 'ESFP', 'ENFP', 'ENTP', 'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ',
] as const;

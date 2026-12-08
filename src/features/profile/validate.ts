import { PROFILE_LIMITS as L, type ProfileEditable } from './types';

const MBTI = /^[EI][NS][TF][JP]$/;

/** 저장 전에 화면에서 먼저 확인. 같은 규칙이 DB에도 걸려 있습니다. */
export function validateProfile(p: ProfileEditable): string[] {
  const errors: string[] = [];
  if (p.nickname !== undefined && p.nickname !== null) {
    const n = p.nickname.trim().length;
    if (n < L.nicknameMin || n > L.nicknameMax) {
      errors.push(`닉네임은 ${L.nicknameMin}~${L.nicknameMax}자로 해 주세요.`);
    }
  }
  if (p.bio && p.bio.length > L.bioMax) errors.push(`한 줄 소개는 ${L.bioMax}자까지예요.`);
  if (p.mbti && !MBTI.test(p.mbti)) errors.push('MBTI는 예: ENFP 처럼 네 글자로 골라 주세요.');
  if (p.interests && p.interests.length > L.interestsMax) {
    errors.push(`관심사는 ${L.interestsMax}개까지 고를 수 있어요.`);
  }
  return errors;
}

/** 가입 완료 조건 (DB의 onboarding_complete 규칙과 같음) */
export function canFinishOnboarding(p: ProfileEditable): boolean {
  return Boolean(
    p.nickname &&
      p.region_id &&
      p.interests &&
      p.interests.length >= L.interestsMin &&
      p.pledge_single &&
      p.interested_in,
  );
}

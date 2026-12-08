/** 서울 시각 (한국은 서머타임이 없어 UTC+9 고정). 기기 시간대와 상관없이 같은 값 */
export function seoulNow(): Date {
  return new Date(Date.now() + 9 * 60 * 60 * 1000);
}

/** 서울 기준 오늘 날짜 'YYYY-MM-DD' */
export function seoulToday(): string {
  return seoulNow().toISOString().slice(0, 10);
}

/** 서울 기준 지금 몇 시 (0~23) */
export function seoulHour(): number {
  return seoulNow().getUTCHours();
}

export type ReportReason = 'scam' | 'harassment' | 'fake' | 'spam' | 'minor' | 'other';

export const REPORT_REASONS: { id: ReportReason; label: string }[] = [
  { id: 'scam', label: '돈·투자·외부 메신저를 요구해요' },
  { id: 'harassment', label: '불쾌한 말·성희롱' },
  { id: 'fake', label: '사진·정보가 가짜 같아요' },
  { id: 'spam', label: '광고·홍보' },
  { id: 'minor', label: '미성년자로 보여요' },
  { id: 'other', label: '기타' },
];

export type BlockedPerson = { id: string; nickname: string; blocked_at: string };

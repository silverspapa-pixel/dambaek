/**
 * 사기 의심 문구 (서버 messages.flagged 규칙과 같음).
 * 계좌·송금·투자·코인, 외부 메신저로 옮기자는 말, 계좌번호 모양 숫자.
 */
const SUSPICIOUS =
  /(계좌|입금|송금|이체|투자|코인|비트코인|주식 ?리딩|수익 ?인증|텔레그램|telegram|카카오톡|카톡 ?아이디|오픈채팅|라인 ?아이디|whatsapp|위챗|wechat|\b\d{2,6}-\d{2,6}-\d{2,7}\b)/i;

export function looksSuspicious(text: string): boolean {
  return SUSPICIOUS.test(text);
}

export const SCAM_WARNING =
  '돈, 투자, 계좌, 다른 메신저로 옮기자는 이야기는 로맨스 스캠에서 자주 나와요. 만나기 전에는 송금하지 마세요.';

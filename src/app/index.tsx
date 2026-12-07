import { Redirect } from 'expo-router';

/**
 * 앱 첫 진입점.
 * 지금은 로그인 기능이 없어서 항상 시작 화면으로 보냅니다.
 * 나중에: 로그인되어 있으면 '/(tabs)' 로, 아니면 '/welcome' 으로.
 */
export default function Index() {
  return <Redirect href="/welcome" />;
}

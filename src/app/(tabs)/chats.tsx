import { AppText, Card, Screen } from '@/components';

export default function Chats() {
  return (
    <Screen>
      <Card>
        <AppText variant="heading">아직 대화가 없어요</AppText>
        <AppText tone="secondary">
          서로 좋아요를 누르면 여기서 대화할 수 있어요. 7일 동안 대화가 없으면 조용히 정리돼요.
        </AppText>
      </Card>
    </Screen>
  );
}

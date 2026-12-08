import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Switch, View } from 'react-native';

import { AppText, Card, Chip, MatchBanner, PersonCard, Screen } from '@/components';
import { REGIONS, TIME_SLOTS, type RegionId, type TimeSlotId } from '@/constants/regions';
import { useAuth } from '@/features/auth';
import { useToday } from '@/features/today/useToday';
import { seoulHour } from '@/lib/seoul';
import { colors, spacing } from '@/theme';

/**
 * 홈('오늘') 화면.
 * '오늘 시간 돼요'를 켜면 서버에 시간대·권역이 저장되고, 자정(서울)이 지나면 저절로 꺼집니다.
 * 켜 둔 사람끼리 추천 맨 위에 나옵니다.
 */
export default function Today() {
  const { profile, demoProfile, isDemo } = useAuth();
  const { plan, people, loading, error, save } = useToday();
  const home = ((isDemo ? demoProfile?.region_id : profile?.region_id) ?? 'yeouido') as RegionId;

  // 켤 때 고를 기본값: 지금 시각(서울) 기준 점심/퇴근 후, 생활 권역
  const [slot, setSlot] = useState<TimeSlotId>(defaultSlot());
  const [region, setRegion] = useState<RegionId>(home);
  useEffect(() => {
    if (plan) {
      setSlot(plan.time_slot);
      setRegion(plan.region_id);
    }
  }, [plan]);

  const on = plan !== null;
  const regionName = REGIONS.find((r) => r.id === (plan?.region_id ?? region))?.name;
  const slotName = TIME_SLOTS.find((s) => s.id === (plan?.time_slot ?? slot))?.name;

  function toggle(next: boolean) {
    save(next ? { time_slot: slot, region_id: region } : null);
  }
  function pickSlot(id: TimeSlotId) {
    setSlot(id);
    if (on) save({ time_slot: id, region_id: region });
  }
  function pickRegion(id: RegionId) {
    setRegion(id);
    if (on) save({ time_slot: slot, region_id: id });
  }

  return (
    <Screen>
      <MatchBanner />
      <Card style={on && styles.onCard}>
        <View style={styles.row}>
          <View style={styles.flex}>
            <AppText variant="heading">오늘 시간 돼요</AppText>
            <AppText variant="caption" tone="secondary">
              {on ? `오늘 ${slotName} · ${regionName}` : '켜면 오늘 만날 수 있는 사람끼리 이어져요'}
            </AppText>
          </View>
          <Switch
            value={on}
            onValueChange={toggle}
            trackColor={{ true: colors.available, false: colors.border }}
            thumbColor={colors.surface}
            accessibilityLabel="오늘 시간 돼요"
          />
        </View>
        <View style={styles.chips}>
          {TIME_SLOTS.map((s) => (
            <Chip key={s.id} label={s.name} selected={slot === s.id} onPress={() => pickSlot(s.id)} />
          ))}
        </View>
        <View style={styles.chips}>
          {REGIONS.map((r) => (
            <Chip key={r.id} label={r.name} selected={region === r.id} onPress={() => pickRegion(r.id)} />
          ))}
        </View>
        <AppText variant="caption" tone="muted">
          저장되는 건 시간대와 권역뿐이고, 자정이 지나면 저절로 꺼지고 지워져요.
        </AppText>
      </Card>

      <Card>
        <AppText variant="caption" tone="accent">
          오늘의 질문
        </AppText>
        <AppText variant="heading">비 오는 날 퇴근하면 뭐 해요?</AppText>
        <AppText variant="caption" tone="muted">
          (준비 중) 답하면 추천 카드 맨 위에 보여요.
        </AppText>
      </Card>

      <View style={styles.sectionHead}>
        <AppText variant="heading">오늘의 추천</AppText>
        <AppText variant="caption" tone="muted">
          하루 최대 10명 · 추천 이유를 함께 보여 드려요
        </AppText>
        {isDemo ? (
          <AppText variant="caption" tone="muted">
            체험용 예시 사람들이에요 (실제 사용자 아님)
          </AppText>
        ) : null}
      </View>

      {error ? (
        <Card>
          <AppText variant="caption" style={{ color: colors.danger }}>
            불러오지 못했어요: {error}
          </AppText>
        </Card>
      ) : null}

      {loading ? (
        <ActivityIndicator color={colors.textMuted} />
      ) : people.length === 0 ? (
        <Card>
          <AppText tone="secondary">
            아직 추천할 사람이 없어요. 담백은 지금 막 시작했어요. 친구에게 알려 주시면 더 빨리 채워져요.
          </AppText>
        </Card>
      ) : (
        people.map((p) => <PersonCard key={p.id} person={p} />)
      )}
    </Screen>
  );
}

function defaultSlot(): TimeSlotId {
  return seoulHour() < 14 ? 'lunch' : 'after_work';
}

const styles = StyleSheet.create({
  onCard: { borderColor: colors.available, borderWidth: 1.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  sectionHead: { gap: spacing.xs, marginTop: spacing.sm },
});

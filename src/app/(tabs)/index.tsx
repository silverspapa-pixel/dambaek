import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppText, Card, Screen } from '@/components';
import { REGIONS, TIME_SLOTS, type RegionId, type TimeSlotId } from '@/constants/regions';
import { colors, radius, spacing } from '@/theme';

/**
 * 홈('오늘') 화면.
 * 핵심 기능 '오늘 시간 돼요' 토글 자리. 지금은 화면 안에서만 기억하고(저장 X),
 * 나중에 Supabase에 저장하고 자정에 자동으로 꺼지게 만듭니다.
 */
export default function Today() {
  const [available, setAvailable] = useState(false);
  const [slot, setSlot] = useState<TimeSlotId>('after_work');
  const [region, setRegion] = useState<RegionId>('yeouido');

  const regionName = REGIONS.find((r) => r.id === region)?.name;
  const slotName = TIME_SLOTS.find((s) => s.id === slot)?.name;

  return (
    <Screen>
      <Card style={available && styles.availableCard}>
        <View style={styles.row}>
          <View style={styles.flex}>
            <AppText variant="heading">오늘 시간 돼요</AppText>
            <AppText variant="caption" tone="secondary">
              {available ? `오늘 ${slotName} · ${regionName}` : '켜면 오늘 만날 수 있는 사람끼리 이어져요'}
            </AppText>
          </View>
          <Switch
            value={available}
            onValueChange={setAvailable}
            trackColor={{ true: colors.available, false: colors.border }}
            thumbColor={colors.surface}
            accessibilityLabel="오늘 시간 돼요"
          />
        </View>

        {available && (
          <>
            <ChipRow items={TIME_SLOTS} selected={slot} onSelect={setSlot} />
            <ChipRow items={REGIONS} selected={region} onSelect={setRegion} />
            <AppText variant="caption" tone="muted">
              자정이 지나면 저절로 꺼지고 기록도 지워져요.
            </AppText>
          </>
        )}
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

      <Card>
        <AppText variant="heading">오늘의 추천</AppText>
        <AppText tone="secondary">
          하루 5~10명만 보여 드려요. 왜 추천됐는지도 함께 알려 드릴게요.
        </AppText>
        <AppText variant="caption" tone="muted">
          (준비 중)
        </AppText>
      </Card>
    </Screen>
  );
}

type ChipItem<T extends string> = { readonly id: T; readonly name: string };

function ChipRow<T extends string>({
  items,
  selected,
  onSelect,
}: {
  items: readonly ChipItem<T>[];
  selected: T;
  onSelect: (id: T) => void;
}) {
  return (
    <View style={styles.chips}>
      {items.map((item) => {
        const active = item.id === selected;
        return (
          <Pressable
            key={item.id}
            onPress={() => onSelect(item.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[styles.chip, active && styles.chipActive]}
          >
            <AppText variant="caption" tone={active ? 'inverse' : 'default'}>
              {item.name}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1, gap: spacing.xs },
  availableCard: { borderColor: colors.available, borderWidth: 1.5 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
});

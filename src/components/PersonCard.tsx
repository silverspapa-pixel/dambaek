import { StyleSheet, View } from 'react-native';

import { REGIONS, TIME_SLOTS } from '@/constants/regions';
import type { MiniProfile } from '@/features/likes/types';
import type { Recommendation } from '@/features/today/types';

import { LikeButton } from './LikeButton';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';
import { Card } from './Card';
import { SafetyLink } from './SafetySheet';

const regionName = (id: string | null) => REGIONS.find((r) => r.id === id)?.name;
const slotName = (id: string | null) => TIME_SLOTS.find((s) => s.id === id)?.name;

/**
 * 추천 카드. 얼굴 사진은 아직 없음('오늘의 한 장'은 다음 단계).
 * 추천 이유를 맨 위에 보여 줍니다 (헌장 5번).
 */
type Person = MiniProfile & Partial<Pick<Recommendation, 'available_today' | 'today_time_slot' | 'today_region_id' | 'reasons'>>;

type Props = { person: Person; note?: string; showLike?: boolean };

export function PersonCard({ person, note, showLike = true }: Props) {
  const reasons = person.reasons ?? [];
  const title = [person.nickname, person.age ? `${person.age}` : null].filter(Boolean).join(' · ');
  const today = person.available_today
    ? `오늘 ${slotName(person.today_time_slot ?? null)} · ${regionName(person.today_region_id ?? null)}`
    : null;

  return (
    <Card style={person.available_today && styles.available}>
      {reasons.length > 0 && (
        <View style={styles.reasons}>
          {reasons.map((r) => (
            <View key={r} style={styles.reason}>
              <AppText variant="caption" tone="accent">
                {r}
              </AppText>
            </View>
          ))}
        </View>
      )}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <AppText variant="heading" tone="secondary">
            {person.nickname.slice(0, 1)}
          </AppText>
        </View>
        <View style={styles.flex}>
          <AppText variant="heading">{title}</AppText>
          <AppText variant="caption" tone="muted">
            {[regionName(person.region_id), person.mbti].filter(Boolean).join(' · ')}
          </AppText>
        </View>
      </View>
      {today ? (
        <AppText variant="caption" style={styles.today}>
          ☕ {today}
        </AppText>
      ) : null}
      {person.bio ? <AppText>{person.bio}</AppText> : null}
      <AppText variant="caption" tone="secondary">
        {person.interests.map((i) => `#${i}`).join('  ')}
      </AppText>
      {note ? (
        <AppText variant="caption" tone="muted">
          {note}
        </AppText>
      ) : null}
      {showLike ? <LikeButton person={person} /> : null}
      <SafetyLink person={person} />
    </Card>
  );
}

const styles = StyleSheet.create({
  available: { borderColor: colors.available, borderWidth: 1.5 },
  reasons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  reason: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: { flex: 1 },
  today: { color: colors.available, fontWeight: '600' },
});

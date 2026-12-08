import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useLikes } from '@/features/likes/LikesProvider';
import type { MiniProfile } from '@/features/likes/types';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

/** 좋아요 버튼 + '나를 좋아해요' 표시. 매칭되면 '매칭됐어요'로 바뀜 */
export function LikeButton({ person }: { person: MiniProfile }) {
  const { sent, likers, matches, toggleLike } = useLikes();
  const matched = matches.some((m) => m.id === person.id);
  const liked = sent.has(person.id);
  const likesMe = likers.some((l) => l.id === person.id);

  if (matched) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/chat/[id]', params: { id: person.id, name: person.nickname } })}
        style={({ pressed }) => [styles.button, styles.matched, pressed && styles.pressed]}
      >
        <AppText variant="heading" tone="inverse" style={styles.label}>
          ☕ 매칭됐어요 · 대화하기
        </AppText>
      </Pressable>
    );
  }

  return (
    <View style={styles.row}>
      {likesMe ? (
        <AppText variant="caption" tone="accent" style={styles.flex}>
          ♥ 나를 좋아해요
        </AppText>
      ) : (
        <View style={styles.flex} />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: liked }}
        onPress={() => toggleLike(person)}
        style={({ pressed }) => [styles.button, liked ? styles.on : styles.off, pressed && styles.pressed]}
      >
        <AppText variant="heading" tone={liked ? 'inverse' : 'default'} style={styles.label}>
          {liked ? '♥ 좋아요 보냄' : '♡ 좋아요'}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xs },
  flex: { flex: 1 },
  button: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { borderWidth: 1, borderColor: colors.text },
  on: { backgroundColor: colors.accent },
  matched: { backgroundColor: colors.available, marginTop: spacing.xs },
  pressed: { opacity: 0.7 },
  label: { fontSize: 15 },
});

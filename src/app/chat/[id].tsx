import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, SafetyLink } from '@/components';
import { looksSuspicious, SCAM_WARNING } from '@/features/chat/scam';
import { useChat } from '@/features/chat/useChat';
import { colors, radius, spacing, typography } from '@/theme';

/** 매칭된 사람과의 1:1 대화 */
export default function Chat() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const { me, messages, loading, error, send } = useChat(id);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const list = useRef<FlatList>(null);
  const draftSuspicious = looksSuspicious(text);
  const anyFlagged = messages.some((m) => m.flagged && m.sender_id !== me);

  useEffect(() => {
    if (messages.length) setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
  }, [messages.length]);

  async function onSend() {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await send(text);
      setText('');
    } catch {
      // 오류는 화면 위쪽에 표시
    } finally {
      setSending(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: name ?? '대화',
          headerRight: () => (
            <SafetyLink
              inHeader
              person={{ id, nickname: name ?? '상대' }}
              onDone={() => (router.canGoBack() ? router.back() : router.replace('/chats'))}
            />
          ),
        }}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        {anyFlagged ? (
          <View style={styles.warning}>
            <AppText variant="caption" style={styles.warningText}>
              ⚠️ {SCAM_WARNING}
            </AppText>
          </View>
        ) : null}
        {error ? (
          <AppText variant="caption" style={[styles.pad, { color: colors.danger }]}>
            {error}
          </AppText>
        ) : null}

        <FlatList
          ref={list}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            loading ? undefined : (
              <View style={styles.empty}>
                <AppText variant="heading">먼저 인사해 볼까요?</AppText>
                <AppText variant="caption" tone="secondary" style={styles.center}>
                  상대 프로필의 관심사로 말을 걸어 보세요.{'\n'}첫 만남은 낮 시간, 사람 많은 카페에서 30분이면 충분해요.
                </AppText>
              </View>
            )
          }
          renderItem={({ item }) => {
            const mine = item.sender_id === me;
            return (
              <View style={[styles.bubbleRow, mine ? styles.right : styles.left]}>
                <View style={[styles.bubble, mine ? styles.mine : styles.theirs, item.flagged && styles.flagged]}>
                  <AppText tone={mine ? 'inverse' : 'default'}>{item.body}</AppText>
                </View>
                {item.flagged && !mine ? (
                  <AppText variant="caption" style={styles.flagNote}>
                    ⚠️ 사기 의심 문구가 있어요
                  </AppText>
                ) : null}
              </View>
            );
          }}
        />

        {draftSuspicious ? (
          <AppText variant="caption" style={[styles.pad, styles.warningText]}>
            ⚠️ 계좌·송금·외부 메신저 이야기는 상대에게 경고가 함께 보여요.
          </AppText>
        ) : null}
        <View style={styles.inputRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="메시지 보내기"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            multiline
            maxLength={1000}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="보내기"
            onPress={onSend}
            disabled={!text.trim() || sending}
            style={[styles.send, (!text.trim() || sending) && styles.sendOff]}
          >
            <AppText variant="heading" tone="inverse" style={styles.sendLabel}>
              보내기
            </AppText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  pad: { paddingHorizontal: spacing.lg },
  center: { textAlign: 'center' },
  list: { padding: spacing.lg, gap: spacing.sm, flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, paddingTop: 120 },
  bubbleRow: { maxWidth: '80%', gap: 2 },
  left: { alignSelf: 'flex-start' },
  right: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bubble: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md },
  mine: { backgroundColor: colors.primary },
  theirs: { backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  flagged: { borderWidth: 1.5, borderColor: colors.danger },
  flagNote: { color: colors.danger },
  warning: { backgroundColor: '#F6E2DC', padding: spacing.md },
  warningText: { color: colors.danger },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    ...typography.body,
    flex: 1,
    maxHeight: 120,
    color: colors.text,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  send: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
  sendOff: { opacity: 0.35 },
  sendLabel: { fontSize: 15 },
});

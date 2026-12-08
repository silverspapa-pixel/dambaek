import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { TextField } from '@/components/TextField';
import { colors, radius, spacing } from '@/theme';

import { REPORT_REASONS, type ReportReason } from './types';

type Target = { id: string; nickname: string };

type Props = {
  person: Target;
  visible: boolean;
  onClose: () => void;
  /** 차단·신고가 끝난 뒤 (예: 대화 화면 닫기) */
  onDone?: () => void;
  block: (p: Target) => Promise<void>;
  report: (p: Target, reason: ReportReason, detail?: string) => Promise<void>;
};

/** 차단·신고 시트. 상대에게는 알리지 않음 */
export function SafetySheet({ person, visible, onClose, onDone, block, report }: Props) {
  const [step, setStep] = useState<'menu' | 'report' | 'done'>('menu');
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [detail, setDetail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneText, setDoneText] = useState('');

  useEffect(() => {
    if (visible) {
      setStep('menu');
      setReason(null);
      setDetail('');
      setError(null);
    }
  }, [visible]);

  async function run(action: () => Promise<void>, text: string) {
    setBusy(true);
    setError(null);
    try {
      await action();
      setDoneText(text);
      setStep('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function finish() {
    onClose();
    onDone?.();
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={step === 'done' ? finish : onClose}>
      <Pressable style={styles.backdrop} onPress={step === 'done' ? finish : onClose} accessibilityLabel="닫기" />
      <View style={styles.sheet}>
        {step === 'menu' ? (
          <>
            <AppText variant="heading">{person.nickname}님</AppText>
            <AppText variant="caption" tone="secondary">
              차단하면 서로 추천·좋아요·대화에서 사라지고, 나눈 대화도 지워져요. 상대에게는 알리지 않아요.
            </AppText>
            <Button label="신고하기" onPress={() => setStep('report')} style={styles.danger} />
            <Button
              label={busy ? '차단하는 중…' : '차단만 하기'}
              variant="outline"
              disabled={busy}
              onPress={() => run(() => block(person), '차단했어요. 이제 서로 보이지 않아요.')}
            />
            <Button label="취소" variant="outline" onPress={onClose} />
          </>
        ) : step === 'report' ? (
          <>
            <AppText variant="heading">어떤 문제가 있었나요?</AppText>
            <View style={styles.chips}>
              {REPORT_REASONS.map((r) => (
                <Chip key={r.id} label={r.label} selected={reason === r.id} onPress={() => setReason(r.id)} />
              ))}
            </View>
            <TextField
              value={detail}
              onChangeText={setDetail}
              maxLength={500}
              multiline
              placeholder="자세한 내용 (선택)"
              hint="최근 대화 50개가 증거로 함께 보관돼요."
            />
            <Button
              label={busy ? '보내는 중…' : '신고하고 차단하기'}
              disabled={!reason || busy}
              style={styles.danger}
              onPress={() =>
                reason &&
                run(
                  () => report(person, reason, detail),
                  '신고가 접수됐어요. 차단도 같이 했어요. 운영자가 확인할게요.',
                )
              }
            />
            <Button label="뒤로" variant="outline" onPress={() => setStep('menu')} />
          </>
        ) : (
          <>
            <AppText variant="heading">{doneText}</AppText>
            <AppText variant="caption" tone="secondary">
              돈을 보내라고 하거나 다른 메신저로 옮기자고 하면 사기일 가능성이 높아요.
            </AppText>
            <Button label="확인" onPress={finish} />
          </>
        )}
        {error ? (
          <AppText variant="caption" style={{ color: colors.danger }}>
            {error}
          </AppText>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(43,42,40,0.4)' },
  sheet: {
    backgroundColor: colors.background,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  danger: { backgroundColor: colors.danger },
});

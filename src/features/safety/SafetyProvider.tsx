import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '@/features/auth';

import { SafetySheet } from './SafetySheet';
import { blockUser, getMyBlocks, reportUser, unblockUser } from './api';
import type { BlockedPerson, ReportReason } from './types';

type Target = { id: string; nickname: string };

type Ctx = {
  blocked: BlockedPerson[];
  blockedIds: Set<string>;
  block: (person: Target) => Promise<void>;
  unblock: (id: string) => Promise<void>;
  /** 신고하면 차단도 같이 됨 */
  report: (person: Target, reason: ReportReason, detail?: string) => Promise<void>;
  /** 차단·신고 시트 열기. onDone은 차단·신고가 끝나고 '확인'을 누른 뒤 */
  openSheet: (person: Target, onDone?: () => void) => void;
};

const SafetyContext = createContext<Ctx | null>(null);

/** 차단 목록. 체험 모드에서는 앱이 켜져 있는 동안만 기억 */
export function SafetyProvider({ children }: { children: ReactNode }) {
  const { session, isDemo } = useAuth();
  const userId = session?.user.id ?? null;
  const [blocked, setBlocked] = useState<BlockedPerson[]>([]);
  const [sheet, setSheet] = useState<{ person: Target; onDone?: () => void; open: boolean } | null>(null);

  useEffect(() => {
    setBlocked([]);
    if (isDemo || !userId) return;
    getMyBlocks()
      .then(setBlocked)
      .catch((e) => console.warn('차단 목록을 불러오지 못했어요', e));
  }, [isDemo, userId]);

  const addLocal = (p: Target) =>
    setBlocked((list) =>
      list.some((b) => b.id === p.id)
        ? list
        : [{ id: p.id, nickname: p.nickname, blocked_at: new Date().toISOString() }, ...list],
    );

  const block = useCallback(
    async (p: Target) => {
      if (!isDemo && userId) await blockUser(userId, p.id);
      addLocal(p);
    },
    [isDemo, userId],
  );

  const report = useCallback(
    async (p: Target, reason: ReportReason, detail?: string) => {
      if (!isDemo && userId) await reportUser(p.id, reason, detail);
      addLocal(p);
    },
    [isDemo, userId],
  );

  const unblock = useCallback(
    async (id: string) => {
      if (!isDemo && userId) await unblockUser(userId, id);
      setBlocked((list) => list.filter((b) => b.id !== id));
    },
    [isDemo, userId],
  );

  const openSheet = useCallback((person: Target, onDone?: () => void) => setSheet({ person, onDone, open: true }), []);

  const value = useMemo(
    () => ({ blocked, blockedIds: new Set(blocked.map((b) => b.id)), block, unblock, report, openSheet }),
    [blocked, block, unblock, report, openSheet],
  );

  // 시트는 카드 밖에 둠: 차단하면 카드가 사라져도 '완료' 안내가 남도록
  return (
    <SafetyContext.Provider value={value}>
      {children}
      {sheet ? (
        <SafetySheet
          person={sheet.person}
          visible={sheet.open}
          onClose={() => setSheet((s) => (s ? { ...s, open: false } : s))}
          onDone={sheet.onDone}
          block={block}
          report={report}
        />
      ) : null}
    </SafetyContext.Provider>
  );
}

export function useSafety() {
  const ctx = useContext(SafetyContext);
  if (!ctx) throw new Error('useSafety 는 SafetyProvider 안에서만 쓸 수 있어요.');
  return ctx;
}

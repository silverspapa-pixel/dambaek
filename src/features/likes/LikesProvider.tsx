import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Alert, Platform } from 'react-native';

import { useAuth } from '@/features/auth';
import { clearDemoChat } from '@/features/chat/useChat';
import { useSafety } from '@/features/safety';
import { DEMO_PEOPLE } from '@/features/today/demo';

import { cancelLike, getMyMatches, getMySentLikes, getPeopleWhoLikedMe, sendLike } from './api';
import type { Liker, Match, MiniProfile } from './types';

type Ctx = {
  sent: Set<string>;
  likers: Liker[];
  matches: Match[];
  /** 방금 생긴 매칭 (화면 위 알림용) */
  justMatched: MiniProfile | null;
  dismissMatch: () => void;
  toggleLike: (person: MiniProfile) => Promise<void>;
  refresh: () => Promise<void>;
};

const LikesContext = createContext<Ctx | null>(null);

/** 체험 모드: 예시 사람 중 이 둘은 이미 나를 좋아한 상태로 시작 */
const DEMO_LIKES_ME = ['demo-1', 'demo-3'];

export function LikesProvider({ children }: { children: ReactNode }) {
  const { session, isDemo } = useAuth();
  const userId = session?.user.id ?? null;
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [likers, setLikers] = useState<Liker[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [justMatched, setJustMatched] = useState<MiniProfile | null>(null);
  const { blocked, blockedIds } = useSafety();

  const refresh = useCallback(async () => {
    if (isDemo) {
      // 체험 모드는 서버 없이, 시작할 때 한 번만 예시 상태를 채움
      return;
    }
    if (!userId) {
      setSent(new Set());
      setLikers([]);
      setMatches([]);
      return;
    }
    const [s, l, m] = await Promise.all([getMySentLikes(userId), getPeopleWhoLikedMe(), getMyMatches()]);
    setSent(new Set(s));
    setLikers(l);
    setMatches(m);
  }, [isDemo, userId]);

  useEffect(() => {
    if (isDemo) {
      const now = new Date().toISOString();
      setSent(new Set());
      setMatches([]);
      setLikers(
        DEMO_PEOPLE.filter((p) => DEMO_LIKES_ME.includes(p.id)).map(({ gender: _g, ...p }) => ({
          ...p,
          liked_at: now,
        })),
      );
      return;
    }
    refresh().catch((e) => console.warn('좋아요 정보를 불러오지 못했어요', e));
  }, [isDemo, refresh]);

  // 차단하거나 풀면 서버 목록을 다시 받음 (서버가 차단한 사람을 빼 줌)
  // 체험 모드는 서버 대신 여기서 좋아요·매칭·대화를 지움 (풀어도 돌아오지 않음)
  useEffect(() => {
    if (!isDemo && userId) {
      refresh().catch(() => {});
      return;
    }
    if (blockedIds.size === 0) return;
    blockedIds.forEach(clearDemoChat);
    setMatches((m) => m.filter((x) => !blockedIds.has(x.id)));
    setLikers((l) => l.filter((x) => !blockedIds.has(x.id)));
    setSent((s) => new Set([...s].filter((id) => !blockedIds.has(id))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocked.length]);

  const toggleLike = useCallback(
    async (person: MiniProfile) => {
      const already = sent.has(person.id);
      const matchedAlready = matches.some((m) => m.id === person.id);
      if (matchedAlready) return; // 매칭 뒤에는 취소 없음

      const next = new Set(sent);
      if (already) next.delete(person.id);
      else next.add(person.id);
      setSent(next);

      try {
        if (isDemo || !userId) {
          const theyLikeMe = likers.some((l) => l.id === person.id);
          if (!already && theyLikeMe) {
            setMatches((m) => [{ ...person, matched_at: new Date().toISOString() }, ...m]);
            setLikers((l) => l.filter((x) => x.id !== person.id));
            setJustMatched(person);
          }
          return;
        }
        if (already) {
          await cancelLike(userId, person.id);
        } else {
          await sendLike(userId, person.id);
          const m = await getMyMatches();
          setMatches(m);
          if (m.some((x) => x.id === person.id)) {
            setLikers((l) => l.filter((x) => x.id !== person.id));
            setJustMatched(person);
          }
        }
      } catch (e) {
        setSent(sent); // 되돌리기
        const message = e instanceof Error ? e.message : String(e);
        if (Platform.OS === 'web') console.warn(message);
        else Alert.alert('좋아요를 보내지 못했어요', message);
      }
    },
    [sent, matches, likers, isDemo, userId],
  );

  const value = useMemo(
    () => ({
      sent,
      // 차단한 사람은 바로 화면에서 뺌
      likers: likers.filter((l) => !blockedIds.has(l.id)),
      matches: matches.filter((m) => !blockedIds.has(m.id)),
      justMatched: justMatched && !blockedIds.has(justMatched.id) ? justMatched : null,
      dismissMatch: () => setJustMatched(null),
      toggleLike,
      refresh,
    }),
    [sent, likers, matches, justMatched, toggleLike, refresh, blockedIds],
  );

  return <LikesContext.Provider value={value}>{children}</LikesContext.Provider>;
}

export function useLikes() {
  const ctx = useContext(LikesContext);
  if (!ctx) throw new Error('useLikes 는 LikesProvider 안에서만 쓸 수 있어요.');
  return ctx;
}

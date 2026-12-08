import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuth } from '@/features/auth';

import { listMessages, sendMessage, subscribeMessages } from './api';
import { looksSuspicious } from './scam';
import type { Message } from './types';

/** 체험 모드 대화는 앱이 켜져 있는 동안만 기억 */
const demoStore = new Map<string, Message[]>();
const DEMO_ME = 'demo-me';

/** 체험 모드: 차단하면 대화도 지움 */
export function clearDemoChat(otherId: string) {
  demoStore.delete(otherId);
}

/** 체험 모드: 연결 탭에 보여줄 마지막 메시지 */
export function demoLastMessage(otherId: string) {
  const list = demoStore.get(otherId);
  const last = list?.[list.length - 1];
  return last ? { body: last.body, mine: last.sender_id === DEMO_ME } : null;
}
const DEMO_REPLIES = [
  '안녕하세요! 반가워요 ☕',
  '저도 커피 좋아해요. 여의도 쪽 자주 가세요?',
  '이번 주에 점심 시간에 잠깐 커피 어때요?',
];

export function useChat(otherId: string) {
  const { session, isDemo } = useAuth();
  const me = isDemo ? DEMO_ME : (session?.user.id ?? null);
  const [messages, setMessages] = useState<Message[]>(() => (isDemo ? (demoStore.get(otherId) ?? []) : []));
  const [loading, setLoading] = useState(!isDemo);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const add = useCallback(
    (m: Message) =>
      setMessages((prev) => {
        if (prev.some((x) => x.id === m.id)) return prev;
        const next = [...prev, m];
        if (isDemo) demoStore.set(otherId, next);
        return next;
      }),
    [isDemo, otherId],
  );

  useEffect(() => {
    if (isDemo || !me) return;
    let active = true;
    listMessages(me, otherId)
      .then((list) => active && setMessages(list))
      .catch((e) => active && setError(e instanceof Error ? e.message : String(e)))
      .finally(() => active && setLoading(false));
    const stop = subscribeMessages(me, otherId, add);
    return () => {
      active = false;
      stop();
    };
  }, [isDemo, me, otherId, add]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = useCallback(
    async (text: string) => {
      const body = text.trim();
      if (!body || !me) return;
      setError(null);
      if (isDemo) {
        const now = Date.now();
        add({ id: `d${now}`, sender_id: me, body, flagged: looksSuspicious(body), created_at: new Date(now).toISOString() });
        const mine = (demoStore.get(otherId) ?? []).filter((m) => m.sender_id === me).length;
        const reply = DEMO_REPLIES[Math.min(mine, DEMO_REPLIES.length - 1)];
        timers.current.push(
          setTimeout(
            () => add({ id: `r${Date.now()}`, sender_id: otherId, body: reply, flagged: false, created_at: new Date().toISOString() }),
            1200,
          ),
        );
        return;
      }
      try {
        add(await sendMessage(me, otherId, body));
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        throw e;
      }
    },
    [isDemo, me, otherId, add],
  );

  return { me, messages, loading, error, send };
}

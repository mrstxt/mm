"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useI18n, type Lang } from "./i18n";
import type { YaqinTopic } from "./yaqin";

/* ============================================================
   Chat tizimi — har bir chat alohida sessionId, tarix va
   o'qilganlik holatiga ega.
   - sessionId: birinchi yaratilganda generatsiya qilinadi, saqlanadi
   - tarix: xabarlar (from, text, ts, read) — localStorage'da saqlanadi
   - read: bot xabari o'qilmagan bo'lsa → ro'yxatda yashil badge
   - chat ochilganda markRead() — barcha xabarlar read=true bo'ladi
   ============================================================ */

export type ChatId = "ai" | "coordinator" | "employee";
export const CHAT_IDS: ChatId[] = ["ai", "coordinator", "employee"];

export type ChatMessage = {
  id: string;
  from: "bot" | "me";
  text: string;
  topics?: YaqinTopic[];
  lexQuery?: string;
  ts: number;
  read: boolean;
};

export type ChatSession = {
  id: ChatId;
  sessionId: string;
  messages: ChatMessage[];
};

export function isChatId(v: string): v is ChatId {
  return (CHAT_IDS as string[]).includes(v);
}

function makeSessionId(id: ChatId): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `mm-${id}-${Date.now().toString(36)}-${rand}`;
}

function msgId(): string {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/* Birinchi ochilgadagi salomlashuv xabarlari */
const SEED: Record<ChatId, Record<Lang, { text: string; read: boolean }[]>> = {
  ai: {
    uz: [{ text: "Salom! Men Mahalla AI yordamchisiman. Qanday yordam kerak?", read: false }],
    ru: [
      { text: "Здравствуйте! Я помощник Mahalla AI. Какая помощь нужна?", read: false },
    ],
  },
  coordinator: {
    uz: [
      { text: "Demo suhbat: koordinatorga xabar yuborilmaydi.", read: true },
      { text: "Bu xabar namuna, haqiqiy so‘rov emas.", read: false },
    ],
    ru: [
      { text: "Демо-чат: сообщения координатору не отправляются.", read: true },
      { text: "Это пример сообщения, не настоящая просьба.", read: false },
    ],
  },
  employee: {
    uz: [{ text: "Demo suhbat: mahalla xodimiga xabar yuborilmaydi.", read: true }],
    ru: [{ text: "Демо-чат: сообщения сотруднику махалли не отправляются.", read: true }],
  },
};

function seedChats(lang: Lang): ChatSession[] {
  const now = Date.now();
  return CHAT_IDS.map((id) => ({
    id,
    sessionId: makeSessionId(id),
    messages: SEED[id][lang].map((m, i) => ({
      id: msgId(),
      from: "bot" as const,
      text: m.text,
      ts: now - (SEED[id][lang].length - i) * 60_000,
      read: m.read,
    })),
  }));
}

type ChatsState = {
  chats: ChatSession[];
  hydrated: boolean;
  getSession: (id: ChatId) => ChatSession;
  /** Yangi xabar qo'shish. read ixtiyoriy (default true — ko'rib turganda kelgan javob) */
  appendMessage: (
    id: ChatId,
    msg: Omit<ChatMessage, "id" | "ts" | "read"> & { read?: boolean },
  ) => void;
  /** Chat ochilganda: barcha xabarlar o'qilgan bo'ladi */
  markRead: (id: ChatId) => void;
  /** O'qilmagan bot xabarlar soni (badge) */
  unreadOf: (id: ChatId) => number;
};

const Ctx = createContext<ChatsState | null>(null);

const STORAGE_KEY = "mm.chats";

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { lang } = useI18n();
  /* SSR va birinchi render barqaror bo'lsin — seed(lang) ikkala tomonda bir xil */
  const [chats, setChats] = useState<ChatSession[]>(() => seedChats(lang));
  const [hydrated, setHydrated] = useState(false);
  /* Hydrated bo'luniga qadar kelgan xabarlar — keyin navbatdan chiqariladi */
  const pendingRef = useRef<Array<{ id: ChatId; msg: Omit<ChatMessage, "id" | "ts" | "read"> & { read?: boolean } }>>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatSession[];
        const valid =
          Array.isArray(parsed) &&
          parsed.length === CHAT_IDS.length &&
          parsed.every(
            (c) =>
              c &&
              isChatId(c.id) &&
              typeof c.sessionId === "string" &&
              Array.isArray(c.messages) &&
              c.messages.every((m) => m && typeof m.text === "string" && typeof m.read === "boolean"),
          );
        if (valid) {
          setChats(parsed);
        } else {
          // buzilgan localStorage — seed qoladi va saqlanadi (sid barqaror bo'lsin)
          setChats((prev) => {
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(prev));
            } catch {}
            return prev;
          });
        }
      } else {
        // birinchi tashrif — seed ni saqlaymiz (sessionId keyin o'zgarmasligi uchun)
        setChats((prev) => {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(prev));
          } catch {}
          return prev;
        });
      }
    } catch {
      // buzilgan localStorage — seed qoladi
    }
    setHydrated(true);
  }, []);

  /* Hydrated bo'lgach — navbatdagi xabarlarni qo'shamiz */
  useEffect(() => {
    if (!hydrated) return;
    const queue = pendingRef.current;
    if (!queue.length) return;
    pendingRef.current = [];
    queue.forEach(({ id, msg }) => appendMessageRef.current?.(id, msg));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const persist = useCallback((next: ChatSession[]) => {
    setChats(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const getSession = useCallback(
    (id: ChatId) => chats.find((c) => c.id === id)!,
    [chats],
  );

  const appendMessage = useCallback(
    (id: ChatId, msg: Omit<ChatMessage, "id" | "ts" | "read"> & { read?: boolean }) => {
      /* Hydrated bo'lunidan oldin yozilsa — seed localStorage'ni buzib yubormasin */
      if (!hydrated) {
        pendingRef.current.push({ id, msg });
        return;
      }
      const full: ChatMessage = {
        id: msgId(),
        ts: Date.now(),
        read: msg.read ?? true,
        ...msg,
      };
      setChats((prev) => {
        const next = prev.map((c) =>
          c.id === id ? { ...c, messages: [...c.messages, full] } : c,
        );
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [hydrated],
  );
  const appendMessageRef = useRef<typeof appendMessage | null>(null);
  appendMessageRef.current = appendMessage;

  const markRead = useCallback(
    (id: ChatId) => {
      /* Faqat hydrated holatda — aks holda seed yozib avvalgi o'qilganlikni buzadi */
      if (!hydrated) return;
      setChats((prev) => {
        if (!prev.some((c) => c.id === id && c.messages.some((m) => !m.read))) return prev;
        const next = prev.map((c) =>
          c.id === id ? { ...c, messages: c.messages.map((m) => (m.read ? m : { ...m, read: true })) } : c,
        );
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [hydrated],
  );

  const unreadOf = useCallback(
    (id: ChatId) =>
      chats.find((c) => c.id === id)?.messages.filter((m) => m.from === "bot" && !m.read).length ?? 0,
    [chats],
  );

  const value = useMemo<ChatsState>(
    () => ({ chats, hydrated, getSession, appendMessage, markRead, unreadOf }),
    [chats, hydrated, getSession, appendMessage, markRead, unreadOf],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useChats() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useChats must be used within ChatProvider");
  return ctx;
}

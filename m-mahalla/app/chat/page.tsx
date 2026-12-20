"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CHAT_IDS, useChats, type ChatId } from "@/lib/chats";
import { useI18n, bi } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { Icon } from "@/components/Icon";
import { Shell } from "@/components/Shell";

const ICON: Record<ChatId, { glyph: string; from: string; to: string }> = {
  ai: { glyph: "AI", from: "#29abe2", to: "#1b82c4" },
  coordinator: { glyph: "VK", from: "#29abe2", to: "#1b82c4" },
  employee: { glyph: "MX", from: "#29abe2", to: "#1b82c4" },
};

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

export default function ChatListPage() {
  const { t, lang } = useI18n();
  const { mahalla } = useApp();
  const { chats, hydrated, getSession, unreadOf } = useChats();
  const [mounted, setMounted] = useState(false);
  const [groupLast, setGroupLast] = useState<{text:string;time:number} | null>(null);
  useEffect(() => {
    setGroupLast(null);
    try { const messages = JSON.parse(localStorage.getItem(`mm.group.${mahalla.id}`) || "[]"); const last = Array.isArray(messages) ? messages[messages.length - 1] : null; if (last && typeof last.text === "string" && typeof last.time === "number") setGroupLast(last); } catch {}
  }, [mahalla.id]);
  useEffect(() => setMounted(true), []);

  return (
    <Shell>
      {/* Audit 1.2: ilova qobig'i (header + tab-bar) + 28px Large Title */}
      <h1 className="px-1 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#1c1c1e]">
        {t("nav.chat")}
      </h1>
      <p className="mt-1.5 px-1 text-[14px] text-[#636366]">{CHAT_IDS.length + 1} {lang === "ru" ? "чата" : "ta suhbat"}</p>

      <div className="mt-4 flex flex-col gap-2">
        <Link href="/chat/group" className="card flex items-center gap-3 px-4 py-4 hover:bg-[#fafafa]">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#288ac8] text-white"><Icon name="group" size={25}/></span>
          <span className="min-w-0 flex-1"><span className="block truncate text-[16px] font-semibold text-[#1c1c1e]">{bi(mahalla.name,lang)} · {lang === "ru" ? "группа махалли" : "mahalla guruhi"}</span><span className="mt-0.5 block truncate text-[13px] text-[#6e6e73]">Demo · {groupLast ? groupLast.text : (lang === "ru" ? "сообщения только на устройстве" : "xabarlar faqat shu qurilmada")}</span></span>{groupLast && <time className="text-xs text-[#6e6e73]">{formatTime(groupLast.time)}</time>}<span aria-hidden>›</span>
        </Link>
        {CHAT_IDS.map((id) => {
          const session = getSession(id);
          const msgs = session.messages;
          const last = msgs[msgs.length - 1];
          const unread = unreadOf(id);
          const meta = ICON[id];
          return (
            <Link
              key={id}
              href={`/chat/${id}`}
              aria-label={`chat-${id}`}
              className="card flex items-center gap-3 px-4 py-4 no-underline hover:bg-[#fafafa]"
            >
              <span
                aria-hidden
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
                style={{ background: `linear-gradient(160deg, ${meta.from}, ${meta.to})` }}
              >
                {meta.glyph}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="truncate text-[16px] font-semibold text-[#1c1c1e]">
                    {t(`chat.${id}`)} <span className="text-xs font-medium text-[#8a7651]">· Demo</span>
                  </span>
                  {mounted && hydrated && last && (
                    <time className="ml-auto shrink-0 text-[12px] text-[#6e6e73]" suppressHydrationWarning>
                      {formatTime(last.ts)}
                    </time>
                  )}
                </span>
                <span className="mt-0.5 flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-[13px] text-[#6e6e73]">
                    {last
                      ? `${last.from === "me" ? "→ " : ""}${last.text}`
                      : t("chat.empty")}
                  </span>
                  {mounted && unread > 0 && (
                    <span
                      aria-label={`unread-${unread}`}
                      className="grid min-w-[22px] h-[22px] shrink-0 place-items-center rounded-full px-1.5 text-[11px] font-bold text-white"
                      style={{ background: "#34c759" }}
                    >
                      {unread}
                    </span>
                  )}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </Shell>
  );
}

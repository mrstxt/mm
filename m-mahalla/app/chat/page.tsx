"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHAT_IDS, useChats, type ChatId } from "@/lib/chats";
import { useI18n } from "@/lib/i18n";
import { Icon } from "@/components/Icon";
import { Shell } from "@/components/Shell";

const AVATARS: Record<ChatId, { glyph: string; color: string }> = {
  ai: { glyph: "AI", color: "#0071bc" },
  coordinator: { glyph: "VK", color: "#57a9c9" },
  employee: { glyph: "MX", color: "#577c91" },
};

function formatTime(ts: number, lang: string): string {
  return new Date(ts).toLocaleTimeString(lang === "ru" ? "ru-RU" : "uz-UZ", { hour: "2-digit", minute: "2-digit" });
}

export default function ChatListPage() {
  const { t, lang } = useI18n();
  const ru = lang === "ru";
  const { hydrated, getSession, unreadOf } = useChats();
  const [mounted, setMounted] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);

  const items = [
    ...CHAT_IDS.map((id) => {
      const session = getSession(id);
      const last = session.messages[session.messages.length - 1];
      return { id, href: `/chat/${id}`, name: t(`chat.${id}`), preview: last ? `${last.from === "me" ? "↗ " : ""}${last.text}` : t("chat.empty"), time: mounted && hydrated ? last?.ts : undefined, unread: mounted && hydrated ? unreadOf(id) : 0, ...AVATARS[id] };
    }),
  ];
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleItems = items.filter((item) => `${item.name} ${item.preview}`.toLocaleLowerCase().includes(normalizedQuery));

  return (
    <Shell showHeader={false}>
      <section className="-mx-4 -mt-5 min-h-[calc(100dvh-68px)] bg-white px-4 pb-8 pt-5 sm:-mx-6 sm:px-6" aria-labelledby="chat-title">
        <div className="flex items-center justify-between gap-3">
          <div><h1 id="chat-title" className="text-[28px] font-bold tracking-[-0.03em] text-[#1c1c1e]">{t("nav.chat")}</h1><p className="mt-0.5 text-sm text-[#737b80]">{items.length + 1} {ru ? "чата" : "ta suhbat"}</p></div>
          <button type="button" onClick={() => { setSearchOpen(!searchOpen); if (searchOpen) setQuery(""); }} aria-label={searchOpen ? (ru ? "Закрыть поиск" : "Qidiruvni yopish") : (ru ? "Поиск чатов" : "Suhbatlarni qidirish")} aria-expanded={searchOpen} className="grid h-12 w-12 place-items-center rounded-full text-[#253942] transition hover:bg-[#eef6fa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0071bc]"><Icon name={searchOpen ? "close" : "search"} size={23}/></button>
        </div>
        {searchOpen && <div className="mt-4"><input ref={searchRef} type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={ru ? "Поиск чатов" : "Suhbatlarni qidirish"} placeholder={ru ? "Поиск по чатам" : "Suhbatlarni qidirish"} className="ios-input w-full" /></div>}

        <Link href="/chat/community?open=group" className="mt-4 flex min-h-[76px] items-center gap-3 rounded-2xl bg-[#eaf5fa] px-4 py-3 text-[#17475f] transition hover:bg-[#dcf0f8]">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#0071bc] text-white"><Icon name="group" size={24}/></span>
          <span className="min-w-0 flex-1"><strong className="block text-[15px]">{ru ? "Группа махалли" : "Mahalla guruhi"}</strong><span className="text-xs">{ru ? "Общий чат вашей махалли" : "Mahalladoshlar bilan umumiy suhbat"}</span></span><span aria-hidden>›</span>
        </Link>
        <div className="-mx-4 mt-6 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6" aria-label={ru ? "Быстрый переход к чатам" : "Suhbatlarga tez o‘tish"}>
          {items.map((item) => <Link key={item.id} href={item.href} className="flex w-[72px] shrink-0 flex-col items-center gap-2 rounded-xl text-center text-[11px] font-medium leading-tight text-[#3d4b51] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0071bc]" aria-label={item.name}>
            <span className={`grid h-16 w-16 place-items-center rounded-full text-sm font-bold ${"text-white"}`} style={{ backgroundColor: item.color }} aria-hidden>{item.glyph}</span>
            <span className="line-clamp-2 w-full">{item.name}</span>
          </Link>)}
        </div>

        <div className="mt-8 flex items-center justify-between"><h2 className="text-[19px] font-bold tracking-[-0.02em] text-[#1c1c1e]">{ru ? "Сообщения" : "Suhbatlar"}</h2><span className="text-xs font-medium text-[#829198]">Demo</span></div>
        <div className="mt-3">
          {visibleItems.map((item) => <Link key={item.id} href={item.href} className="flex min-h-[82px] items-center gap-3 rounded-2xl px-1 py-3 transition hover:bg-[#f4f9fb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0071bc]">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-xs font-bold ${"text-white"}`} style={{ backgroundColor: item.color }} aria-hidden>{item.glyph}</span>
            <span className="min-w-0 flex-1"><span className="flex items-baseline gap-2"><span className="min-w-0 flex-1 truncate text-[15px] font-bold text-[#20282c]">{item.name}</span>{item.time && <time className="shrink-0 text-[11px] text-[#8b969c]" suppressHydrationWarning>{formatTime(item.time, lang)}</time>}</span><span className="mt-1 flex items-center gap-2"><span className="min-w-0 flex-1 truncate text-[13px] text-[#758189]">{item.preview}</span>{item.unread > 0 && <span aria-label={ru ? `Непрочитанных: ${item.unread}` : `O‘qilmagan: ${item.unread}`} className="grid h-6 min-w-6 shrink-0 place-items-center rounded-full bg-[#0071bc] px-1.5 text-[11px] font-bold text-white">{item.unread}</span>}</span></span>
          </Link>)}
          {visibleItems.length === 0 && <p className="py-8 text-center text-sm text-[#758189]">{ru ? "Ничего не найдено" : "Hech narsa topilmadi"}</p>}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-[#7a898f]">{ru ? "Остальные показанные чаты — демонстрационные." : "Qolgan ko‘rsatilgan suhbatlar — demo."}</p>
      </section>
    </Shell>
  );
}

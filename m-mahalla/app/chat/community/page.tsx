"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Shell, BackLink } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { useI18n } from "@/lib/i18n";

type Profile = { id: string; name: string; joined: boolean };
type Person = { id: string; name: string };
type Message = { id: string; sender_id: string; sender_name: string; body: string; created_at: string };

export default function CommunityChat() {
  const { lang } = useI18n(); const ru = lang === "ru";
  const [profile, setProfile] = useState<Profile | null>(null); const [loading, setLoading] = useState(true);
  const [needProfile, setNeedProfile] = useState(false); const [consent, setConsent] = useState(false);
  const [people, setPeople] = useState<Person[]>([]); const [query, setQuery] = useState("");
  const [room, setRoom] = useState<Person | "group" | null>(null); const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const roomKey = room === "group" ? "group" : room?.id || ""; const currentRoom = useRef(roomKey); currentRoom.current = roomKey;
  const uiError = ru ? "Не удалось связаться с чатом. Попробуйте ещё раз." : "Chatga ulanib bo‘lmadi. Qayta urinib ko‘ring.";
  const post = useCallback(async (data: object) => fetch("/api/community", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }), []);
  const refreshProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/community?mode=profile", { cache: "no-store" });
      if (res.status === 401) { setNeedProfile(true); setProfile(null); return; }
      if (!res.ok) throw new Error();
      setProfile(await res.json()); setNeedProfile(false); setError("");
    } catch { setError(uiError); } finally { setLoading(false); }
  }, [uiError]);
  useEffect(() => { void refreshProfile(); }, [refreshProfile]);
  useEffect(() => { if (profile?.joined && new URLSearchParams(window.location.search).get("open") === "group") setRoom("group"); }, [profile?.joined]);
  useEffect(() => {
    if (!profile?.joined || roomKey) return;
    let active = true;
    const timer = setTimeout(async () => { try { const res = await fetch(`/api/community?mode=people&q=${encodeURIComponent(query.trim())}`, { cache: "no-store" }); if (!res.ok) throw new Error(); const data = await res.json(); if (active) setPeople(data.people); } catch { if (active) setError(uiError); } }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [profile?.joined, query, roomKey, uiError]);
  const loadMessages = useCallback(async () => {
    if (!roomKey) return;
    try {
      const res = await fetch(`/api/community?mode=messages&peer=${encodeURIComponent(roomKey)}`, { cache: "no-store" });
      if (!res.ok) throw new Error(); const data = await res.json() as { messages: Message[] };
      if (currentRoom.current !== roomKey) return;
      setMessages(data.messages);
      if (roomKey === "group" && data.messages.length) {
        const read = await post({ action: "read_group", lastId: data.messages[data.messages.length - 1].id });
        if (read.ok) window.dispatchEvent(new Event("mm-community-read"));
      }
    } catch { if (currentRoom.current === roomKey) setError(uiError); }
  }, [roomKey, post, uiError]);
  useEffect(() => { if (!roomKey) return; setMessages([]); void loadMessages(); const timer = setInterval(() => void loadMessages(), 5000); return () => clearInterval(timer); }, [roomKey, loadMessages]);
  async function join() {
    if (!consent) return; setBusy(true); setError("");
    try { const res = await post({ action: "join", consent: true }); if (!res.ok) throw new Error(); await refreshProfile(); }
    catch { setError(uiError); } finally { setBusy(false); }
  }
  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!text.trim() || !roomKey || busy) return; const message = text.trim(); setBusy(true); setError("");
    try { const res = await post({ action: "send", peer: roomKey, text: message }); if (!res.ok) throw new Error(); setText(""); await loadMessages(); }
    catch { setError(uiError); } finally { setBusy(false); }
  }
  const box = "rounded-[20px] border border-[#e5edf1] bg-white p-4";
  return <Shell showHeader={false}>
    {room ? <button onClick={() => { setRoom(null); setError(""); }} className="mb-4 min-h-12 text-sm font-semibold text-[#0071bc]">‹ {ru ? "Назад к чатам" : "Suhbatlarga qaytish"}</button> : <BackLink href="/chat"/>}
    <h1 className="text-[26px] font-bold tracking-tight text-[#183541]">{room ? (room === "group" ? (ru ? "Группа махалли" : "Mahalla guruhi") : room.name) : (ru ? "Соседи" : "Mahalladoshlar")}</h1>
    {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error} <button type="button" className="underline" onClick={() => { setLoading(true); void refreshProfile(); }}>{ru ? "Повторить" : "Qayta urinish"}</button></p>}
    {loading ? <p className="mt-5 text-sm">{ru ? "Загрузка…" : "Yuklanmoqda…"}</p> : needProfile ? <div className={`${box} mt-5 text-sm leading-6`}><p>{ru ? "Сначала зарегистрируйтесь в профиле." : "Avval profilda ro‘yxatdan o‘ting."}</p><Link className="mt-3 inline-flex min-h-12 items-center font-semibold text-[#0071bc]" href="/profile">{ru ? "Перейти в профиль" : "Profilga o‘tish"} ›</Link></div> : profile && !profile.joined ? <div className={`${box} mt-5 space-y-4`}>
      <p className="text-sm leading-6 text-[#53666e]">{ru ? "Ваше имя будет доступно другим участникам выбранной махалли, телефон не показывается. Место проживания не проверяется. Сообщения группы видны всем её участникам." : "Ismingiz tanlangan mahalladagi ishtirokchilarga ko‘rinadi, telefon raqamingiz ko‘rsatilmaydi. Yashash joyi tasdiqlanmaydi. Guruh xabarlari barcha ishtirokchilarga ko‘rinadi."}</p>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 h-5 w-5" />{ru ? "Согласен показывать своё имя соседям и участвовать в чате." : "Ismim mahalladoshlarga ko‘rinishiga va chatda qatnashishga roziman."}</label>
      <button onClick={join} disabled={!consent || busy} className="min-h-12 w-full rounded-xl bg-[#0071bc] px-4 font-semibold text-white disabled:opacity-50">{ru ? "Войти в чат" : "Chatga kirish"}</button>
    </div> : profile && room ? <div className="mt-4">
      {room === "group" && <p className="mb-3 text-xs leading-5 text-[#68777c]">{ru ? "Сообщения видны всем участникам выбранной махалли. Место проживания не проверяется." : "Xabarlar shu mahallani tanlagan barcha ishtirokchilarga ko‘rinadi. Yashash joyi tekshirilmaydi."}</p>}
      <div className="min-h-[35vh] space-y-3 rounded-2xl bg-[#e6f2f8] p-4" aria-live="polite">{!messages.length && <p className="text-center text-sm text-[#647a85]">{ru ? "Пока нет сообщений" : "Hozircha xabar yo‘q"}</p>}{messages.map(m => <div key={m.id} className={`w-fit max-w-[85%] rounded-2xl px-3 py-2 shadow-sm ${m.sender_id === profile.id ? "ml-auto bg-[#0071bc] text-white" : "bg-white text-[#233d49]"}`}>
        {room === "group" && m.sender_id !== profile.id && <p className="mb-1 text-xs font-bold text-[#0071bc]">{m.sender_name}</p>}
        <p className="whitespace-pre-wrap break-words text-sm">{m.body}</p><time className="mt-1 block text-right text-[10px] opacity-70">{new Date(m.created_at).toLocaleTimeString(ru ? "ru-RU" : "uz-UZ", { hour: "2-digit", minute: "2-digit" })}</time>
      </div>)}</div>
      <form onSubmit={send} className="mt-3 flex gap-2"><input className="ios-input min-w-0 flex-1" maxLength={2000} value={text} onChange={e => setText(e.target.value)} aria-label={ru ? "Сообщение" : "Xabar"} placeholder={ru ? "Сообщение…" : "Xabar yozing…"}/><button className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#0071bc] text-white disabled:opacity-50" aria-label={ru ? "Отправить" : "Yuborish"} disabled={busy || !text.trim()}><Icon name="paperplane" size={21}/></button></form>
    </div> : profile?.joined ? <div className="mt-5 space-y-4">
      <button onClick={() => setRoom("group")} className={`${box} flex min-h-[72px] w-full items-center gap-3 text-left`}><span className="grid h-12 w-12 place-items-center rounded-full bg-[#e2f3fa] text-[#0071bc]"><Icon name="group" size={24}/></span><span><strong className="block">{ru ? "Группа махалли" : "Mahalla guruhi"}</strong><span className="text-xs text-[#68777c]">{ru ? "Общий чат" : "Umumiy suhbat"}</span></span></button>
      <label className="block text-sm font-semibold">{ru ? "Найти соседа по имени" : "Mahalladoshni ismi bilan toping"}<input type="search" className="ios-input mt-2 w-full" maxLength={80} value={query} onChange={e => setQuery(e.target.value)} placeholder={ru ? "Введите имя" : "Ismni yozing"}/></label>
      <p className="text-xs leading-5 text-[#68777c]">{ru ? "Показаны согласившиеся участники выбранной махалли. Место проживания не проверяется. Уведомления видны только в открытом приложении." : "Faqat shu mahallada ismini ko‘rsatishga rozi bo‘lganlar chiqadi. Yashash joyi tekshirilmaydi. Bildirishnomalar faqat ochiq ilovada ko‘rinadi."}</p>
      <div className="space-y-2">{people.map(person => <button key={person.id} onClick={() => setRoom(person)} className={`${box} flex min-h-[64px] w-full items-center gap-3 text-left`}><span className="grid h-10 w-10 place-items-center rounded-full bg-[#0071bc] font-bold text-white">{person.name.charAt(0).toUpperCase()}</span><span className="min-w-0 flex-1 truncate font-semibold">{person.name}</span><span aria-hidden>›</span></button>)}{!people.length && <p className="py-3 text-sm text-[#68777c]">{ru ? "Участников не найдено" : "Mahalladoshlar topilmadi"}</p>}</div>
    </div> : null}
  </Shell>;
}

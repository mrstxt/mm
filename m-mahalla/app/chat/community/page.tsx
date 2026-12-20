"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Shell, BackLink } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { useApp } from "@/lib/store";
import { useI18n, bi } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase-browser";

type Profile = { user_id: string; display_name: string; mahalla_id: string; discoverable: boolean };
type Person = { user_id: string; display_name: string };
type Message = { id: number; sender_id: string; recipient_id: string | null; body: string; created_at: string };

export default function CommunityChat() {
  const db = getSupabase();
  const { lang } = useI18n(); const ru = lang === "ru";
  const { mahalla, profile: localProfile } = useApp();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [phone, setPhone] = useState(""); const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [name, setName] = useState(""); const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const [people, setPeople] = useState<Person[]>([]); const [query, setQuery] = useState("");
  const [room, setRoom] = useState<Person | "group" | null>(null);
  const [messages, setMessages] = useState<Message[]>([]); const [text, setText] = useState("");
  const roomKey = `${user?.id || ""}:${profile?.mahalla_id || ""}:${room === "group" ? "group" : room?.user_id || ""}`;
  const roomKeyRef = useRef(roomKey); roomKeyRef.current = roomKey;

  useEffect(() => {
    if (!db) { setLoading(false); return; }
    let active = true;
    db.auth.getSession().then(({ data, error }) => { if (active) { setUser(data.session?.user ?? null); if (error) setError(error.message); setLoading(false); } });
    const { data: subscription } = db.auth.onAuthStateChange((_event, session) => { if (active) setUser(session?.user ?? null); });
    return () => { active = false; subscription.subscription.unsubscribe(); };
  }, [db]);

  useEffect(() => {
    setProfile(null); setRoom(null); setPeople([]); setMessages([]);
    if (!db || !user) return;
    setProfileLoading(true);
    let active = true;
    db.from("community_profiles").select("user_id,display_name,mahalla_id,discoverable").eq("user_id", user.id).maybeSingle().then(({ data, error }) => { if (!active) return; setProfileLoading(false); if (error) setError(error.message); else setProfile(data); });
    return () => { active = false; };
  }, [db, user]);

  useEffect(() => {
    if (!db || !user || !profile?.discoverable) return;
    let active = true;
    const timer = setTimeout(() => { db.rpc("community_people", { search_text: query.trim() }).then(({ data, error }) => { if (!active) return; if (error) setError(error.message); else setPeople(data || []); }); }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [db, user, profile, query]);

  const loadMessages = useCallback(async () => {
    if (!db || !user || !profile || !room) return;
    let request = db.from("community_messages").select("id,sender_id,recipient_id,body,created_at").eq("mahalla_id", profile.mahalla_id);
    request = room === "group" ? request.is("recipient_id", null) : request.or(`and(sender_id.eq.${user.id},recipient_id.eq.${room.user_id}),and(sender_id.eq.${room.user_id},recipient_id.eq.${user.id})`);
    const requestedRoom = roomKey;
    const { data, error } = await request.order("created_at", { ascending: false }).limit(100);
    if (roomKeyRef.current !== requestedRoom) return;
    if (error) setError(error.message); else setMessages((data || []).reverse());
  }, [db, user, profile, room, roomKey]);
  useEffect(() => { if (!room) return; setMessages([]); void loadMessages(); const timer = setInterval(() => void loadMessages(), 5000); return () => clearInterval(timer); }, [room, loadMessages]);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault(); if (!db) return;
    if (!/^\+[1-9]\d{7,14}$/.test(phone.trim())) { setError(ru ? "Введите номер в формате +998…" : "Raqamni +998… shaklida kiriting."); return; }
    setBusy(true); setError(""); const { error } = await db.auth.signInWithOtp({ phone: phone.trim() }); setBusy(false);
    if (error) setError(error.message); else setStep("code");
  }
  async function verify(e: React.FormEvent) {
    e.preventDefault(); if (!db) return;
    setBusy(true); setError(""); const { error } = await db.auth.verifyOtp({ phone: phone.trim(), token: code.trim(), type: "sms" }); setBusy(false);
    if (error) setError(error.message);
  }
  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); if (!db || !user || !mahalla.id || !consent) return;
    const displayName = name.trim(); if (displayName.length < 2 || displayName.length > 80) return;
    setBusy(true); setError("");
    const next = { user_id: user.id, display_name: displayName, mahalla_id: mahalla.id, discoverable: true };
    const { error } = await db.from("community_profiles").upsert(next); setBusy(false);
    if (error) setError(error.message); else setProfile(next);
  }
  async function send(e: React.FormEvent) {
    e.preventDefault(); if (!db || !user || !profile || !room || !text.trim() || busy) return;
    setBusy(true); setError("");
    const { error } = await db.from("community_messages").insert({ sender_id: user.id, recipient_id: room === "group" ? null : room.user_id, mahalla_id: profile.mahalla_id, body: text.trim() });
    setBusy(false); if (error) setError(error.message); else { setText(""); await loadMessages(); }
  }
  async function signOut() { if (!db) return; const { error } = await db.auth.signOut(); if (error) setError(error.message); }
  const box = "rounded-[20px] bg-white p-4 shadow-sm";
  const button = "min-h-12 rounded-xl bg-[#0071bc] px-4 font-semibold text-white disabled:opacity-50";
  const input = "ios-input w-full";
  return <Shell showHeader={false}>
    {room ? <button onClick={() => setRoom(null)} className="mb-4 min-h-12 text-sm font-semibold text-[#0071bc]">‹ {ru ? "Назад к чатам" : "Suhbatlarga qaytish"}</button> : <BackLink href="/chat"/>}
    <h1 className="text-[26px] font-bold tracking-tight text-[#183541]">{room ? (room === "group" ? (ru ? "Группа махалли" : "Mahalla guruhi") : room.display_name) : (ru ? "Соседи" : "Mahalladoshlar")}</h1>
    {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {!db ? <div className={`${box} mt-5 text-sm leading-6 text-[#52636b]`}>{ru ? "Реальный чат ещё не подключён: необходимо настроить Supabase и SMS." : "Haqiqiy chat hali ulanmagan: Supabase va SMS xizmati sozlanishi kerak."}</div> : loading ? <p className="mt-5 text-sm">{ru ? "Загрузка…" : "Yuklanmoqda…"}</p> : user?.is_anonymous ? <div className={`${box} mt-5 space-y-4`}><p className="text-sm leading-6 text-[#53666e]">{ru ? "Для этого чата пока требуется вход по SMS. Выход из анонимного профиля может привести к потере доступа к его данным." : "Bu chat uchun hozircha SMS orqali kirish kerak. Anonim profildan chiqilsa, uning ma’lumotlariga kirish yo‘qolishi mumkin."}</p><button onClick={signOut} className={button}>{ru ? "Выйти из профиля" : "Profildan chiqish"}</button></div> : !user ? <form onSubmit={step === "phone" ? sendCode : verify} className={`${box} mt-5 space-y-4`}>
      <p className="text-sm leading-6 text-[#53666e]">{ru ? "Подтвердите номер телефона по SMS для входа в чат." : "Chatga kirish uchun telefon raqamingizni SMS orqali tasdiqlang."}</p>
      <label className="block text-sm font-semibold">{ru ? "Номер телефона" : "Telefon raqami"}<input className={`${input} mt-2`} type="tel" autoComplete="tel" placeholder="+998901234567" value={phone} disabled={step === "code"} onChange={e => setPhone(e.target.value)} required /></label>
      {step === "code" && <label className="block text-sm font-semibold">{ru ? "SMS-код" : "SMS kod"}<input className={`${input} mt-2`} inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value)} required /></label>}
      <button className={`${button} w-full`} disabled={busy}>{step === "phone" ? (ru ? "Получить код" : "Kod olish") : (ru ? "Подтвердить" : "Tasdiqlash")}</button>
      {step === "code" && <button type="button" className="min-h-12 text-sm text-[#0071bc]" onClick={() => { setStep("phone"); setCode(""); setError(""); }}>{ru ? "Изменить номер" : "Raqamni o‘zgartirish"}</button>}
    </form> : profileLoading ? <p className="mt-5 text-sm">{ru ? "Загрузка…" : "Yuklanmoqda…"}</p> : !profile?.discoverable ? <form onSubmit={saveProfile} className={`${box} mt-5 space-y-4`}>
      <p className="text-sm leading-6 text-[#53666e]">{ru ? "Имя будет видно соседям в выбранной махалле. Номер телефона другим пользователям не показывается." : "Ismingiz tanlangan mahalladagi foydalanuvchilarga ko‘rinadi. Telefon raqamingiz boshqa foydalanuvchilarga ko‘rsatilmaydi."}</p>
      <label className="block text-sm font-semibold">{ru ? "Ваше имя" : "Ismingiz"}<input className={`${input} mt-2`} maxLength={80} minLength={2} placeholder={localProfile.fullName || (ru ? "Имя" : "Ism")} value={name} onChange={e => setName(e.target.value)} required /></label>
      <p className="text-sm">{ru ? "Выбранная махалля" : "Tanlangan mahalla"}: <strong>{bi(mahalla.name, lang)}</strong></p>
      <p className="text-xs leading-5 text-[#7b6b47]">{ru ? "Махалля выбирается пользователем и не проверяется. Не отправляйте конфиденциальные данные в группу." : "Mahalla foydalanuvchi tomonidan tanlanadi va tasdiqlanmaydi. Guruhga maxfiy ma’lumot yubormang."}</p>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 h-5 w-5" required />{ru ? "Согласен показывать моё имя соседям и участвовать в чате." : "Ismim mahalladoshlarga ko‘rinishiga va chatda qatnashishga roziman."}</label>
      <button className={`${button} w-full`} disabled={busy || !mahalla.id || !consent}>{ru ? "Продолжить" : "Davom etish"}</button>
      <button type="button" className="min-h-12 text-sm text-[#0071bc]" onClick={signOut}>{ru ? "Выйти" : "Chiqish"}</button>
    </form> : room ? <div className="mt-4">
      {room === "group" && <p className="mb-3 text-xs leading-5 text-[#68777c]">{ru ? "Сообщения видны всем участникам выбранной махалли. Принадлежность не проверяется." : "Xabarlar tanlangan mahalladagi barcha a’zolarga ko‘rinadi. Mahallaga mansublik tekshirilmaydi."}</p>}
      <div className="min-h-[35vh] space-y-3 rounded-2xl bg-[#e6f2f8] p-4" aria-live="polite">{messages.length === 0 && <p className="text-center text-sm text-[#647a85]">{ru ? "Пока нет сообщений" : "Hozircha xabar yo‘q"}</p>}{messages.map(m => <div key={m.id} className={`w-fit max-w-[85%] rounded-2xl px-3 py-2 shadow-sm ${m.sender_id === user.id ? "ml-auto bg-[#0071bc] text-white" : "bg-white text-[#233d49]"}`}>
        {room === "group" && m.sender_id !== user.id && <p className="mb-1 text-xs font-bold text-[#0071bc]">{people.find(p => p.user_id === m.sender_id)?.display_name || (ru ? "Участник" : "Ishtirokchi")}</p>}
        <p className="whitespace-pre-wrap break-words text-sm">{m.body}</p><time className="mt-1 block text-right text-[10px] opacity-70">{new Date(m.created_at).toLocaleTimeString(ru ? "ru-RU" : "uz-UZ", {hour:"2-digit",minute:"2-digit"})}</time>
      </div>)}</div>
      <form onSubmit={send} className="mt-3 flex gap-2"><input className={`${input} min-w-0 flex-1`} maxLength={2000} value={text} onChange={e => setText(e.target.value)} aria-label={ru ? "Сообщение" : "Xabar"} placeholder={ru ? "Сообщение…" : "Xabar yozing…"} /><button className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#0071bc] text-white disabled:opacity-50" aria-label={ru ? "Отправить" : "Yuborish"} disabled={busy || !text.trim()}><Icon name="paperplane" size={21}/></button></form>
    </div> : <div className="mt-5 space-y-4">
      <div className={`${box} flex items-center justify-between gap-3`}><div><p className="font-semibold">{profile.display_name}</p><p className="text-xs text-[#68777c]">{profile.mahalla_id === mahalla.id ? bi(mahalla.name,lang) : profile.mahalla_id} · {ru ? "Имя видно соседям" : "Ismingiz mahalladoshlarga ko‘rinadi"}</p></div><button onClick={signOut} className="min-h-12 text-sm font-semibold text-[#0071bc]">{ru ? "Выйти" : "Chiqish"}</button></div>
      <button onClick={() => setRoom("group")} className={`${box} flex min-h-[72px] w-full items-center gap-3 text-left`}><span className="grid h-12 w-12 place-items-center rounded-full bg-[#e2f3fa] text-[#0071bc]"><Icon name="group" size={24}/></span><span><strong className="block">{ru ? "Группа махалли" : "Mahalla guruhi"}</strong><span className="text-xs text-[#68777c]">{ru ? "Общий чат" : "Umumiy suhbat"}</span></span></button>
      <label className="block text-sm font-semibold">{ru ? "Найти соседа по имени" : "Mahalladoshni ismi bilan toping"}<input type="search" className={`${input} mt-2`} maxLength={80} value={query} onChange={e => setQuery(e.target.value)} placeholder={ru ? "Введите имя" : "Ismni yozing"}/></label>
      <p className="text-xs leading-5 text-[#68777c]">{ru ? "Показаны только согласившиеся участники выбранной махалли. Принадлежность не проверяется." : "Faqat tanlangan mahallada ismini ko‘rsatishga rozi bo‘lganlar chiqadi. Mahallaga mansublik tekshirilmaydi."}</p>
      <div className="space-y-2">{people.map(person => <button key={person.user_id} onClick={() => setRoom(person)} className={`${box} flex min-h-[64px] w-full items-center gap-3 text-left`}><span className="grid h-10 w-10 place-items-center rounded-full bg-[#0071bc] font-bold text-white">{person.display_name.charAt(0).toUpperCase()}</span><span className="min-w-0 flex-1 truncate font-semibold">{person.display_name}</span><span aria-hidden>›</span></button>)}{people.length === 0 && <p className="py-3 text-sm text-[#68777c]">{ru ? "Участников не найдено" : "Mahalladoshlar topilmadi"}</p>}</div>
    </div>}
  </Shell>;
}

"use client";
import { useEffect, useState } from "react";
import { Shell, BackLink } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { useI18n, bi } from "@/lib/i18n";
import { useApp } from "@/lib/store";

type Message = { id: string; text: string; time: number };
export default function GroupPage() {
  const { lang } = useI18n(); const ru = lang === "ru"; const { mahalla } = useApp();
  const [messages,setMessages] = useState<Message[]>([]); const [text,setText] = useState(""); const [loaded,setLoaded] = useState(false); const [error,setError] = useState(false);
  const key = `mm.group.${mahalla.id}`;
  useEffect(()=>{ setLoaded(false); setMessages([]); setError(false); if (!mahalla.id) return; try { const value = JSON.parse(localStorage.getItem(key) || "[]"); setMessages(Array.isArray(value) ? value.filter((m:Message)=>m && typeof m.text === "string" && typeof m.time === "number" && typeof m.id === "string") : []); } catch { setError(true); } setLoaded(true); },[key,mahalla.id]);
  function send(e:React.FormEvent) { e.preventDefault(); if (!text.trim() || !loaded || error) return; const next = [...messages,{id:crypto.randomUUID(),text:text.trim(),time:Date.now()}]; try { localStorage.setItem(key,JSON.stringify(next)); setMessages(next); setText(""); } catch { setError(true); } }
  return <Shell showHeader={false}><BackLink href="/chat"/><div className="overflow-hidden rounded-[22px] border border-[#d7e3e6] bg-[#e4eff0]">
    <div className="flex items-center gap-3 bg-white px-4 py-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#288ac8] text-white"><Icon name="group" size={23}/></span><div><h1 className="font-bold text-[#173e35]">{bi(mahalla.name,lang)} · {ru?"группа":"guruhi"}</h1><p className="text-xs text-[#698078]">{ru?"Демонстрация, не общий чат":"Demo, umumiy chatga ulanmagan"}</p></div></div>
    <div className="min-h-[42vh] space-y-3 p-4" aria-live="polite"><p className="mx-auto max-w-sm rounded-2xl bg-white/80 p-3 text-center text-xs leading-relaxed text-[#526962]">{ru?"Сообщения видны только на этом устройстве. Участники группы их не получат.":"Xabarlar faqat shu qurilmada ko‘rinadi. Guruh a’zolariga yuborilmaydi."}</p>{messages.map(m=><div key={m.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-[#d2f3dd] px-3 py-2 shadow-sm"><p className="whitespace-pre-wrap break-words text-sm text-[#213b30]">{m.text}</p><time className="mt-1 block text-right text-[10px] text-[#648474]">{new Date(m.time).toLocaleTimeString(lang === "ru" ? "ru-RU" : "uz-UZ",{hour:"2-digit",minute:"2-digit"})}</time></div>)}</div>
    {error && <p role="alert" className="px-4 py-2 text-sm text-red-700">{ru?"Не удалось прочитать или сохранить сообщения на устройстве.":"Qurilmada xabarlarni o‘qish yoki saqlash imkoni bo‘lmadi."}</p>}
    <form onSubmit={send} className="flex gap-2 bg-white p-3"><input value={text} onChange={e=>setText(e.target.value)} maxLength={2000} aria-label={ru?"Сообщение":"Xabar"} placeholder={ru?"Сообщение…":"Xabar yozing…"} className="ios-input min-w-0 flex-1"/><button type="submit" disabled={!loaded || error || !text.trim()} aria-label={ru?"Сохранить сообщение":"Xabarni saqlash"} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#288ac8] text-white disabled:opacity-40"><Icon name="paperplane" size={21}/></button></form>
  </div></Shell>;
}

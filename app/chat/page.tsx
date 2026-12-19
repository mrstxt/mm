"use client";

import React, { useEffect, useRef, useState } from "react";
import { Shell } from "@/components/Shell";
import { useI18n } from "@/lib/i18n";
import { haptic, useTelegram } from "@/lib/telegram";

type Msg = { id: number; from: "bot" | "me"; text: string };

const GREETING: Record<string, string> = {
  uz: "Salom! Men avtomatik yordamchiman. Qanday yordam kerak? Mavzuni tanlang yoki yozing.",
  ru: "Здравствуйте! Я автоматический помощник. Какая помощь нужна? Выберите тему или напишите.",
};

const REPLIES: { match: RegExp; uz: string; ru: string }[] = [
  {
    match: /nafaqa|пособи|bolaga|детск/i,
    uz: "Bolaga nafaqa uchun xizmat №1017 — My.gov.uz da rasmiy ariza bor. «Xizmatlar» bo'limidan «Oila va bolalar» ni tanlang.",
    ru: "Для детского пособия — услуга №1017 на My.gov.uz. Откройте «Услуги» → «Семья и дети».",
  },
  {
    match: /yo'l|дорог|маршрут|karta|карта|pandus|пандус/i,
    uz: "Kartada muassasalar, to'siqlar va qo'shni so'rovlarini ko'rishingiz mumkin. «Karta» tabini oching — 18 vs 22 daqiqa misolini ham ko'rasiz.",
    ru: "На карте видны учреждения, препятствия и просьбы соседей. Откройте вкладку «Карта» — там пример 18 против 22 минут.",
  },
  {
    match: /yordam so|помощь нуж|dori|аптек|нужна помощь/i,
    uz: "«Yo'l-yo'lakay» bo'limida 5 bosqichli yordam oqimi bor: yaratish → tekshirish → yo'l → kelishuv → yakunlash.",
    ru: "В разделе «Yo'l-yo'lakay» — процесс из 5 шагов: создание → проверка → путь → согласование → завершение.",
  },
  {
    match: /ish|работ|ваканс|bandlik/i,
    uz: "Bandlik markazi va ISHVAQT bo'limi «Xizmatlar» → «Bandlik» da. Shuningdek «Inson» markazi maslahatlari bor.",
    ru: "Центр занятости и ISHVAQT — в «Услуги» → «Занятость». Также есть консультации центра «Инсон».",
  },
];

const TOPICS = [
  { uz: "Nafaqa va yordam", ru: "Пособия и помощь" },
  { uz: "Yo'l va xarita", ru: "Дорога и карта" },
  { uz: "Qo'shni yordami", ru: "Помощь соседей" },
  { uz: "Ish topish", ru: "Найти работу" },
];

export default function ChatPage() {
  const { t, lang } = useI18n();
  const { tg } = useTelegram();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMsgs([{ id: 0, from: "bot", text: GREETING[lang] }]);
  }, [lang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  const send = (text: string) => {
    const value = text.trim();
    if (!value) return;
    haptic(tg);
    setMsgs((m) => [...m, { id: Date.now(), from: "me", text: value }]);
    setInput("");
    setTyping(true);

    setTimeout(() => {
      const found = REPLIES.find((r) => r.match.test(value));
      const reply = found
        ? lang === "uz"
          ? found.uz
          : found.ru
        : lang === "uz"
          ? "Tushunarli. «Xizmatlar» bo'limidan yo'nalish tanlang yoki savolingizni batafsilroq yozing. Kerak bo'lsa, mahalla xodimiga yo'naltiraman (demo)."
          : "Понятно. Выберите направление в разделе «Услуги» или опишите вопрос подробнее. При необходимости направлю сотруднику махалли (демо).";
      setMsgs((m) => [...m, { id: Date.now() + 1, from: "bot", text: reply }]);
      setTyping(false);
    }, 700);
  };

  return (
    <Shell>
      {/* iMessage uslubidagi sarlavha */}
      <div className="mb-3 flex items-center gap-3 px-1">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white"
          style={{ background: "linear-gradient(135deg,#0071bc,#29abe2)" }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M12 3.5c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.15-2.9-.42L5 19l1.2-2.7C4.8 14.9 3.5 13 3.5 10.5c0-3.9 3.8-7 8.5-7Z"
              fill="currentColor"
              fillOpacity=".95"
            />
            <circle cx="8.5" cy="10.5" r="1" fill="#0071bc" />
            <circle cx="12" cy="10.5" r="1" fill="#0071bc" />
            <circle cx="15.5" cy="10.5" r="1" fill="#0071bc" />
          </svg>
        </div>
        <div>
          <h1 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1c1c1e]">
            {t("chat.title")}
          </h1>
          <p className="text-[13px] text-[#1b8a4b]">● {t("chat.auto")}</p>
        </div>
      </div>

      <div className="card flex min-h-[55vh] flex-col overflow-hidden">
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {msgs.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] whitespace-pre-line px-3.5 py-2 text-[15px] leading-[1.35] tracking-[-0.01em] ${
                  m.from === "me"
                    ? "rounded-[18px] rounded-br-[4px] text-white"
                    : "rounded-[18px] rounded-bl-[4px] bg-[rgba(118,118,128,.12)] text-[#1c1c1e]"
                }`}
                style={
                  m.from === "me"
                    ? { background: "linear-gradient(180deg,#1a86d6,#0071bc)" }
                    : undefined
                }
              >
                {m.text}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="rounded-[18px] rounded-bl-[4px] bg-[rgba(118,118,128,.12)] px-4 py-3 text-[#3c3c43]/50">
                <span className="inline-flex gap-1">
                  <i className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" style={{ animationDelay: "0ms" }} />
                  <i className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" style={{ animationDelay: "150ms" }} />
                  <i className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" style={{ animationDelay: "300ms" }} />
                </span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Tez mavzular */}
        <div className="flex gap-2 overflow-x-auto border-t border-[#3c3c43]/10 px-3 py-2 no-scrollbar">
          {TOPICS.map((tp) => (
            <button
              key={tp.ru}
              className="chip shrink-0 bg-white text-[#0071bc]"
              style={{ border: "0.5px solid rgba(60,60,67,.12)" }}
              onClick={() => send(lang === "uz" ? tp.uz : tp.ru)}
            >
              {lang === "uz" ? tp.uz : tp.ru}
            </button>
          ))}
        </div>

        {/* iMessage input bar */}
        <form
          className="flex items-center gap-2 border-t border-[#3c3c43]/10 bg-[#f9f9f9] p-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("chat.placeholder")}
            className="flex-1 rounded-full border border-[#3c3c43]/15 bg-white px-4 py-2 text-[16px] outline-none transition focus:border-[#0071bc]"
          />
          <button
            type="submit"
            aria-label={t("chat.send")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition active:scale-90 disabled:opacity-40"
            style={{ background: "linear-gradient(180deg,#1a86d6,#0071bc)" }}
            disabled={!input.trim()}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path d="M8 13V3M8 3 3.5 7.5M8 3l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </div>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-[#3c3c43]/45">
        {t("chat.hint")}
      </p>
    </Shell>
  );
}

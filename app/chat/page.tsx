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
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-lg">
          🤖
        </div>
        <div>
          <h1 className="text-base font-extrabold text-ink">{t("chat.title")}</h1>
          <p className="text-xs text-aqua-700">● {t("chat.auto")}</p>
        </div>
      </div>

      <div className="card flex min-h-[55vh] flex-col overflow-hidden">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {msgs.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  m.from === "me"
                    ? "rounded-br-md bg-brand-600 text-white"
                    : "rounded-bl-md bg-brand-50 text-ink"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-md bg-brand-50 px-4 py-3 text-sm text-slate-400">
                ●●●
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Tez mavzular */}
        <div className="flex gap-2 overflow-x-auto border-t border-brand-50 px-3 py-2 no-scrollbar">
          {TOPICS.map((tp) => (
            <button
              key={tp.ru}
              className="chip shrink-0 border border-brand-200 bg-white text-brand-700"
              onClick={() => send(lang === "uz" ? tp.uz : tp.ru)}
            >
              {lang === "uz" ? tp.uz : tp.ru}
            </button>
          ))}
        </div>

        <form
          className="flex gap-2 border-t border-brand-50 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("chat.placeholder")}
            className="flex-1 rounded-xl border border-brand-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-400"
          />
          <button type="submit" className="btn-primary px-4" aria-label={t("chat.send")}>
            ➤
          </button>
        </form>
      </div>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-400">
        {t("chat.hint")}
      </p>
    </Shell>
  );
}

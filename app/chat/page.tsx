"use client";

import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { Shell } from "@/components/Shell";
import { useI18n, type Lang } from "@/lib/i18n";
import { haptic, useTelegram } from "@/lib/telegram";
import { classifyYaqinOffline, type YaqinTopic } from "@/lib/yaqin";

type Message = {
  id: number;
  from: "assistant" | "resident";
  text: string;
  topics?: YaqinTopic[];
};

type Copy = {
  greeting: string;
  subheading: string;
  placeholder: string;
  send: string;
  suggestionTitle: string;
  quick: string[];
  source: string;
  official: string;
  openCard: string;
  footnote: string;
  typing: string;
  waiting: string;
  offline: string;
  connected: string;
  empty: string;
  clarify: string;
  benefit: string;
  inson: string;
  status: string;
  benefitTitle: string;
  insonTitle: string;
  statusTitle: string;
  benefitLink: string;
  insonLink: string;
  statusLink: string;
};

const COPY: Record<Lang, Copy> = {
  uz: {
    greeting: "Assalomu alaykum! Men Mahalla AI yordamchisiman. Savolingizni oddiy so'zlar bilan yozing — tekshirilgan xizmatlarni topishga yordam beraman.",
    subheading: "Mahallangiz uchun aqlli yordamchi",
    placeholder: "Masalan: Bolalar nafaqasiga qayerdan ariza beraman?",
    send: "Yuborish",
    suggestionTitle: "Tezkor savollar",
    quick: ["Bolalar nafaqasi", "Inson markazi", "Ariza holati · Baraka"],
    source: "Tekshirilgan manba",
    official: "Rasmiy manba",
    openCard: "Batafsil",
    footnote: "Javoblar ma'lumot uchun; yakuniy qarorni vakolatli idora qabul qiladi. Pasport, tashxis yoki aniq manzilni yubormang.",
    typing: "Mahalla AI izlayapti…",
    waiting: "Savolingizni yozing — yordam beraman",
    offline: "Zaxira rejimi · AI hozircha ulanmagan",
    connected: "AI ulangan",
    empty: "Savolni aniqlashtirib bera olasizmi? Quyidagi mavzulardan birini tanlang yoki Xizmatlar bo'limini oching.",
    clarify: "Qaysi tuman yoki mahallada markaz izlayapsiz? Saytdagi manzil demo ma'lumot bo'lishi mumkin — borishdan oldin rasmiy manbadan tekshiring.",
    benefit: "Bolalar nafaqasi yoki moddiy yordam uchun My.gov.uz portalidagi 1017-xizmat orqali ariza topshirishingiz mumkin. Yaqin atrofdagi «Inson» markazidan ham maslahat olish mumkin.",
    inson: "Ijtimoiy masala bo'yicha «Inson» markaziga murojaat qilishingiz mumkin. Saytdagi mahalliy ma'lumotlar demo bo'lishi mumkin; manzil va ish vaqtini borishdan oldin rasmiy manbadan tekshiring.",
    status: "Ariza holatini Baraka xizmatida tekshiring. Men shaxsiy ariza holatini ko'ra olmayman va idora qarorini oldindan ayta olmayman.",
    benefitTitle: "Bolalar nafaqasi · №1017",
    insonTitle: "«Inson» markazi",
    statusTitle: "Baraka · ariza holati",
    benefitLink: "My.gov.uz rasmiy xizmati",
    insonLink: "Markazlar ma'lumoti",
    statusLink: "Baraka ma'lumoti",
  },
  ru: {
    greeting: "Здравствуйте! Я помощник Mahalla AI. Напишите вопрос обычными словами — помогу найти проверенную услугу.",
    subheading: "Умный помощник вашей махалли",
    placeholder: "Например: где подать заявление на детское пособие?",
    send: "Отправить",
    suggestionTitle: "Популярные вопросы",
    quick: ["Детское пособие", "Центр «Инсон»", "Статус заявления · Baraka"],
    source: "Проверенный источник",
    official: "Официальный источник",
    openCard: "Подробнее",
    footnote: "Ответы носят информационный характер; окончательное решение принимает ведомство. Не отправляйте паспорт, диагноз или точный адрес.",
    typing: "Mahalla AI ищет…",
    waiting: "Напишите вопрос — постараюсь помочь",
    offline: "Резервный режим · AI пока не подключён",
    connected: "AI подключён",
    empty: "Уточните, пожалуйста, вопрос. Выберите одну из тем ниже или откройте раздел «Услуги».",
    clarify: "В каком районе или махалле вы ищете центр? Местные данные на сайте могут быть демонстрационными — проверьте адрес и часы работы по официальному источнику перед визитом.",
    benefit: "Подать заявление на детское пособие или материальную помощь можно через услугу №1017 на My.gov.uz. За очной консультацией также можно обратиться в центр «Инсон».",
    inson: "По социальным вопросам можно обратиться в центр «Инсон». Местные сведения на сайте могут быть демонстрационными; уточните адрес и часы работы по официальному источнику перед визитом.",
    status: "Проверьте статус заявления в сервисе Baraka. Я не вижу данные личного заявления и не могу предсказать решение ведомства.",
    benefitTitle: "Детское пособие · №1017",
    insonTitle: "Центр «Инсон»",
    statusTitle: "Baraka · статус заявления",
    benefitLink: "Официальная услуга My.gov.uz",
    insonLink: "Информация о центрах",
    statusLink: "Информация Baraka",
  },
};

const TOPIC_CARDS: Record<YaqinTopic, { title: keyof Copy; href: string; external?: string; description: keyof Copy }> = {
  benefit_1017: {
    title: "benefitTitle",
    href: "/services/child-benefit-1017",
    external: "https://my.gov.uz/ru/service/1017",
    description: "benefitLink",
  },
  inson: {
    title: "insonTitle",
    href: "/services/inson-center",
    external: "https://nihma.uz/oi/inson-centers/locations",
    description: "insonLink",
  },
  status: {
    title: "statusTitle",
    href: "/services/baraka-social",
    external: "https://baraka.gov.uz/",
    description: "statusLink",
  },
};

function answerFor(topics: YaqinTopic[], copy: Copy) {
  if (!topics.length) return copy.empty;
  const answers: Record<YaqinTopic, string> = {
    benefit_1017: copy.benefit,
    inson: copy.inson,
    status: copy.status,
  };
  const answer = topics.map((topic) => answers[topic]).join("\n\n");
  return topics.includes("inson") && topics.length === 1 ? `${answer}\n\n${copy.clarify}` : answer;
}

export default function ChatPage() {
  const { lang } = useI18n();
  const { tg } = useTelegram();
  const copy = COPY[lang];
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [mode, setMode] = useState<"ai" | "offline" | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([{ id: 0, from: "assistant", text: copy.greeting }]);
  }, [copy.greeting]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || typing) return;
    haptic(tg);
    setMessages((current) => [...current, { id: Date.now(), from: "resident", text: question }]);
    setInput("");
    setTyping(true);

    let topics = classifyYaqinOffline(question);
    let nextMode: "ai" | "offline" = "offline";
    try {
      const result = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: question }),
      });
      if (result.ok) {
        const data = (await result.json()) as { topics?: unknown; mode?: unknown };
        if (Array.isArray(data.topics)) {
          topics = data.topics.filter((topic): topic is YaqinTopic =>
            topic === "benefit_1017" || topic === "inson" || topic === "status",
          );
        }
        nextMode = data.mode === "ai" ? "ai" : "offline";
      }
    } catch {
      // Keep the local topic matcher available if the API is offline.
    }

    setMode(nextMode);
    setMessages((current) => [
      ...current,
      {
        id: Date.now() + 1,
        from: "assistant",
        text: answerFor(topics, copy),
        topics,
      },
    ]);
    setTyping(false);
  };

  return (
    <Shell>
      <div className="mb-4 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-700 to-aqua-700 p-4 text-white shadow-lg shadow-brand-800/15">
        <div className="flex items-center gap-3">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl shadow-inner shadow-white/10">
            ✳
            <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-brand-700 bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,.9)]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight">Mahalla AI</h1>
              <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[9px] font-bold tracking-widest text-emerald-100">BETA</span>
            </div>
            <p className="text-xs text-brand-100">{copy.subheading}</p>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-2 text-[11px] text-white/80">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,.9)]" />
          {mode === null ? copy.waiting : mode === "ai" ? copy.connected : copy.offline}
        </p>
      </div>

      <section className="card flex min-h-[54vh] flex-col overflow-hidden border-brand-100/80 shadow-card">
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.from === "resident" ? "justify-end" : "justify-start"}`}>
              {message.from === "assistant" && (
                <div className="mr-2 mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-aqua-600 text-xs font-black text-white shadow-md shadow-brand-600/20">M</div>
              )}
              <div className="max-w-[88%]">
                <div className={`whitespace-pre-line rounded-2xl px-3.5 py-3 text-sm leading-relaxed ${message.from === "resident" ? "rounded-br-md bg-brand-700 text-white shadow-md shadow-brand-700/15" : "rounded-bl-md border border-brand-100 bg-brand-50/80 text-ink"}`}>
                  {message.text}
                </div>
                {message.topics && message.topics.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {message.topics.map((topic) => {
                      const card = TOPIC_CARDS[topic];
                      return (
                        <article key={topic} className="rounded-2xl border border-brand-100 bg-white p-3 shadow-sm shadow-brand-900/5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-aqua-700">✦ {copy.source}</p>
                          <h2 className="mt-1 text-sm font-extrabold text-ink">{copy[card.title]}</h2>
                          <p className="mt-1 text-xs text-slate-500">{copy[card.description]}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Link className="rounded-xl bg-brand-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-800" href={card.href}>
                              {copy.openCard} <span aria-hidden>↗</span>
                            </Link>
                            {card.external && (
                              <a className="rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100" href={card.external} target="_blank" rel="noopener noreferrer">
                                {copy.official} ↗
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex items-center gap-2 text-xs font-medium text-brand-600" role="status" aria-live="polite">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-brand-50">✳</span>
              <span>{copy.typing}</span>
              <span className="flex gap-1"><i className="h-1 w-1 animate-pulse rounded-full bg-aqua-500" /><i className="h-1 w-1 animate-pulse rounded-full bg-aqua-500 [animation-delay:150ms]" /><i className="h-1 w-1 animate-pulse rounded-full bg-aqua-500 [animation-delay:300ms]" /></span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-brand-100 bg-brand-50/40 px-3 pb-2 pt-3">
          <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{copy.suggestionTitle}</p>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {copy.quick.map((suggestion) => (
              <button key={suggestion} type="button" disabled={typing} onClick={() => void send(suggestion)} className="shrink-0 rounded-full border border-brand-200 bg-white px-3 py-2 text-xs font-semibold text-brand-800 shadow-sm transition hover:border-aqua-400 hover:bg-aqua-50 disabled:opacity-50">
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <form className="flex items-end gap-2 border-t border-brand-100 bg-white p-3" onSubmit={(event) => { event.preventDefault(); void send(input); }}>
          <label className="sr-only" htmlFor="mahalla-ai-question">{copy.placeholder}</label>
          <textarea
            id="mahalla-ai-question"
            value={input}
            onChange={(event) => setInput(event.target.value.slice(0, 400))}
            onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(input); } }}
            placeholder={copy.placeholder}
            maxLength={400}
            rows={1}
            className="max-h-28 min-h-11 flex-1 resize-y rounded-2xl border border-brand-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-aqua-500 focus:bg-white focus:ring-4 focus:ring-aqua-500/10"
          />
          <button type="submit" disabled={!input.trim() || typing} aria-label={copy.send} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-aqua-600 text-lg font-bold text-white shadow-md shadow-brand-700/20 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40">
            ↗
          </button>
        </form>
      </section>

      <p className="mt-3 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2.5 text-center text-[10px] leading-relaxed text-amber-900/75">
        {copy.footnote}
      </p>
    </Shell>
  );
}

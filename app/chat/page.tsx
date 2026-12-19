"use client";

import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { Shell } from "@/components/Shell";
import { useI18n, bi, type Lang } from "@/lib/i18n";
import { SERVICES, type Service } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";
import {
  classifyYaqinOffline,
  containsSensitiveYaqinData,
  isYaqinTopic,
  serviceIdForTopic,
  type FixedYaqinTopic,
  type YaqinTopic,
} from "@/lib/yaqin";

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
  catalogSource: string;
  openCard: string;
  openMap: string;
  openHelp: string;
  servicesLink: string;
  mapLink: string;
  helpLink: string;
  footnote: string;
  typing: string;
  waiting: string;
  offline: string;
  connected: string;
  empty: string;
  catalogIntro: string;
  sensitiveWarning: string;
  rateLimited: string;
  benefit: string;
  inson: string;
  status: string;
  neighbor: string;
  map: string;
  benefitTitle: string;
  insonTitle: string;
  statusTitle: string;
  neighborTitle: string;
  mapTitle: string;
  whoFor: string;
  where: string;
  updated: string;
};

const COPY: Record<Lang, Copy> = {
  uz: {
    greeting: "Assalomu alaykum! Men Mahalla AI yordamchisiman. Xizmat, yo'l yoki qo'shni yordami haqida savolingizni oddiy so'zlar bilan yozing.",
    subheading: "Mahallangiz uchun aqlli yordamchi",
    placeholder: "Masalan: Bolalar nafaqasiga qayerdan ariza beraman?",
    send: "Yuborish",
    suggestionTitle: "Tezkor savollar",
    quick: ["Bolalar nafaqasi", "Uyda parvarish", "Ish topish", "Pandus yoki qulay yo'l", "Qo'shni yordami"],
    source: "Platforma katalogi",
    official: "Rasmiy manba",
    catalogSource: "Manba",
    openCard: "Xizmatni ochish",
    openMap: "Xaritani ochish",
    openHelp: "Yordam bo'limini ochish",
    servicesLink: "Xizmatlar",
    mapLink: "Xarita",
    helpLink: "Qo'shni yordami",
    footnote: "AI ulanganida savol matni mavzuni aniqlash uchun AI xizmatiga yuboriladi. Katalogdagi ayrim manzil va xizmatlar demo — manbani tekshiring. Pasport, tashxis, telefon yoki aniq manzil yubormang; nafaqa qarorini idora qabul qiladi.",
    typing: "Mahalla AI izlayapti…",
    waiting: "Savolingizni yozing — yordam beraman",
    offline: "Zaxira rejimi · AI hozircha ulanmagan",
    connected: "AI ulangan",
    empty: "Mos mavzuni aniqlay olmadim. Xizmatlar ro'yxatini ko'ring yoki savolingizni boshqacha yozing.",
    catalogIntro: "Platforma katalogidan mos ma'lumot topildi. Tafsilotlar va manbani quyidagi kartadan ko'ring.",
    sensitiveWarning: "Xavfsizlik uchun shaxsiy ma'lumotni yubormadim. Iltimos, telefon, pasport/JShShIR, tashxis yoki aniq uy manzilini olib tashlab, savolni qayta yozing.",
    rateLimited: "So'rovlar tez-tez yuborildi. Biroz kutib, qayta urinib ko'ring. Xizmatlar, xarita va yordam bo'limlari hozir ham ochiq.",
    benefit: "Bolalar nafaqasi yoki moddiy yordam uchun My.gov.uz portalidagi 1017-xizmat orqali ariza topshirish mumkin. Ariza natijasini faqat vakolatli idora belgilaydi.",
    inson: "Ijtimoiy masala bo'yicha «Inson» markaziga murojaat qilishingiz mumkin. Mahalliy manzil va ish vaqti demo bo'lishi mumkin — borishdan oldin rasmiy manbadan tekshiring.",
    status: "Ariza holatini Baraka xizmatida tekshiring. Men shaxsiy ariza ma'lumotlarini ko'ra olmayman va holatni tasdiqlay olmayman.",
    neighbor: "Qo'shni yordami «Yo'l-yo'lakay» bo'limida koordinator orqali tashkil qilinadi. Aniq manzilni chatga yozmang; koordinator zarur ma'lumotni alohida kelishadi.",
    map: "Xaritada muassasa, pandus va to'siq ma'lumotlarini ko'ring. Ayrim belgilari demo yoki fuqaro xabari bo'lishi mumkin — safardan oldin tekshiring.",
    benefitTitle: "Bolalar nafaqasi · №1017",
    insonTitle: "«Inson» markazi",
    statusTitle: "Baraka · ariza holati",
    neighborTitle: "Qo'shni yordami",
    mapTitle: "Qulay yo'l va xarita",
    whoFor: "Kimlar uchun",
    where: "Qayerdan foydalanish",
    updated: "Katalog tekshirgan sana",
  },
  ru: {
    greeting: "Здравствуйте! Я помощник Mahalla AI. Напишите обычными словами, что нужно найти: услугу, доступный путь или помощь соседей.",
    subheading: "Умный помощник вашей махалли",
    placeholder: "Например: где подать заявление на детское пособие?",
    send: "Отправить",
    suggestionTitle: "Популярные вопросы",
    quick: ["Детское пособие", "Уход на дому", "Найти работу", "Пандус или доступный путь", "Помощь соседей"],
    source: "Каталог платформы",
    official: "Официальный источник",
    catalogSource: "Источник",
    openCard: "Открыть услугу",
    openMap: "Открыть карту",
    openHelp: "Открыть помощь",
    servicesLink: "Услуги",
    mapLink: "Карта",
    helpLink: "Помощь соседей",
    footnote: "При подключённом AI текст вопроса передаётся AI-сервису для определения темы. Некоторые адреса и услуги в каталоге демонстрационные — проверяйте источник. Не отправляйте паспорт, диагноз, телефон или точный адрес; решение о пособии принимает ведомство.",
    typing: "Mahalla AI ищет…",
    waiting: "Напишите вопрос — постараюсь помочь",
    offline: "Резервный режим · AI пока не подключён",
    connected: "AI подключён",
    empty: "Не удалось определить тему. Посмотрите каталог услуг или переформулируйте вопрос.",
    catalogIntro: "Нашёл подходящую запись в каталоге платформы. Подробности и источник — в карточке ниже.",
    sensitiveWarning: "В целях безопасности личные данные не отправлены. Удалите номер телефона, паспорт/ПИНФЛ, диагноз или точный домашний адрес и повторите вопрос.",
    rateLimited: "Слишком много запросов за короткое время. Подождите немного и попробуйте снова. Разделы услуг, карты и помощи доступны.",
    benefit: "Подать заявление на детское пособие или материальную помощь можно через услугу №1017 на My.gov.uz. Решение по заявлению принимает уполномоченное ведомство.",
    inson: "По социальным вопросам можно обратиться в центр «Инсон». Местные адреса и часы работы могут быть демонстрационными — проверьте их по официальному источнику перед визитом.",
    status: "Проверьте статус заявления в сервисе Baraka. Я не вижу данные личного заявления и не могу подтвердить его статус.",
    neighbor: "Помощь соседей организуется через раздел «Yo'l-yo'lakay» и координатора. Не пишите точный адрес в чате; координатор согласует необходимые сведения отдельно.",
    map: "На карте можно посмотреть учреждения, пандусы и препятствия. Часть отметок может быть демонстрационной или сообщённой жителями — проверьте данные перед поездкой.",
    benefitTitle: "Детское пособие · №1017",
    insonTitle: "Центр «Инсон»",
    statusTitle: "Baraka · статус заявления",
    neighborTitle: "Помощь соседей",
    mapTitle: "Доступный путь и карта",
    whoFor: "Для кого",
    where: "Где получить",
    updated: "Дата проверки каталога",
  },
};

const FIXED_ANSWERS: Record<FixedYaqinTopic, keyof Copy> = {
  benefit_1017: "benefit",
  inson: "inson",
  status: "status",
  neighbor_help: "neighbor",
  accessible_map: "map",
};

function answerFor(topics: YaqinTopic[], copy: Copy) {
  if (!topics.length) return copy.empty;
  return topics
    .map((topic) => topic in FIXED_ANSWERS
      ? copy[FIXED_ANSWERS[topic as FixedYaqinTopic]]
      : copy.catalogIntro)
    .join("\n\n");
}

function serviceHref(service: Service) {
  if (service.id === "ramp-check") return "/map";
  if (service.id === "companion" || service.id === "elder-help") return "/help";
  return `/services/${service.id}`;
}

function serviceActionLabel(service: Service, copy: Copy) {
  if (service.id === "ramp-check") return copy.openMap;
  if (service.id === "companion" || service.id === "elder-help") return copy.openHelp;
  return copy.openCard;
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
    setInput("");

    if (containsSensitiveYaqinData(question)) {
      setMessages((current) => [
        ...current,
        { id: Date.now(), from: "resident", text: question },
        { id: Date.now() + 1, from: "assistant", text: copy.sensitiveWarning },
      ]);
      return;
    }

    setMessages((current) => [...current, { id: Date.now(), from: "resident", text: question }]);
    setTyping(true);

    let topics = classifyYaqinOffline(question);
    let nextMode: "ai" | "offline" = "offline";
    let specialReply: string | null = null;
    try {
      const result = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: question }),
      });
      if (result.status === 422) {
        specialReply = copy.sensitiveWarning;
      } else if (result.status === 429) {
        specialReply = copy.rateLimited;
      } else if (result.ok) {
        const data = (await result.json()) as { topics?: unknown; mode?: unknown };
        if (Array.isArray(data.topics)) topics = data.topics.filter(isYaqinTopic);
        nextMode = data.mode === "ai" ? "ai" : "offline";
      }
    } catch {
      // Keep the local catalogue matcher available when the API is unreachable.
    }

    setMode(nextMode);
    setMessages((current) => [
      ...current,
      {
        id: Date.now() + 1,
        from: "assistant",
        text: specialReply ?? answerFor(topics, copy),
        topics: specialReply ? undefined : topics,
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
                      const serviceId = serviceIdForTopic(topic);
                      const service = serviceId ? SERVICES.find((item) => item.id === serviceId) : undefined;
                      if (!service) return null;
                      const officialUrl = service.id === "child-benefit-1017" && lang === "uz"
                        ? "https://my.gov.uz/"
                        : service.officialUrl;
                      const sourceUrl = officialUrl || service.sourceUrl;
                      return (
                        <article key={topic} className="rounded-2xl border border-brand-100 bg-white p-3 shadow-sm shadow-brand-900/5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-aqua-700">✦ {copy.source}</p>
                          <h2 className="mt-1 text-sm font-extrabold text-ink">{bi(service.name, lang)}</h2>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">{bi(service.conditions, lang)}</p>
                          <dl className="mt-2 grid gap-1 text-[11px] text-slate-500">
                            <div><dt className="inline font-semibold">{copy.whoFor}: </dt><dd className="inline">{bi(service.forWhom, lang)}</dd></div>
                            <div><dt className="inline font-semibold">{copy.where}: </dt><dd className="inline">{bi(service.where, lang)}</dd></div>
                            <div><dt className="inline font-semibold">{copy.updated}: </dt><dd className="inline">{service.checked}</dd></div>
                          </dl>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Link className="rounded-xl bg-brand-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-800" href={serviceHref(service)}>
                              {serviceActionLabel(service, copy)} <span aria-hidden>↗</span>
                            </Link>
                            <a className="rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100" href={sourceUrl} target="_blank" rel="noopener noreferrer">
                              {officialUrl ? copy.official : `${copy.catalogSource}: ${bi(service.source, lang)}`} ↗
                            </a>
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
          <div className="mt-2 flex items-center justify-center gap-4 text-[11px] font-semibold text-brand-700">
            <Link href="/services" className="underline decoration-brand-300 underline-offset-2">{copy.servicesLink}</Link>
            <Link href="/map" className="underline decoration-brand-300 underline-offset-2">{copy.mapLink}</Link>
            <Link href="/help" className="underline decoration-brand-300 underline-offset-2">{copy.helpLink}</Link>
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

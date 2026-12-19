"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Shell, BackLink } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { Icon } from "@/components/Icon";
import { useI18n, bi, type Lang } from "@/lib/i18n";
import { SERVICES, type Service } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";
import {
  buildLexSearchUrl,
  classifyYaqinOffline,
  containsSensitiveYaqinData,
  isYaqinTopic,
  serviceIdForTopic,
  type FixedYaqinTopic,
  type YaqinTopic,
} from "@/lib/yaqin";
import { isChatId, useChats, type ChatMessage, type ChatId } from "@/lib/chats";

/* ============================================================
   Suhbat xonasi — /chat/[id]
   - ai: to'liq Mahalla AI oqimi (offline classify, sezgirlik
     filtri, tez savollar, xizmat kartalari, Lex.uz)
   - coordinator / employee: demo javoblar
   - har bir chat alohida sessionId va tarixga ega (store)
   - xona ochilganda xabarlar o'qilgan deb belgilanadi
   ============================================================ */

type Copy = {
  greeting: string;
  connected: string;
  offline: string;
  typing: string;
  quick: string[];
  sensitiveWarning: string;
  rateLimited: string;
  empty: string;
  catalogIntro: string;
  benefit: string;
  inson: string;
  status: string;
  neighbor: string;
  map: string;
  legal: string;
  source: string;
  official: string;
  openCard: string;
  openMap: string;
  openHelp: string;
  where: string;
  whoFor: string;
  checked: string;
  lexTitle: string;
  lexDescription: string;
  lexSearch: string;
  legalNote: string;
  dataNote: string;
  coordinatorReply: string;
  employeeReply: string;
};

const COPY: Record<Lang, Copy> = {
  uz: {
    greeting: "Salom! Men Mahalla AI yordamchisiman. Qanday yordam kerak? Mavzuni tanlang yoki savolingizni yozing.",
    connected: "Mahalla AI ulangan",
    offline: "Zaxira rejimi · AI hozircha ulanmagan",
    typing: "Mahalla AI izlayapti…",
    quick: ["Nafaqa va yordam", "Yo'l va xarita", "Qo'shni yordami", "Ish topish"],
    sensitiveWarning: "Xavfsizlik uchun shaxsiy ma'lumot yuborilmadi. Telefon, pasport/JShShIR, tashxis yoki aniq manzilni olib tashlab, savolni qayta yozing.",
    rateLimited: "So'rovlar tez-tez yuborildi. Biroz kutib, qayta urinib ko'ring.",
    empty: "Mos mavzuni aniqlay olmadim. Savolni aniqlashtiring yoki Xizmatlar bo'limidan qo'lda tanlang.",
    catalogIntro: "Platforma katalogidan mos ma'lumot topildi. Tafsilotlar va manbani kartadan ko'ring.",
    benefit: "Bolalar nafaqasi yoki moddiy yordam uchun My.gov.uz portalidagi 1017-xizmat orqali ariza topshirish mumkin. Ariza natijasini vakolatli idora belgilaydi.",
    inson: "Ijtimoiy masala bo'yicha «Inson» markaziga murojaat qilishingiz mumkin. Mahalliy manzil va ish vaqti demo bo'lishi mumkin — borishdan oldin rasmiy manbadan tekshiring.",
    status: "Ariza holatini Baraka xizmatida tekshiring. Men shaxsiy ariza ma'lumotlarini ko'ra olmayman va holatni tasdiqlay olmayman.",
    neighbor: "Qo'shni yordami «Yo'l-yo'lakay» bo'limida koordinator orqali tashkil qilinadi. Aniq manzilni chatga yozmang.",
    map: "Xaritada muassasa, pandus va to'siq ma'lumotlarini ko'ring. Ayrim belgilari demo yoki fuqaro xabari bo'lishi mumkin — safardan oldin tekshiring.",
    legal: "Qonun yoki huquqiy asosni izlash uchun Lex.uz rasmiy bazasini oching. Men qonun bo'yicha yuridik xulosa bermayman.",
    source: "Platforma katalogi",
    official: "Rasmiy manba",
    openCard: "Xizmatni ochish",
    openMap: "Xaritani ochish",
    openHelp: "Yordamni ochish",
    where: "Qayerdan foydalanish",
    whoFor: "Kimlar uchun",
    checked: "Sana",
    lexTitle: "Lex.uz — rasmiy huquqiy baza",
    lexDescription: "Savolingiz Lex.uz qidiruviga uzatiladi. Natijadagi hujjatning amaldagi tahriri va sanasini tekshiring.",
    lexSearch: "Lex.uz da qidirish",
    legalNote: "Huquqiy qaror qabul qilishdan oldin mutaxassis bilan maslahatlashing.",
    dataNote: "AI ulanganida savol mavzuni aniqlash uchun uzatiladi. Shaxsiy ma'lumot yubormang; katalogdagi ayrim yozuvlar demo.",
    coordinatorReply: "Murojaatingiz koordinatorga uzatildi. (demo rejim)",
    employeeReply: "Savolingiz mahalla xodimiga uzatildi. (demo rejim)",
  },
  ru: {
    greeting: "Здравствуйте! Я помощник Mahalla AI. Какая помощь нужна? Выберите тему или напишите вопрос.",
    connected: "Mahalla AI подключён",
    offline: "Резервный режим · AI пока не подключён",
    typing: "Mahalla AI ищет…",
    quick: ["Пособия и помощь", "Доступный путь и карта", "Помощь соседей", "Поиск работы"],
    sensitiveWarning: "Личные данные не отправлены. Удалите телефон, паспорт/ПИНФЛ, диагноз или точный адрес и повторите вопрос.",
    rateLimited: "Слишком много запросов. Подождите немного и попробуйте снова.",
    empty: "Не удалось определить тему. Уточните вопрос или выберите услугу в каталоге.",
    catalogIntro: "Нашёл подходящую запись в каталоге платформы. Подробности и источник — в карточке.",
    benefit: "Заявление на детское пособие или материальную помощь можно подать через услугу №1017 на My.gov.uz. Решение принимает уполномоченное ведомство.",
    inson: "По социальным вопросам можно обратиться в центр «Инсон». Адреса и часы работы могут быть демонстрационными — проверьте их по официальному источнику перед визитом.",
    status: "Проверьте статус заявления в Baraka. Я не вижу данные личного заявления и не могу подтвердить его статус.",
    neighbor: "Помощь соседей организуется через раздел «Yo'l-yo'lakay» и координатора. Не пишите точный адрес в чате.",
    map: "На карте можно посмотреть учреждения, пандусы и препятствия. Часть отметок может быть демонстрационной или сообщённой жителями — проверьте данные перед поездкой.",
    legal: "Откройте официальную базу Lex.uz для поиска закона или правового основания. Я не даю юридических заключений.",
    source: "Каталог платформы",
    official: "Официальный источник",
    openCard: "Открыть услугу",
    openMap: "Открыть карту",
    openHelp: "Открыть помощь",
    where: "Где получить",
    whoFor: "Для кого",
    checked: "Дата",
    lexTitle: "Lex.uz — официальная правовая база",
    lexDescription: "Текст вопроса будет передан в поиск Lex.uz. Проверьте актуальную редакцию и дату документа в результатах.",
    lexSearch: "Искать на Lex.uz",
    legalNote: "Перед юридически значимым решением проконсультируйтесь со специалистом.",
    dataNote: "При подключённом AI вопрос передаётся для определения темы. Не отправляйте личные данные; часть каталога может быть демонстрационной.",
    coordinatorReply: "Мурожаат координатору передан. (демо-режим)",
    employeeReply: "Ваш вопрос передан сотруднику махалли. (демо-режим)",
  },
};

const FIXED_ANSWERS: Record<FixedYaqinTopic, keyof Copy> = {
  benefit_1017: "benefit",
  inson: "inson",
  status: "status",
  neighbor_help: "neighbor",
  accessible_map: "map",
  legal_search: "legal",
};

function answerFor(topics: YaqinTopic[], copy: Copy) {
  if (!topics.length) return copy.empty;
  return topics
    .map((topic) => topic in FIXED_ANSWERS
      ? copy[FIXED_ANSWERS[topic as FixedYaqinTopic]]
      : copy.catalogIntro)
    .join("\n\n");
}

function isLexSource(sourceUrl: string) {
  try {
    return new URL(sourceUrl).hostname === "lex.uz";
  } catch {
    return false;
  }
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

const BOT_META: Record<ChatId, { glyph: string; from: string; to: string }> = {
  ai: { glyph: "AI", from: "#29abe2", to: "#1b82c4" },
  coordinator: { glyph: "VK", from: "#29abe2", to: "#1b82c4" },
  employee: { glyph: "MX", from: "#29abe2", to: "#1b82c4" },
};

export default function ChatThreadPage() {
  const params = useParams<{ id: string }>();
  const idParam = typeof params.id === "string" ? params.id : "";
  const valid = isChatId(idParam);
  const id: ChatId = valid ? idParam : "ai";

  const { t, lang } = useI18n();
  const { tg } = useTelegram();
  const copy = COPY[lang];
  const { getSession, appendMessage, markRead, hydrated } = useChats();

  const session = getSession(id);
  const msgs: ChatMessage[] = session.messages;
  const sid = session.sessionId;

  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [mode, setMode] = useState<"ai" | "offline" | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  /* Xona ochildi → xabarlar o'qilgan (ro'yxatdagi badge tozalanadi).
     hydrated kutish shart: provider localStorage'dan yuklab bo'lgunga
     qadar markRead seed holatni yozib, boshqa chatlardagi o'qilganlikni buzardi */
  useEffect(() => {
    if (valid && hydrated) markRead(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, valid, hydrated]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.length, typing, hydrated]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || typing) return;
    haptic(tg);
    setInput("");

    /* ——— Koordinator / Xodim: demo suhbat ——— */
    if (id !== "ai") {
      appendMessage(id, { from: "me", text: question });
      setTyping(true);
      window.setTimeout(() => {
        appendMessage(id, {
          from: "bot",
          text: id === "coordinator" ? copy.coordinatorReply : copy.employeeReply,
        });
        setTyping(false);
      }, 500);
      return;
    }

    /* ——— Mahalla AI: sezgirlik filtri ——— */
    if (containsSensitiveYaqinData(question)) {
      appendMessage(id, { from: "me", text: question });
      appendMessage(id, { from: "bot", text: copy.sensitiveWarning });
      return;
    }

    appendMessage(id, { from: "me", text: question });
    setTyping(true);

    let topics = classifyYaqinOffline(question);
    let nextMode: "ai" | "offline" = "offline";
    let specialReply: string | null = null;
    try {
      const result = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // sessionId chat tizimidan — har bir chat alohida sessiya
        body: JSON.stringify({ text: question, lang, sessionId: sid }),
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
      // The local topic matcher remains available when the API is unreachable.
    }

    setMode(nextMode);
    appendMessage(id, {
      from: "bot",
      text: specialReply ?? answerFor(topics, copy),
      topics: specialReply ? undefined : topics,
      lexQuery: specialReply || !topics.includes("legal_search") ? undefined : question,
    });
    setTyping(false);
  };

  if (!valid) {
    return (
      <Shell>
        <BackLink href="/chat" />
        <div className="card px-4 py-6 text-center text-sm text-slate-500">
          {t("chat.empty")}
        </div>
      </Shell>
    );
  }

  const meta = BOT_META[id];
  const sidShort = sid.split("-").pop() ?? sid;

  return (
    <Shell>
      <BackLink href="/chat" />
      <div className="mb-3 flex items-center gap-3">
        {id === "ai" ? (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white" style={{ boxShadow: "0 1px 3px rgba(0,0,0,.12)" }}>
            <Mark size={26} />
          </div>
        ) : (
          <div
            className="grid h-10 w-10 place-items-center rounded-full text-[12px] font-bold text-white"
            style={{ background: `linear-gradient(160deg, ${meta.from}, ${meta.to})` }}
          >
            {meta.glyph}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-extrabold text-ink">
            {id === "ai" ? "Mahalla AI" : id === "coordinator" ? "Volonter koordinatori" : "Mahalla xodimi"}
          </h1>
          <p className="truncate text-xs text-aqua-700">
            {id === "ai"
              ? `● ${mode === null ? t("chat.auto") : mode === "ai" ? copy.connected : copy.offline}`
              : `● ${t("common.demo")}`}
          </p>
        </div>
        {/* Alohida chat — alohida session (hydrated oldin render = SSR bilan bir xil → #418 yo'q) */}
        {hydrated && (
          <span title={`sessionId: ${sid}`} className="chip shrink-0 font-mono text-[10px] text-slate-500">
            #{sidShort}
          </span>
        )}
      </div>

      <div className="card flex min-h-[55vh] flex-col overflow-hidden">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {msgs.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.from === "me" ? "justify-end" : "justify-start"}`}
            >
              <div className="max-w-[85%]">
                <div
                  className={`whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    message.from === "me"
                      ? "rounded-br-md bg-brand-600 text-white"
                      : "rounded-bl-md bg-brand-50 text-ink"
                  }`}
                >
                  {message.text}
                </div>
                {message.topics && message.topics.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {message.topics.map((topic) => {
                      if (topic === "legal_search") {
                        return (
                          <div key={topic} className="rounded-xl border border-brand-100 bg-white p-3">
                            <p className="text-xs font-bold text-ink">{copy.lexTitle}</p>
                            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{copy.lexDescription}</p>
                            <a className="mt-2 inline-flex rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white" href={buildLexSearchUrl(message.lexQuery ?? "", lang)} target="_blank" rel="noopener noreferrer">
                              {copy.lexSearch} ↗
                            </a>
                            <p className="mt-1.5 text-[10px] text-slate-400">{copy.legalNote}</p>
                          </div>
                        );
                      }
                      const serviceId = serviceIdForTopic(topic);
                      const service = serviceId ? SERVICES.find((item) => item.id === serviceId) : undefined;
                      if (!service) return null;
                      const officialUrl = service.id === "child-benefit-1017" && lang === "uz"
                        ? "https://my.gov.uz/"
                        : service.officialUrl;
                      const lexSource = isLexSource(service.sourceUrl);
                      const sourceUrl = officialUrl || (lexSource
                        ? buildLexSearchUrl(bi(service.name, lang), lang)
                        : service.sourceUrl);
                      const sourceLabel = officialUrl
                        ? copy.official
                        : lexSource
                          ? copy.lexSearch
                          : `${copy.source}: ${bi(service.source, lang)}`;
                      return (
                        <div key={topic} className="rounded-xl border border-brand-100 bg-white p-3">
                          <p className="text-xs font-bold text-ink">{bi(service.name, lang)}</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{bi(service.conditions, lang)}</p>
                          <p className="mt-1 text-[10px] text-slate-500">{copy.whoFor}: {bi(service.forWhom, lang)}</p>
                          <p className="text-[10px] text-slate-500">{copy.where}: {bi(service.where, lang)} · {service.checked}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <Link className="rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white" href={serviceHref(service)}>
                              {serviceActionLabel(service, copy)} ↗
                            </Link>
                            <a className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-800" href={sourceUrl} target="_blank" rel="noopener noreferrer">
                              {sourceLabel} ↗
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-md bg-brand-50 px-4 py-3 text-sm text-slate-400" role="status" aria-live="polite">
                {id === "ai" ? copy.typing : "●●●"}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {id === "ai" && (
          <div className="flex gap-2 overflow-x-auto border-t border-brand-50 px-3 py-2 no-scrollbar">
            {copy.quick.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={typing}
                className="chip shrink-0 border border-brand-200 bg-white text-brand-700 disabled:opacity-50"
                onClick={() => void send(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <form
          className="flex gap-2 border-t border-brand-50 p-3"
          onSubmit={(event) => {
            event.preventDefault();
            void send(input);
          }}
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value.slice(0, 400))}
            placeholder={t("chat.placeholder")}
            maxLength={400}
            className="flex-1 rounded-xl border border-brand-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-400"
          />
          <button type="submit" disabled={!input.trim() || typing} className="btn-primary px-4" aria-label={t("chat.send")}>
            <Icon name="paperplane" size={17} />
          </button>
        </form>
      </div>

      {id === "ai" && (
        <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-400">
          {t("chat.hint")} {copy.dataNote}
        </p>
      )}
    </Shell>
  );
}

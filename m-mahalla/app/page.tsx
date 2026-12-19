"use client";

import React, { useState } from "react";
import { Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n, bi } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { ANNOUNCEMENTS, CATEGORIES, SERVICES } from "@/lib/data";
import { Icon } from "@/components/Icon";
import { CAT_COLOR } from "@/lib/theme";
import Link from "next/link";
import { haptic, useTelegram } from "@/lib/telegram";

/* 1-rasm (to'lov ilovasi) uslubidagi bo'lim sarlavhasi — katta, qalin */
function SectionHeader({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-end justify-between px-1">
      <h2 className="text-[22px] font-bold tracking-[-0.03em] text-[#1c1c1e]">
        {children}
      </h2>
      {action}
    </div>
  );
}

function Chevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="shrink-0 text-[#3c3c43]/30">
      <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* 1-rasm kartalari: yumshoq gradient fon, oq ikon plitasi, katta sarlavha */
const SOFT: Record<string, { bg: string; ink: string }> = {
  helpNeed: { bg: "linear-gradient(135deg,#f2f8fd 0%,#e6f1fa 100%)", ink: "#0071bc" },
  helpGive: { bg: "linear-gradient(135deg,#f1faf4 0%,#e5f6ec 100%)", ink: "#1b8a4b" },
  findPath: { bg: "linear-gradient(135deg,#fdf8ee 0%,#faf0dc 100%)", ink: "#97700f" },
};

export default function HomePage() {
  const { t, lang } = useI18n();
  const { plan, mahalla } = useApp();
  const { user, tg } = useTelegram();
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    haptic(tg, "light");
    setTimeout(() => setToast(null), 2600);
  };
  void notify;

  const situations = [
    { id: "s1", href: "/services", icon: "compass", color: "#0071bc", label: t("home.s1") },
    { id: "s2", href: "/map", icon: "pin", color: "#b35c00", label: t("home.s2") },
    { id: "s3", href: "/help", icon: "hand-heart", color: "#1b8a4b", label: t("home.s3") },
  ];

  const quick: { id: keyof typeof SOFT; href: string; icon: string; title: string; sub: string; wide?: boolean }[] = [
    { id: "helpNeed", href: "/help", icon: "hand-raised", title: t("home.helpNeed"), sub: "Yo'l-yo'lakay · 5 bosqich" },
    { id: "helpGive", href: "/help?mode=volunteer", icon: "hand-heart", title: t("home.helpGive"), sub: "Mos so'rovlarni ko'rish" },
    { id: "findPath", href: "/map", icon: "road", title: t("home.findPath"), sub: "18 vs 22 daqiqa", wide: true },
  ];

  return (
    <Shell>
      {/* Salomlashish + avatar — 1-rasm boshi: chapda identitet, o'ngda foydalanuvchi */}
      <div className="mb-5 flex items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[#3c3c43]/55">
            {bi(mahalla.district, lang)} · {bi(mahalla.name, lang)}
          </p>
          <h1 className="mt-0.5 text-[28px] font-bold leading-tight tracking-[-0.03em] text-[#1c1c1e]">
            {t("home.greeting")}
          </h1>
        </div>
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white"
          style={{
            background: "linear-gradient(135deg,#0071bc,#29abe2)",
            boxShadow: "0 2px 8px -2px rgba(0,113,188,.45)",
          }}
          aria-hidden
        >
          {user?.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.photo_url} alt="" className="h-12 w-12 rounded-full" />
          ) : (
            <Mark size={28} />
          )}
        </div>
      </div>

      {/* Tezkor amallar — 1-rasm katta yumshoq kartalari */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        {quick.map((q) => {
          const soft = SOFT[q.id];
          return (
            <Link
              key={q.id}
              href={q.href}
              onClick={() => haptic(tg)}
              className={`rounded-3xl p-4 transition active:opacity-85 ${q.wide ? "col-span-2 flex items-center gap-3.5" : ""}`}
              style={{
                background: soft.bg,
                border: "0.5px solid rgba(60,60,67,.08)",
                boxShadow: "0 1px 2px rgba(0,0,0,.03), 0 10px 24px -20px rgba(0,0,0,.25)",
              }}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white ${q.wide ? "" : "mb-3"}`}
                style={{ color: soft.ink, boxShadow: "0 1px 3px rgba(0,0,0,.08)" }}
                aria-hidden
              >
                <Icon name={q.icon} size={21} />
              </span>
              <span className={q.wide ? "min-w-0 flex-1" : ""}>
                <span className="block text-[16px] font-bold tracking-[-0.02em] text-[#1c1c1e]">
                  {q.title}
                </span>
                <span className="mt-0.5 block text-[13px] text-[#3c3c43]/55">{q.sub}</span>
              </span>
              {q.wide && <Chevron />}
            </Link>
          );
        })}
      </div>

      {/* Ariza + chat tugmalari */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link href="/request" className="btn-primary w-full" onClick={() => haptic(tg)}>
          <Icon name="pencil" size={17} /> {t("home.testRequest")}
        </Link>
        <Link href="/chat" className="btn-ghost w-full" onClick={() => haptic(tg)}>
          <Icon name="chat" size={17} /> {t("home.openChat")}
        </Link>
      </div>

      {/* Birinchi qadam — inset grouped list */}
      <section className="mb-6">
        <SectionHeader>{t("home.firstStep")}</SectionHeader>
        <div className="card overflow-hidden">
          {situations.map((s, i) => (
            <Link
              key={s.id}
              href={s.href}
              className={`flex items-center gap-3 px-4 py-3.5 transition active:bg-black/[.03] ${
                i > 0 ? "border-t border-[#3c3c43]/10" : ""
              }`}
            >
              <span className="flex w-[22px] justify-center" style={{ color: s.color }} aria-hidden>
                <Icon name={s.icon} size={19} />
              </span>
              <span className="flex-1 text-[16px] font-medium tracking-[-0.01em] text-[#1c1c1e]">
                {s.label}
              </span>
              <Chevron />
            </Link>
          ))}
        </div>
      </section>

      {/* Yo'nalishlar — 1-rasm «Ещё из важного» gorizontal kartalari */}
      <section className="mb-6">
        <SectionHeader>{t("home.categories")}</SectionHeader>
        <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
          {CATEGORIES.map((c) => {
            const col = CAT_COLOR[c.id];
            return (
              <Link
                key={c.id}
                href={`/services?cat=${c.id}`}
                className="card flex w-[142px] shrink-0 flex-col justify-between p-3.5 transition active:opacity-75"
                style={{ minHeight: 124 }}
              >
                <span className="text-[14px] font-bold leading-tight tracking-[-0.01em] text-[#1c1c1e]">
                  {t(`cat.${c.id}` as "cat.family")}
                </span>
                <span className="mt-2 flex items-end justify-between">
                  <span className="text-[11px] text-[#3c3c43]/45">
                    {SERVICES.filter((s) => s.cat === c.id).length} ta
                  </span>
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full"
                    style={{ background: col.soft, color: col.ink }}
                    aria-hidden
                  >
                    <Icon name={c.icon} size={21} />
                  </span>
                </span>
              </Link>
            );
          })}
          <Link
            href="/help"
            className="card flex w-[142px] shrink-0 flex-col justify-between p-3.5 transition active:opacity-75"
            style={{ minHeight: 124 }}
          >
            <span className="text-[14px] font-bold leading-tight tracking-[-0.01em] text-[#1c1c1e]">
              {t("help.title")}
            </span>
            <span className="mt-2 flex items-end justify-between">
              <span className="text-[11px] text-[#3c3c43]/45">3 ta so'rov</span>
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full"
                style={{ background: "rgba(52,199,89,.12)", color: "#1b8a4b" }}
                aria-hidden
              >
                <Icon name="hand-heart" size={21} />
              </span>
            </span>
          </Link>
        </div>

        {/* 1-rasm «Посмотреть все» — keng ochiq tugma */}
        <Link
          href="/services"
          className="card mt-3 flex w-full items-center justify-center gap-1.5 py-3.5 text-[15px] font-semibold text-[#1c1c1e] transition active:opacity-75"
          onClick={() => haptic(tg)}
        >
          {t("home.all")} <Chevron />
        </Link>
      </section>

      {/* Rejam */}
      {plan.length > 0 && (
        <section className="mb-6">
          <SectionHeader>{t("profile.plan")} · {plan.length}</SectionHeader>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {plan.map((id) => {
              const s = SERVICES.find((x) => x.id === id);
              if (!s) return null;
              return (
                <Link
                  key={id}
                  href={`/services/${s.id}`}
                  className="chip shrink-0 bg-white text-[#0071bc]"
                  style={{ border: "0.5px solid rgba(60,60,67,.12)" }}
                >
                  {bi(s.name, lang).slice(0, 30)}…
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* E'lonlar — 1-rasm «Скидки» gorizontal kartalari */}
      <section className="mb-6">
        <SectionHeader>{t("home.announcements")}</SectionHeader>
        <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
          {ANNOUNCEMENTS.map((a, i) => (
            <article
              key={a.id}
              className="card w-[248px] shrink-0 overflow-hidden transition active:opacity-85"
            >
              <div
                className="flex h-16 items-start justify-between p-3"
                style={{
                  background:
                    i % 2 === 0
                      ? "linear-gradient(135deg,#eef4fb 0%,#e3eef8 100%)"
                      : "linear-gradient(135deg,#f1faf4 0%,#e5f6ec 100%)",
                }}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white" style={{ color: "#0071bc" }} aria-hidden>
                  <Icon name="mosque" size={17} />
                </span>
                <time className="rounded-full bg-white/85 px-2 py-0.5 text-[11px] font-semibold text-[#3c3c43]/60">
                  {a.date}
                </time>
              </div>
              <div className="p-3.5">
                <h3 className="text-[15px] font-bold leading-snug tracking-[-0.01em] text-[#1c1c1e]">
                  {bi(a.title, lang)}
                </h3>
                <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#3c3c43]/55">
                  {bi(a.text, lang)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="text-center text-[11px] leading-relaxed text-[#3c3c43]/40">
        {t("common.demo")} · {t("req.disclaimer")} · Open Data Challenge 2026
      </p>

      {toast && (
        <div className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1c1c1e]/90 px-4 py-2 text-sm font-medium text-white shadow-lg backdrop-blur">
          {toast}
        </div>
      )}
    </Shell>
  );
}

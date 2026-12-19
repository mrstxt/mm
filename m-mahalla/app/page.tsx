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
  helpNeed: { bg: "linear-gradient(135deg,#f2f8fd 0%,#e6f1fa 100%)", ink: "#0f4c45" },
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

  /* MASTER TASK 3.1: bosh sahifa = 2 asosiy karta + 1 qidiruv kirishi + kategoriya chiplari */
  const quick: { id: keyof typeof SOFT; href: string; icon: string; title: string; sub: string }[] = [
    { id: "helpNeed", href: "/help", icon: "hand-raised", title: t("home.helpNeed"), sub: t("home.needSub") },
    { id: "helpGive", href: "/help?mode=volunteer", icon: "hand-heart", title: t("home.helpGive"), sub: t("home.giveSub") },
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
            background: "linear-gradient(135deg,#0f4c45,#29abe2)",
            boxShadow: "0 2px 8px -2px rgba(15,76,69,.45)",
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

      {/* MASTER TASK 3.1 — 2 ta asosiy karta */}
      <div className="mb-3 grid grid-cols-2 gap-3">
        {quick.map((q) => {
          const soft = SOFT[q.id];
          return (
            <Link
              key={q.id}
              href={q.href}
              onClick={() => haptic(tg)}
              className="flex min-h-[132px] flex-col rounded-2xl p-4 transition active:opacity-85"
              style={{
                background: soft.bg,
                border: "0.5px solid rgba(60,60,67,.08)",
                boxShadow: "0 1px 2px rgba(0,0,0,.03), 0 10px 24px -20px rgba(0,0,0,.25)",
              }}
            >
              <span
                className="mb-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white"
                style={{ color: soft.ink, boxShadow: "0 1px 3px rgba(0,0,0,.08)" }}
                aria-hidden
              >
                <Icon name={q.icon} size={22} />
              </span>
              <span className="block text-[16px] font-bold leading-tight tracking-[-0.02em] text-[#1c1c1e]">
                {q.title}
              </span>
              <span className="mt-1 block text-[13px] leading-snug text-[#636366]">{q.sub}</span>
            </Link>
          );
        })}
      </div>

      {/* 1 ta qidiruv kirishi (spec) */}
      <Link
        href="/services"
        onClick={() => haptic(tg)}
        className="card mb-5 flex min-h-[48px] items-center gap-3 px-4 py-3 transition active:opacity-75"
      >
        <Icon name="search" size={19} aria-hidden />
        <span className="flex-1 text-[15px] text-[#636366]">{t("home.searchEntry")}</span>
        <span className="flex items-center gap-1 text-[13px] font-semibold text-brand-600">
          <Icon name="map" size={15} aria-hidden /> {t("nav.map")}
        </span>
      </Link>

      {/* Gorizontal kategoriya chiplari (spec 3.1) */}
      <section className="mb-6">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={`/services?cat=${c.id}`}
              className="chip shrink-0 border border-[#3c3c43]/10 bg-white text-[#1c1c1e] transition active:opacity-75"
              style={{ boxShadow: "0 1px 2px rgba(0,0,0,.04)" }}
            >
              <span style={{ color: CAT_COLOR[c.id].ink }} aria-hidden>
                <Icon name={c.icon} size={16} />
              </span>
              {t(`cat.${c.id}` as "cat.family")}
            </Link>
          ))}
          <Link
            href="/help"
            className="chip shrink-0 border border-[#3c3c43]/10 bg-white text-brand-600 transition active:opacity-75"
            style={{ boxShadow: "0 1px 2px rgba(0,0,0,.04)" }}
          >
            <span style={{ color: "#16a34a" }} aria-hidden>
              <Icon name="hand-heart" size={16} />
            </span>
            {t("help.title")}
          </Link>
        </div>

        <Link
          href="/services"
          className="card mt-2 flex w-full items-center justify-center gap-1.5 py-3.5 text-[15px] font-semibold text-[#1c1c1e] transition active:opacity-75"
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
                  className="chip shrink-0 bg-white text-[#0f4c45]"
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
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white" style={{ color: "#0f4c45" }} aria-hidden>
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

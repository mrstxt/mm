"use client";

import React, { useState } from "react";
import { Shell } from "@/components/Shell";
import { Logo, Mark } from "@/components/Logo";
import { useI18n, bi } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { ANNOUNCEMENTS, CATEGORIES, SERVICES } from "@/lib/data";
import { Icon } from "@/components/Icon";
import { CAT_COLOR } from "@/lib/theme";
import Link from "next/link";
import { haptic, useTelegram } from "@/lib/telegram";

function SectionHeader({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-2.5 flex items-end justify-between px-1">
      <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#1c1c1e]">{children}</h2>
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

export default function HomePage() {
  const { t, lang } = useI18n();
  const { plan, mahalla } = useApp();
  const { tg } = useTelegram();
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

  return (
    <Shell>
      {/* Salomlashish + logotip */}
      <div className="mb-5 flex items-center justify-between px-1">
        <div>
          <p className="text-[13px] font-medium text-[#3c3c43]/55">
            {bi(mahalla.district, lang)} · {bi(mahalla.name, lang)}
          </p>
          <h1 className="mt-0.5 text-[28px] font-bold leading-tight tracking-[-0.03em] text-[#1c1c1e]">
            {t("home.greeting")}
          </h1>
        </div>
        <div className="hidden shrink-0 opacity-90 sm:block">
          <Logo height={44} />
        </div>
        <div className="shrink-0 sm:hidden">
          <Mark size={40} />
        </div>
      </div>

      {/* Tezkor amallar — Apple katta kartalar */}
      <div className="mb-7 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Link
          href="/help"
          onClick={() => haptic(tg)}
          className="card flex items-center gap-3.5 p-4 active:opacity-80"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]" style={{ background: "rgba(0,113,188,.1)", color: "#0071bc" }} aria-hidden>
            <Icon name="hand-raised" size={23} />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold tracking-[-0.01em] text-[#1c1c1e]">
              {t("home.helpNeed")}
            </span>
            <span className="block text-[13px] text-[#3c3c43]/55">Yo'l-yo'lakay · 5 bosqich</span>
          </span>
          <Chevron />
        </Link>
        <Link
          href="/help?mode=volunteer"
          onClick={() => haptic(tg)}
          className="card flex items-center gap-3.5 p-4 active:opacity-80"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]" style={{ background: "rgba(52,199,89,.12)", color: "#1b8a4b" }} aria-hidden>
            <Icon name="hand-heart" size={23} />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold tracking-[-0.01em] text-[#1c1c1e]">
              {t("home.helpGive")}
            </span>
            <span className="block text-[13px] text-[#3c3c43]/55">Mos so'rovlarni ko'rish</span>
          </span>
          <Chevron />
        </Link>
        <Link
          href="/map"
          onClick={() => haptic(tg)}
          className="card flex items-center gap-3.5 p-4 active:opacity-80"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]" style={{ background: "rgba(217,169,63,.14)", color: "#97700f" }} aria-hidden>
            <Icon name="road" size={23} />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold tracking-[-0.01em] text-[#1c1c1e]">
              {t("home.findPath")}
            </span>
            <span className="block text-[13px] text-[#3c3c43]/55">18 vs 22 daqiqa</span>
          </span>
          <Chevron />
        </Link>
      </div>

      {/* Ariza + chat tugmalari — sahifa boshida */}
      <div className="mb-7 grid grid-cols-2 gap-3">
        <Link href="/request" className="btn-primary w-full" onClick={() => haptic(tg)}>
          <Icon name="pencil" size={17} /> {t("home.testRequest")}
        </Link>
        <Link href="/chat" className="btn-ghost w-full" onClick={() => haptic(tg)}>
          <Icon name="chat" size={17} /> {t("home.openChat")}
        </Link>
      </div>

      {/* Birinchi qadam — inset grouped list */}
      <section className="mb-7">
        <SectionHeader>{t("home.firstStep")}</SectionHeader>
        <div className="overflow-hidden rounded-xl bg-white" style={{ boxShadow: "0 1px 2px rgba(0,0,0,.04), 0 6px 24px -16px rgba(0,0,0,.18)", border: "0.5px solid rgba(60,60,67,.12)" }}>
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

      {/* Yo'nalishlar — Apple grid kartalar */}
      <section className="mb-7">
        <SectionHeader>{t("home.categories")}</SectionHeader>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {CATEGORIES.map((c) => {
            const col = CAT_COLOR[c.id];
            return (
            <Link
              key={c.id}
              href={`/services?cat=${c.id}`}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-white px-1.5 py-3.5 transition active:opacity-75"
              style={{ boxShadow: "0 1px 2px rgba(0,0,0,.04), 0 6px 24px -16px rgba(0,0,0,.18)", border: "0.5px solid rgba(60,60,67,.12)" }}
            >
              <span
                className="flex h-12 w-12 items-center justify-center rounded-[14px]"
                style={{ background: col.soft, color: col.ink }}
                aria-hidden
              >
                <Icon name={c.icon} size={25} />
              </span>
              <span className="text-center text-[12px] font-medium leading-tight tracking-[-0.01em] text-[#1c1c1e]">
                {t(`cat.${c.id}` as "cat.family")}
              </span>
              <span className="text-[11px] text-[#3c3c43]/45">
                {SERVICES.filter((s) => s.cat === c.id).length} ta
              </span>
            </Link>
            );
          })}
          <Link
            href="/help"
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-white px-1.5 py-3.5 transition active:opacity-75"
            style={{ boxShadow: "0 1px 2px rgba(0,0,0,.04), 0 6px 24px -16px rgba(0,0,0,.18)", border: "0.5px solid rgba(60,60,67,.12)" }}
          >
            <span
              className="flex h-12 w-12 items-center justify-center rounded-[14px]"
              style={{ background: "rgba(52,199,89,.12)", color: "#1b8a4b" }}
              aria-hidden
            >
              <Icon name="hand-heart" size={25} />
            </span>
            <span className="text-center text-[12px] font-medium leading-tight tracking-[-0.01em] text-[#1c1c1e]">
              {t("help.title")}
            </span>
            <span className="text-[11px] text-[#3c3c43]/45">3 ta so'rov</span>
          </Link>
        </div>
      </section>

      {/* Rejam */}
      {plan.length > 0 && (
        <section className="mb-7">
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

      {/* E'lonlar — inset list */}
      <section className="mb-7">
        <SectionHeader>{t("home.announcements")}</SectionHeader>
        <div className="overflow-hidden rounded-xl bg-white" style={{ boxShadow: "0 1px 2px rgba(0,0,0,.04), 0 6px 24px -16px rgba(0,0,0,.18)", border: "0.5px solid rgba(60,60,67,.12)" }}>
          {ANNOUNCEMENTS.map((a, i) => (
            <article key={a.id} className={`px-4 py-3.5 ${i > 0 ? "border-t border-[#3c3c43]/10" : ""}`}>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[#1c1c1e]">
                  {bi(a.title, lang)}
                </h3>
                <time className="shrink-0 text-[12px] text-[#3c3c43]/45">{a.date}</time>
              </div>
              <p className="mt-1 text-[14px] leading-snug text-[#3c3c43]/75">{bi(a.text, lang)}</p>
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

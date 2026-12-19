"use client";

import React, { useState } from "react";
import { Shell } from "@/components/Shell";
import { useI18n, bi } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import {
  ANNOUNCEMENTS,
  CATEGORIES,
  HELP_KINDS,
  SERVICES,
} from "@/lib/data";
import Link from "next/link";
import { haptic, useTelegram } from "@/lib/telegram";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="section-title">{children}</h2>
      <span className="h-px flex-1 bg-brand-100 ml-3" />
    </div>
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

  const situations = [
    { id: "s1", href: "/services", icon: "🧭", label: t("home.s1") },
    { id: "s2", href: "/map", icon: "📍", label: t("home.s2") },
    { id: "s3", href: "/help", icon: "🤝", label: t("home.s3") },
  ];

  return (
    <Shell>
      <div className="mb-4">
        <p className="text-sm text-slate-500">{bi(mahalla.district, lang)} · {bi(mahalla.name, lang)}</p>
        <h1 className="text-xl font-extrabold text-ink">{t("home.greeting")}</h1>
      </div>

      {/* Tezkor amallar */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          href="/help"
          onClick={() => haptic(tg)}
          className="card flex items-center gap-3 border-brand-200 bg-gradient-to-br from-white to-brand-50 p-4 active:scale-[.98]"
        >
          <span className="text-2xl" aria-hidden>🙋</span>
          <span>
            <span className="block text-sm font-extrabold text-brand-800">{t("home.helpNeed")}</span>
            <span className="block text-xs text-slate-500">Yo'l-yo'lakay · 5 bosqich</span>
          </span>
        </Link>
        <Link
          href="/help?mode=volunteer"
          onClick={() => haptic(tg)}
          className="card flex items-center gap-3 border-aqua-200 bg-gradient-to-br from-white to-aqua-50 p-4 active:scale-[.98]"
        >
          <span className="text-2xl" aria-hidden>🤲</span>
          <span>
            <span className="block text-sm font-extrabold text-aqua-800">{t("home.helpGive")}</span>
            <span className="block text-xs text-slate-500">Mos so'rovlarni ko'rish</span>
          </span>
        </Link>
        <Link
          href="/map"
          onClick={() => haptic(tg)}
          className="card flex items-center gap-3 border-gold-400/60 bg-gradient-to-br from-white to-amber-50 p-4 active:scale-[.98]"
        >
          <span className="text-2xl" aria-hidden>🛣️</span>
          <span>
            <span className="block text-sm font-extrabold text-gold-600">{t("home.findPath")}</span>
            <span className="block text-xs text-slate-500">18 vs 22 daqiqa</span>
          </span>
        </Link>
      </div>

      {/* Birinchi qadam */}
      <div className="mb-6">
        <SectionTitle>{t("home.firstStep")}</SectionTitle>
        <div className="grid gap-2">
          {situations.map((s) => (
            <Link
              key={s.id}
              href={s.href}
              className="card flex items-center gap-3 px-4 py-3.5 text-sm font-semibold text-ink active:scale-[.99]"
            >
              <span className="text-xl" aria-hidden>{s.icon}</span>
              {s.label}
              <span className="ml-auto text-brand-400">›</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Yo'nalishlar */}
      <div className="mb-6">
        <SectionTitle>{t("home.categories")}</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={`/services?cat=${c.id}`}
              className="card flex flex-col items-start gap-1.5 p-3.5 active:scale-[.97]"
            >
              <span className="text-2xl" aria-hidden>{c.icon}</span>
              <span className="text-sm font-bold leading-tight text-ink">
                {t(`cat.${c.id}` as "cat.family")}
              </span>
              <span className="text-[11px] text-slate-400">
                {SERVICES.filter((s) => s.cat === c.id).length} ta xizmat
              </span>
            </Link>
          ))}
          <Link
            href="/help"
            className="card flex flex-col items-start gap-1.5 border-dashed p-3.5 active:scale-[.97]"
          >
            <span className="text-2xl" aria-hidden>{HELP_KINDS[0].icon}</span>
            <span className="text-sm font-bold leading-tight text-ink">
              {t("help.title")}
            </span>
            <span className="text-[11px] text-slate-400">
              {NEIGHBOR_COUNT} ta ochiq so'rov
            </span>
          </Link>
        </div>
      </div>

      {/* Ariza + chat */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link href="/request" className="btn-primary w-full" onClick={() => haptic(tg)}>
          📝 {t("home.testRequest")}
        </Link>
        <Link href="/chat" className="btn-ghost w-full" onClick={() => haptic(tg)}>
          💬 {t("home.openChat")}
        </Link>
      </div>

      {/* Rejam */}
      {plan.length > 0 && (
        <div className="mb-6">
          <SectionTitle>{t("profile.plan")} · {plan.length}</SectionTitle>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {plan.map((id) => {
              const s = SERVICES.find((x) => x.id === id);
              if (!s) return null;
              return (
                <Link
                  key={id}
                  href={`/services/${s.id}`}
                  className="chip shrink-0 border border-brand-200 bg-white text-brand-700"
                >
                  {bi(s.name, lang).slice(0, 32)}…
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* E'lonlar */}
      <div className="mb-6">
        <SectionTitle>{t("home.announcements")}</SectionTitle>
        <ul className="space-y-2">
          {ANNOUNCEMENTS.map((a) => (
            <li key={a.id} className="card p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-ink">{bi(a.title, lang)}</h3>
                <time className="shrink-0 text-[11px] text-slate-400">{a.date}</time>
              </div>
              <p className="mt-1 text-sm leading-snug text-slate-600">{bi(a.text, lang)}</p>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-center text-[11px] leading-relaxed text-slate-400">
        {t("common.demo")} · {t("req.disclaimer")}
      </p>

      {toast && (
        <div className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}
    </Shell>
  );
}

const NEIGHBOR_COUNT = 3;

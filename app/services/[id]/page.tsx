"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n, bi, type DictKey } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { SERVICES } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      <dt className="text-[13px] font-medium text-[#3c3c43]/55">{label}</dt>
      <dd className="mt-0.5 text-[15px] leading-relaxed tracking-[-0.01em] text-[#1c1c1e]">
        {children}
      </dd>
    </div>
  );
}

export default function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { plan, togglePlan } = useApp();
  const { tg } = useTelegram();
  const [copied, setCopied] = useState(false);

  const s = SERVICES.find((x) => x.id === id);

  if (!s) {
    return (
      <Shell>
        <div className="card p-6 text-center">
          <p className="mb-3 text-[15px] text-[#3c3c43]/55">Xizmat topilmadi</p>
          <Link href="/services" className="btn-primary">
            {t("common.back")}
          </Link>
        </div>
      </Shell>
    );
  }

  const inPlan = plan.includes(s.id);

  return (
    <Shell>
      <Link
        href="/services"
        className="mb-3 inline-flex items-center gap-1 text-[15px] font-medium text-[#0071bc] active:opacity-60"
      >
        <svg width="12" height="16" viewBox="0 0 12 16" fill="none" aria-hidden>
          <path d="M10 2 4 8l6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t("common.back")}
      </Link>

      {/* Sarlavha */}
      <div className="card mb-4 overflow-hidden">
        <div className="flex items-start gap-3 px-4 py-4" style={{ background: "linear-gradient(135deg,#0071bc 0%,#29abe2 100%)" }}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-white/15 backdrop-blur">
            <Mark size={26} />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
              {CATEGORIES_LABEL(t, s.cat)}
            </p>
            <h1 className="mt-0.5 text-[18px] font-bold leading-snug tracking-[-0.02em] text-white">
              {bi(s.name, lang)}
            </h1>
          </div>
        </div>
        <dl className="divide-y divide-[#3c3c43]/10">
          <Field label={t("svc.forWhom")}>{bi(s.forWhom, lang)}</Field>
          <Field label={t("svc.conditions")}>{bi(s.conditions, lang)}</Field>
          <Field label={t("svc.where")}>
            {bi(s.where, lang)}
            {s.appointment && (
              <span className="mt-1 block text-[13px] text-[#0d73a8]">
                📅 {bi(s.appointment, lang)}
              </span>
            )}
          </Field>
          <Field label={t("svc.hours")}>{bi(s.hours, lang)}</Field>
          <Field label={t("svc.docs")}>{bi(s.docs, lang)}</Field>
          <Field label={t("svc.cost")}>{bi(s.cost, lang)}</Field>
          <Field label={t("svc.source")}>
            <a
              href={s.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0071bc] underline underline-offset-2"
            >
              {bi(s.source, lang)} ↗
            </a>
            <span className="mt-1 block text-[13px] text-[#3c3c43]/45">
              {t("svc.checked")}: {s.checked}
            </span>
          </Field>
        </dl>
      </div>

      <div className="grid gap-2.5">
        <button
          className={inPlan ? "btn-aqua" : "btn-primary"}
          onClick={() => {
            togglePlan(s.id);
            haptic(tg);
          }}
        >
          {inPlan ? `✓ ${t("svc.saved")}` : `＋ ${t("svc.savePlan")}`}
        </button>
        {s.officialUrl && (
          <a href={s.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            🔗 {t("svc.goOfficial")}
          </a>
        )}
        <Link href="/request" className="btn-ghost">
          📝 {t("svc.appointment")}
        </Link>
        <button
          className="px-4 py-2 text-center text-[13px] font-medium text-[#3c3c43]/45 underline-offset-2 hover:underline"
          onClick={() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? "✓ Rahmat!" : `⚠️ ${t("svc.report")}`}
        </button>
      </div>

      <p className="mt-4 rounded-xl bg-[#fff8e8] px-4 py-3 text-[12px] leading-relaxed text-[#8a6116]" style={{ border: "0.5px solid rgba(217,169,63,.3)" }}>
        {t("req.disclaimer")}
      </p>
    </Shell>
  );
}

function CATEGORIES_LABEL(
  t: (k: DictKey) => string,
  cat: "family" | "health" | "elderly" | "disability" | "housing" | "employment" | "mahalla",
) {
  const map = {
    family: "cat.family",
    health: "cat.health",
    elderly: "cat.elderly",
    disability: "cat.disability",
    housing: "cat.housing",
    employment: "cat.employment",
    mahalla: "cat.mahalla",
  } as const;
  return t(map[cat]);
}

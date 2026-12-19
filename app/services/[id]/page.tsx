"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Shell } from "@/components/Shell";
import { useI18n, bi, type DictKey } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { SERVICES } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-brand-50 px-4 py-3 last:border-0">
      <dt className="text-[11px] font-bold uppercase tracking-wide text-brand-500">
        {label}
      </dt>
      <dd className="mt-1 text-sm leading-relaxed text-ink">{children}</dd>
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
          <p className="mb-3 text-sm text-slate-500">Xizma topilmadi</p>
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
        className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600"
      >
        ‹ {t("common.back")}
      </Link>

      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-brand-700 to-aqua-700 px-4 py-4 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-100">
            {CATEGORIES_LABEL(t, s.cat)}
          </p>
          <h1 className="mt-1 text-lg font-extrabold leading-snug">
            {bi(s.name, lang)}
          </h1>
        </div>
        <dl>
          <Field label={t("svc.forWhom")}>{bi(s.forWhom, lang)}</Field>
          <Field label={t("svc.conditions")}>{bi(s.conditions, lang)}</Field>
          <Field label={t("svc.where")}>
            {bi(s.where, lang)}
            {s.appointment && (
              <span className="mt-1 block text-xs text-aqua-700">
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
              className="font-semibold text-brand-600 underline underline-offset-2"
            >
              {bi(s.source, lang)} ↗
            </a>
            <span className="mt-1 block text-xs text-slate-400">
              {t("svc.checked")}: {s.checked}
            </span>
          </Field>
        </dl>
      </div>

      <div className="mt-4 grid gap-2">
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
          className="text-center text-xs font-semibold text-slate-400 underline-offset-2 hover:underline"
          onClick={() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? "✓ Rahmat!" : `⚠️ ${t("svc.report")}`}
        </button>
      </div>

      <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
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

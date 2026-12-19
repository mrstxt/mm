"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Shell } from "@/components/Shell";
import { useI18n, bi } from "@/lib/i18n";
import { HELP_KINDS, NEIGHBOR_REQUESTS, TRANSPORTS } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";

/* 5 bosqichli «Yo'l-yo'lakay» yordam oqimi */

const STEPS = ["help.step1", "help.step2", "help.step3", "help.step4", "help.step5"] as const;

function StepBar({ step }: { step: number }) {
  const { t } = useI18n();
  return (
    <ol className="mb-5 flex items-center gap-1">
      {STEPS.map((k, i) => (
        <li key={k} className="flex flex-1 flex-col items-center gap-1">
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
              i < step
                ? "bg-aqua-600 text-white"
                : i === step
                  ? "bg-brand-600 text-white ring-4 ring-brand-100"
                  : "bg-brand-50 text-brand-300"
            }`}
          >
            {i < step ? "✓" : i + 1}
          </span>
          <span className="hidden text-[9px] font-semibold text-slate-400 sm:block">
            {t(k)}
          </span>
        </li>
      ))}
    </ol>
  );
}

function HelpPageInner() {
  const { t, lang } = useI18n();
  const params = useSearchParams();
  const volunteer = params.get("mode") === "volunteer";
  const { tg } = useTelegram();

  const [step, setStep] = useState(volunteer ? 2 : 0);
  const [kind, setKind] = useState(HELP_KINDS[0].id);
  const [zone, setZone] = useState("Yashnobod");
  const [time, setTime] = useState("18:00–20:00");
  const [transport, setTransport] = useState(TRANSPORTS[0].id);
  const [confirmed, setConfirmed] = useState(false);
  const [done, setDone] = useState(false);

  const request = NEIGHBOR_REQUESTS[0];
  const kindLabel = useMemo(
    () => HELP_KINDS.find((k) => k.id === kind)?.label,
    [kind],
  );

  const next = () => {
    haptic(tg);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <Shell>
      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-ink">{t("help.title")}</h1>
        <span className="chip bg-brand-50 text-brand-700">
          {volunteer ? t("help.modeGive") : t("help.modeNeed")}
        </span>
      </div>
      <p className="mb-4 text-sm text-slate-500">{t("help.subtitle")}</p>

      <StepBar step={step} />

      <div className="card p-4">
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-brand-500">
                {t("help.type")}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {HELP_KINDS.map((k) => (
                  <button
                    key={k.id}
                    className={`rounded-xl border px-3 py-3 text-left text-sm font-semibold ${
                      kind === k.id
                        ? "border-brand-500 bg-brand-50 text-brand-800"
                        : "border-brand-100 bg-white text-slate-600"
                    }`}
                    onClick={() => setKind(k.id)}
                  >
                    <span className="mr-1.5" aria-hidden>{k.icon}</span>
                    {bi(k.label, lang)}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase text-brand-500">
                  {t("help.zone")}
                </span>
                <input
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  className="w-full rounded-xl border border-brand-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-400"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase text-brand-500">
                  {t("help.time")}
                </span>
                <input
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-brand-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-400"
                />
              </label>
            </div>
            <p className="rounded-xl bg-brand-50 px-3 py-2 text-xs text-brand-700">
              🔒 {t("help.details")} — {t("help.privacy")}
            </p>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="mb-3 text-sm font-extrabold text-ink">{t("help.rules")}</h2>
            <ul className="space-y-2 text-sm text-slate-700">
              {(["help.rule1", "help.rule2", "help.rule3"] as const).map((k) => (
                <li key={k} className="flex items-start gap-2">
                  <span className="mt-0.5 text-aqua-600" aria-hidden>✓</span>
                  {t(k)}
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-800">
              ⚠️ {t("help.emergency")}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-brand-500">
                {t("help.transport")}
              </label>
              <div className="flex flex-wrap gap-2">
                {TRANSPORTS.map((tr) => (
                  <button
                    key={tr.id}
                    className={`chip border ${
                      transport === tr.id
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-brand-200 bg-white text-slate-600"
                    }`}
                    onClick={() => setTransport(tr.id)}
                  >
                    {bi(tr.label, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-aqua-200 bg-aqua-50 p-3.5">
              <p className="mb-2 text-xs font-bold uppercase text-aqua-700">
                {t("help.found")}
              </p>
              <p className="text-sm font-bold text-ink">{bi(request.kind, lang)}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {bi(request.zone, lang)} · {bi(request.time, lang)}
              </p>

              <div className="mt-3 rounded-xl bg-white p-3">
                <p className="mb-1.5 text-xs font-bold text-slate-500">
                  ⏱ {t("help.detourTitle")}
                </p>
                <div className="flex items-end gap-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-400">{t("help.baseRoute")}</p>
                    <p className="text-lg font-extrabold text-ink">{request.baseMin}′</p>
                  </div>
                  <span className="pb-2 text-slate-300">→</span>
                  <div>
                    <p className="text-xs text-slate-400">{t("help.withPoint")}</p>
                    <p className="text-lg font-extrabold text-aqua-700">{request.viaMin}′</p>
                  </div>
                  <span className="ml-auto rounded-full bg-gold-400/25 px-2.5 py-1 text-xs font-extrabold text-gold-600">
                    {t("help.extra")}
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-snug text-slate-400">
                  {t("help.waitNote")}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <h2 className="text-sm font-extrabold text-ink">{t("help.bothConfirm")}</h2>
            <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3.5 text-sm">
              <p className="font-bold text-ink">
                {HELP_KINDS.find((k) => k.id === kind)?.icon} {kindLabel && bi(kindLabel, lang)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {zone} · {time} · {bi(TRANSPORTS.find((x) => x.id === transport)!.label, lang)}
              </p>
            </div>
            <p className="flex items-start gap-2 text-xs text-slate-500">
              <span aria-hidden>🔒</span>
              <span>
                {t("help.transfer")} — {t("help.minDetails")}
              </span>
            </p>
            <button
              className={confirmed ? "btn-aqua w-full" : "btn-primary w-full"}
              onClick={() => {
                setConfirmed(true);
                haptic(tg, "medium");
              }}
              disabled={confirmed}
            >
              {confirmed ? "✓ " + t("help.bothConfirm") : t("help.confirm")}
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-aqua-100 text-3xl">
              🤝
            </div>
            <div>
              <h2 className="text-base font-extrabold text-ink">
                {done ? t("help.receiveConfirm") : t("help.step5")}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {bi(request.kind, lang)} · {bi(request.zone, lang)}
              </p>
            </div>
            <div className="grid gap-2">
              <button
                className="btn-aqua"
                onClick={() => {
                  setDone(true);
                  haptic(tg, "medium");
                }}
                disabled={done}
              >
                ✓ {t("help.receiveConfirm")}
              </button>
              <button className="btn-ghost" onClick={() => setDone(false)}>
                ⚠️ {t("help.problem")}
              </button>
              <p className="text-[11px] leading-relaxed text-slate-400">
                {t("help.cancelReturn")}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigatsiya */}
      <div className="mt-4 flex gap-2">
        <button className="btn-ghost flex-1" onClick={back} disabled={step === 0}>
          ‹ {t("common.back")}
        </button>
        {step < STEPS.length - 1 ? (
          <button className="btn-primary flex-[2]" onClick={next}>
            {t("common.next")} ›
          </button>
        ) : (
          <Link href="/" className="btn-primary flex-[2]">
            {t("err.home")}
          </Link>
        )}
      </div>

      <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
        {t("help.emergency")}
      </p>
    </Shell>
  );
}

export default function HelpPage() {
  return (
    <Suspense fallback={null}>
      <HelpPageInner />
    </Suspense>
  );
}

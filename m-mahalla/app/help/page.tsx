"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BackLink, Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n, bi } from "@/lib/i18n";
import { HELP_KINDS, TRANSPORTS, type NeighborRequest } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";
import { Icon } from "@/components/Icon";
import { useData } from "@/lib/open-data";
import { HELP_KIND_COLOR } from "@/lib/theme";

/* MASTER TASK 3.3: soddalashtirilgan 3 bosqich — Muammo → Joy → Yo'l */

const STEPS = ["help.stKind", "help.stPlace", "help.stRoute"] as const;

function StepBar({ step }: { step: number }) {
  const { t } = useI18n();
  return (
    <ol className="mb-5 flex items-center gap-1">
      {STEPS.map((k, i) => (
        <li key={k} className="flex flex-1 flex-col items-center gap-1">
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
              i < step
                ? "bg-[#16a34a] text-white"
                : i === step
                  ? "bg-[#0f4c45] text-white ring-4 ring-[#0f4c45]/15"
                  : "bg-[rgba(118,118,128,.12)] text-[#3c3c43]/35"
            }`}
          >
            {i < step ? <Icon name="check" size={14} strokeWidth={2.6} /> : i + 1}
          </span>
          <span className="text-[11px] font-semibold text-[#536a60]">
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

  const [step, setStep] = useState(volunteer ? 1 : 0);
  const [kind, setKind] = useState(HELP_KINDS[0].id);
  const [zone, setZone] = useState("");
  const [time, setTime] = useState("18:00–20:00");
  const [transport, setTransport] = useState(TRANSPORTS[0].id);
  const [confirmed, setConfirmed] = useState(false);
  const [done, setDone] = useState(false);

  const { data: requests, error, loading } = useData<NeighborRequest[]>("/data/requests.json", []);
  const request = requests.find(r => r.help_kind === kind) ?? requests[0];
  const kindLabel = useMemo(
    () => HELP_KINDS.find((k) => k.id === kind)?.label,
    [kind],
  );

  const next = () => {
    haptic(tg);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  if (loading || error || !request) return <Shell><BackLink /><p role={error ? "alert" : "status"}>{error || !loading ? (lang === "ru" ? "Не удалось загрузить демо-данные." : "Demo ma’lumot yuklanmadi.") : (lang === "ru" ? "Загрузка…" : "Yuklanmoqda…")}</p></Shell>;

  return (
    <Shell>
      {step === 0 && <BackLink />}
      <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{lang === "ru" ? "Демо: заявка никуда не отправляется, координатор не подключён." : "Demo: ariza yuborilmaydi, koordinator ulanmagan."}</p>

      <div className="mb-1 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <Mark size={30} />
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.03em] text-[#1c1c1e]">
            {t("help.title")}
          </h1>
        </div>
        <span
          className="badge shrink-0 text-[#0f4c45]"
          style={{ background: "rgba(15,76,69,.1)" }}
        >
          {volunteer ? t("help.modeGive") : t("help.modeNeed")}
        </span>
      </div>
      <p className="mb-3 px-1 text-[14px] text-[#3c3c43]/55">{t("help.subtitle")}</p>

      <StepBar step={step} />

      <div className="card p-4">
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-[#636366]">
                {t("help.type")}
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {HELP_KINDS.map((k) => {
                  const col = HELP_KIND_COLOR[k.id] ?? { ink: "#0f4c45", soft: "rgba(15,76,69,.1)" };
                  const on = kind === k.id;
                  return (
                  <button
                    key={k.id}
                    className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm font-semibold ${on ? "" : "bg-white"}`}
                    style={
                      on
                        ? { borderColor: col.ink, background: col.soft, color: col.ink }
                        : { borderColor: "rgba(60,60,67,.12)", color: col.ink }
                    }
                    onClick={() => setKind(k.id)}
                  >
                    <Icon name={k.icon} size={18} />
                    <span style={{ color: on ? col.ink : "#1c1c1e" }}>{bi(k.label, lang)}</span>
                  </button>
                  );
                })}
              </div>
            </div>
            <ul className="space-y-2 text-sm text-[#636366]">
              {(["help.rule1", "help.rule2", "help.rule3"] as const).map((k) => (
                <li key={k} className="flex items-start gap-2">
                  <span className="mt-0.5" style={{ color: "#16a34a" }} aria-hidden><Icon name="check" size={14} strokeWidth={2.4} /></span>
                  {t(k)}
                </li>
              ))}
            </ul>
            <p className="flex items-start gap-1.5 rounded-xl px-3 py-2 text-[13px] text-[#0f4c45]" style={{ background: "rgba(15,76,69,.08)" }}>
              <span className="inline-flex items-center gap-1.5"><Icon name="lock" size={14} /> {lang === "ru" ? "Демо: адрес и данные о здоровье не отправляются координатору." : "Demo: manzil va sog‘liq tafsilotlari yuborilmaydi, koordinator ulanmagan."}</span>
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-[#636366]">
                  {t("help.zone")}
                </span>
                <input
                  value={zone}
                  placeholder={lang === "ru" ? "Район" : "Hudud"}
                  onChange={(e) => setZone(e.target.value)}
                  className="ios-input"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-[#636366]">
                  {t("help.time")}
                </span>
                <input
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="ios-input"
                />
              </label>
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-[#636366]">
                {t("help.transport")}
              </label>
              <div className="flex flex-wrap gap-2">
                {TRANSPORTS.map((tr) => (
                  <button
                    key={tr.id}
                    className={`chip transition ${
                      transport === tr.id ? "text-white" : "bg-white text-[#3c3c43]/70"
                    }`}
                    style={
                      transport === tr.id
                        ? { background: "linear-gradient(180deg,#17756a,#0f4c45)", boxShadow: "0 1px 2px rgba(15,76,69,.35)" }
                        : { border: "0.5px solid rgba(60,60,67,.12)" }
                    }
                    onClick={() => setTransport(tr.id)}
                  >
                    {bi(tr.label, lang)}
                  </button>
                ))}
              </div>
            </div>
            <p className="flex items-start gap-1.5 rounded-xl px-3 py-2 text-[13px] text-[#0f4c45]" style={{ background: "rgba(15,76,69,.08)" }}>
              <span className="inline-flex items-center gap-1.5"><Icon name="lock" size={14} /> {lang === "ru" ? "Демо: адрес и данные о здоровье не отправляются координатору." : "Demo: manzil va sog‘liq tafsilotlari yuborilmaydi, koordinator ulanmagan."}</span>
            </p>
          </div>
        )}

        {step === 2 && !confirmed && (
          <div className="space-y-4">
            <div className="rounded-xl border border-aqua-200 bg-aqua-50 p-3.5">
              <p className="mb-2 text-xs font-bold uppercase text-aqua-700">
                {t("help.found")}
              </p>
              <p className="text-[15px] font-semibold text-[#1c1c1e]">{bi(request.kind, lang)}</p>
              <p className="mt-0.5 text-[13px] text-[#3c3c43]/55">
                {bi(request.zone, lang)} · {bi(request.time, lang)}
              </p>

              <div className="mt-3 rounded-xl bg-white p-3">
                <p className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#3c3c43]/55">
                  <Icon name="clock" size={14} /> {t("help.detourTitle")}
                </p>
                <div className="flex items-end gap-3 text-sm">
                  <div>
                    <p className="text-[12px] text-[#3c3c43]/45">{t("help.baseRoute")}</p>
                    <p className="text-[22px] font-bold text-[#1c1c1e]">{request.baseMin}′</p>
                  </div>
                  <span className="pb-2 text-[#3c3c43]/30">→</span>
                  <div>
                    <p className="text-[12px] text-[#3c3c43]/45">{t("help.withPoint")}</p>
                    <p className="text-[22px] font-bold text-[#0d73a8]">{request.viaMin}′</p>
                  </div>
                  <span className="ml-auto rounded-full bg-gold-400/25 px-2.5 py-1 text-xs font-extrabold text-gold-600">
                    +{(request.viaMin ?? 0) - (request.baseMin ?? 0)} {lang === "ru" ? "мин" : "daqiqa"}
                  </span>
                </div>
                <p className="mt-2 text-[12px] leading-snug text-[#3c3c43]/45">
                  {t("help.waitNote")}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 2 && !confirmed && (
          <div className="space-y-3">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-[#1c1c1e]">{t("help.bothConfirm")}</h2>
            <div className="rounded-xl p-3.5 text-[14px] text-[#3c3c43]/75">
              <p className="font-bold text-ink">
                <Icon name={HELP_KINDS.find((k) => k.id === kind)?.icon ?? "hand-heart"} size={16} /> {kindLabel && bi(kindLabel, lang)}
              </p>
              <p className="mt-1 text-[13px] text-[#3c3c43]/55">
                {zone} · {time} · {bi(TRANSPORTS.find((x) => x.id === transport)!.label, lang)}
              </p>
            </div>
            <p className="flex items-start gap-2 text-[13px] text-[#3c3c43]/55">
              <span className="mt-px shrink-0" aria-hidden><Icon name="lock" size={14} /></span>
              <span>
                {lang === "ru" ? "Демо: данные никуда не передаются." : "Demo: ma’lumotlar hech qayerga yuborilmaydi."}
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
              {confirmed ? <span className="inline-flex items-center gap-1.5"><Icon name="check" size={16} /> {t("help.bothConfirm")}</span> : t("help.confirm")}
            </button>
          </div>
        )}

        {step === 2 && confirmed && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full" style={{ background: "rgba(52,199,89,.12)", color: "#1b8a4b" }}>
              <Icon name="hand-heart" size={34} />
            </div>
            <div>
              <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-[#1c1c1e]">
                {done ? t("help.receiveConfirm") : t("help.step5")}
              </h2>
              <p className="mt-1 text-[14px] text-[#3c3c43]/55">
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
                <span className="inline-flex items-center gap-1.5"><Icon name="check" size={16} /> {t("help.receiveConfirm")}</span>
              </button>
              <button className="btn-ghost" onClick={() => setDone(false)}>
                <span className="inline-flex items-center gap-1.5"><Icon name="warning" size={15} /> {t("help.problem")}</span>
              </button>
              <p className="text-[12px] leading-relaxed text-[#3c3c43]/45">
                {t("help.cancelReturn")}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigatsiya */}
      <div className="mt-4 flex gap-2">
        {step > 0 && <button className="btn-ghost flex-1" onClick={back}>
          ‹ {t("common.back")}
        </button>}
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

      <p className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
        <span className="mt-px shrink-0 text-amber-600"><Icon name="warning" size={15} /></span>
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

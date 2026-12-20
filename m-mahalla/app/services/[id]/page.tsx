"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BackLink, Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n, bi, type DictKey } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { SERVICES, type Executor, type CatId } from "@/lib/data";
import { useData, type DemoService } from "@/lib/open-data";
import { haptic, useTelegram } from "@/lib/telegram";
import { Icon } from "@/components/Icon";
import { CAT_COLOR } from "@/lib/theme";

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
  const { data: demos } = useData<DemoService[]>("/data/services.json", []);
  const executors: Executor[] = demos.map(e => ({id:e.id, cat:e.category as CatId, name:e.name, verified:e.is_verified, pro:e.is_pro, dist:`${e.distance_m} m`, free:e.availability, jobs:e.completed_jobs, resp:{uz:`~${e.response_min} daqiqa`,ru:`~${e.response_min} минут`}, rating:e.rating, priceFrom:e.min_price_uzs}));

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
  const catCol = CAT_COLOR[s.cat];

  return (
    <Shell>
      <BackLink href="/services" />

      {/* Sarlavha */}
      <div className="card mb-3 overflow-hidden">
        <div className="flex items-start gap-3 px-4 py-4" style={{ background: `linear-gradient(135deg, ${catCol.ink} 0%, ${catCol.solid} 160%)` }}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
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
      </div>

      {/* Asosiy amallar — sahifa boshida */}
      <div className="mb-3 grid grid-cols-2 gap-2.5">
        <button
          className={inPlan ? "btn-aqua col-span-2" : "btn-primary col-span-2"}
          onClick={() => {
            togglePlan(s.id);
            haptic(tg);
          }}
        >
          {inPlan ? <><Icon name="check" size={17} /> {t("svc.saved")}</> : <><Icon name="plus" size={17} /> {t("svc.savePlan")}</>}
        </button>
        {s.officialUrl && (
          <a href={s.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            <Icon name="link" size={16} /> {t("svc.goOfficial")}
          </a>
        )}
        <Link href="/request" className={`btn-ghost ${s.officialUrl ? "" : "col-span-2"}`}>
          <Icon name="calendar" size={16} /> {t("svc.appointment")}
        </Link>
      </div>

      {/* Ijrochilar — solishtirish (spec 4.1) */}
      <section className="mb-4">
        <h2 className="mb-2 px-1 text-[20px] font-bold tracking-[-0.02em] text-[#1c1c1e]">
          {t("svc.executors")} · {lang === "ru" ? "Демо-данные" : "Demo ma’lumot (pilot)"}
        </h2>
        <div className="space-y-3">
          {(() => {
            const same = executors.filter((e) => e.cat === s.cat);
            const rest = executors.filter((e) => e.cat !== s.cat);
            const list = [...same, ...rest].slice(0, 3);
            return list.map((e) => (
              <div key={e.id} className="card p-4">
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-white"
                    style={{ background: "linear-gradient(135deg,#0f4c45,#2a7f74)" }}
                    aria-hidden
                  >
                    {e.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-[16px] font-bold tracking-[-0.01em] text-[#1c1c1e]">
                        {e.name}
                      </span>
                      {e.verified && (
                        <span className="badge" style={{ background: "rgba(15,76,69,.1)", color: "#0f4c45" }}>
                          ✓ {t("exec.verified")}
                        </span>
                      )}
                      {e.pro && (
                        <span className="badge" style={{ background: "#d97706", color: "#fff" }}>
                          PRO
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#636366]">
                      {e.dist} · {bi(e.free, lang)}
                    </p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 text-[15px] font-bold text-[#1c1c1e]">
                    <span style={{ color: "#d97706" }} aria-hidden>★</span>
                    {e.rating.toFixed(1)}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl px-1 py-2" style={{ background: "rgba(118,118,128,.08)" }}>
                  <div className="text-center">
                    <p className="text-[15px] font-bold text-[#1c1c1e]">{e.jobs}</p>
                    <p className="text-[11px] text-[#636366]">{t("exec.jobs")}</p>
                  </div>
                  <div className="text-center" style={{ borderLeft: "0.5px solid rgba(60,60,67,.14)", borderRight: "0.5px solid rgba(60,60,67,.14)" }}>
                    <p className="text-[15px] font-bold text-[#1c1c1e]">{bi(e.resp, lang)}</p>
                    <p className="text-[11px] text-[#636366]">{t("exec.respond")}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[15px] font-bold" style={{ color: "#0f4c45" }}>
                      {e.priceFrom === 0 ? t("exec.free") : e.priceFrom.toLocaleString("ru-RU")}
                    </p>
                    <p className="text-[11px] text-[#636366]">
                      {e.priceFrom === 0 ? "" : t("exec.from")}
                    </p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <a href="tel:+998901234567" className="btn-primary">
                    <Icon name="chat" size={16} /> {t("exec.call")}
                  </a>
                  <Link href="/chat/coordinator" className="btn-ghost">
                    <Icon name="pencil" size={16} /> {t("exec.write")}
                  </Link>
                </div>
              </div>
            ));
          })()}
        </div>
      </section>

      {/* Ma'lumotlar */}
      <div className="card mb-4 overflow-hidden">
        <dl className="divide-y divide-[#3c3c43]/10">
          <Field label={t("svc.forWhom")}>{bi(s.forWhom, lang)}</Field>
          <Field label={t("svc.conditions")}>{bi(s.conditions, lang)}</Field>
          <Field label={t("svc.where")}>
            {bi(s.where, lang)}
            {s.appointment && (
              <span className="mt-1 block text-[13px] text-[#0d73a8]">
                <span className="inline-flex items-center gap-1"><Icon name="calendar" size={13} /> {bi(s.appointment, lang)}</span>
              </span>
            )}
          </Field>
          <Field label={t("svc.hours")}>{bi(s.hours, lang)}</Field>
          <Field label={t("svc.docs")}>{bi(s.docs, lang)}</Field>
          <Field label={t("svc.cost")}>{bi(s.cost, lang)}</Field>
          <Field label={t("svc.source")}>
            {!s.sourceUrl.includes("lex.uz") && <a
              href={s.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0f4c45] underline underline-offset-2"
            >
              {bi(s.source, lang)} ↗
            </a>}
            <span className="mt-1 block text-[13px] text-[#3c3c43]/45">
              {t("svc.checked")}: {s.checked}
            </span>
          </Field>
        </dl>
      </div>

      <button
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-center text-[13px] font-medium text-[#3c3c43]/45 underline-offset-2 hover:underline"
        onClick={() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? <><Icon name="check" size={14} /> Rahmat!</> : <><Icon name="warning" size={14} /> {t("svc.report")}</>}
      </button>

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

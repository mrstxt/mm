"use client";

import React from "react";
import { BackLink, Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n, bi } from "@/lib/i18n";
import { BARRIERS, INSTITUTIONS } from "@/lib/data";
import { Icon } from "@/components/Icon";
import { STATUS_COLOR } from "@/lib/theme";

/* Mahalla/district kabineti — demo hisobot (raiqamlar shartli) */

const COVERAGE = [
  { id: "yangi-shahar", name: { uz: "Yangi shahar", ru: "Янги шахар" }, pct: 82 },
  { id: "bunyodkor", name: { uz: "Bunyodkor", ru: "Бунёдкор" }, pct: 67 },
  { id: "do'stlik", name: { uz: "Do'stlik", ru: "Дўстлик" }, pct: 54 },
  { id: "farhod", name: { uz: "Farhod", ru: "Фархад" }, pct: 38 },
  { id: "salar", name: { uz: "Salar", ru: "Салар" }, pct: 0 },
];

function barColor(pct: number) {
  if (pct === 0) return "#c7c7cc";
  if (pct >= 80) return "#1b8a4b";
  if (pct >= 60) return "#34c759";
  if (pct >= 40) return "#ff9500";
  return "#ff3b30";
}

const ROLES = [
  {
    icon: "medic",
    uz: "Ijtimoiy xodim — o'z hududi arizalari, kelishilgan aloqa, yo'naltirish va natija belgisi",
    ru: "Соцработник — обращения своего участка, согласованный контакт, направление и отметка о результате",
  },
  {
    icon: "landmark",
    uz: "Mahalla raisi — e'lonlar, so'rovnomalar, hal bo'lmagan muammolar va javob muddatlari (shaxsiy ishlar o'chirilgan)",
    ru: "Председатель — объявления, опросы, нерешённые проблемы и сроки (без личных дел)",
  },
  {
    icon: "chart",
    uz: "Hokimiyat — tumanlar bo'yicha xarita, solishtirish, joylashish ssenariylari va manbali hisobot",
    ru: "Хокимият — карта по районам, сравнение, сценарии размещения и отчёт с источниками",
  },
  {
    icon: "hand-heart",
    uz: "NKO va volonterlar — tasdiqlangan yordam so'rovlari, kirish faqat vazifa bo'yicha",
    ru: "НКО и волонтёры — подтверждённые просьбы о помощи, доступ только по задаче",
  },
];

export default function CabinetPage() {
  const { t, lang } = useI18n();
  const confirmed = INSTITUTIONS.filter((i) => i.status === "confirmed").length;
  const resident = INSTITUTIONS.filter((i) => i.status === "resident").length;
  const noData = INSTITUTIONS.filter((i) => i.status === "none").length;
  const barriersConfirmed = BARRIERS.filter((b) => b.status === "confirmed").length;

  return (
    <Shell>
      <BackLink href="/profile" />
      <div className="mb-1 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Mark size={30} />
          <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[#1c1c1e]">{t("cab.title")}</h1>
        </div>
        <span className="badge bg-[#fff8e8] text-[#8a6116]"><span className="inline-flex items-center gap-1"><Icon name="flask" size={13} /> {t("cab.demo")}</span></span>
      </div>
      <p className="mb-4 px-1 text-[14px] text-[#3c3c43]/55">
        Yashnobod tumani · {t("home.district")}
      </p>

      {/* KPI */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        {[
          { v: confirmed, l: t("map.confirmed"), fg: STATUS_COLOR.confirmed, bg: "rgba(52,199,89,.1)" },
          { v: resident, l: t("map.resident"), fg: STATUS_COLOR.resident, bg: "rgba(255,149,0,.1)" },
          { v: noData, l: t("map.noData"), fg: "#3c3c43", bg: "rgba(118,118,128,.12)" },
        ].map((k, i) => (
          <div
            key={i}
            className="rounded-2xl p-3 text-center"
            style={{ border: "0.5px solid rgba(60,60,67,.1)", background: k.bg, color: k.fg, opacity: k.fg === "#3c3c43" ? 0.75 : 1 }}
          >
            <p className="text-2xl font-extrabold">{k.v}</p>
            <p className="mt-0.5 text-[10px] font-bold leading-tight">{k.l}</p>
          </div>
        ))}
      </div>

      {/* Yayilish */}
      <section className="mb-6">
        <h2 className="mb-1 flex items-center gap-1.5 text-[20px] font-bold tracking-[-0.02em] text-[#1c1c1e]"><Icon name="walk" size={19} /> {t("cab.coverage")}</h2>
        <p className="mb-2 text-[12px] text-[#3c3c43]/45">
          20 daqiqada yetib bo'ladigan joydagi nuqtalar foizi (demo)
        </p>
        <div className="card space-y-3 p-4">
          {COVERAGE.map((c) => (
            <div key={c.id}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-bold text-ink">{bi(c.name, lang)}</span>
                <span
                  className={`font-bold ${c.pct === 0 ? "text-[#3c3c43]/40" : "text-[#1c1c1e]"}`}
                >
                  {c.pct === 0 ? t("map.noData") : `${c.pct}%`}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[rgba(118,118,128,.12)]">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.max(c.pct, 2)}%`, background: barColor(c.pct) }}
                />
              </div>
            </div>
          ))}
          <div className="flex flex-wrap gap-2 border-t border-brand-50 pt-3 text-[11px] font-semibold text-[#3c3c43]/55">
            <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full" style={{ background: "#1b8a4b" }} /> ≥80%</span>
            <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full" style={{ background: "#34c759" }} /> 60–79%</span>
            <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full" style={{ background: "#ff9500" }} /> 40–59%</span>
            <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full" style={{ background: "#ff3b30" }} /> &lt;40%</span>
            <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full" style={{ background: "#c7c7cc" }} /> {t("map.noData")}</span>
          </div>
        </div>
      </section>

      {/* Muammolar */}
      <section className="mb-6">
        <h2 className="mb-2 flex items-center gap-1.5 text-[20px] font-bold tracking-[-0.02em] text-[#1c1c1e]"><Icon name="construction" size={19} /> {t("cab.unresolved")}</h2>
        <div className="card divide-y divide-brand-50">
          <div className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="font-semibold text-ink">{t("map.barriers")}</span>
            <span className="font-extrabold text-amber-600">
              {BARRIERS.length} · {barriersConfirmed} <Icon name="check" size={13} strokeWidth={2.6} />
            </span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="font-semibold text-ink">{t("map.requests")}</span>
            <span className="font-extrabold text-aqua-700">3</span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 text-sm">
            <span className="font-semibold text-ink">{t("profile.requests")}</span>
            <span className="font-extrabold text-brand-700">12</span>
          </div>
        </div>
      </section>

      {/* Rollar */}
      <section className="mb-6">
        <h2 className="mb-2 flex items-center gap-1.5 text-[20px] font-bold tracking-[-0.02em] text-[#1c1c1e]"><Icon name="group" size={19} /> {t("cab.roles")}</h2>
        <ul className="space-y-2">
          {ROLES.map((r, i) => (
            <li key={i} className="card flex items-start gap-3 px-4 py-3">
              <span className="mt-0.5 shrink-0 text-[#0071bc]" aria-hidden><Icon name={r.icon} size={22} /></span>
              <span className="text-[13px] leading-relaxed text-[#3c3c43]/75">
                {bi({ uz: r.uz, ru: r.ru }, lang)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex items-start gap-2 rounded-xl bg-[#eef7fd] px-4 py-3 text-[12px] leading-relaxed text-[#005085]">
        <span className="mt-px shrink-0"><Icon name="info" size={14} /></span>
        <span>{t("cab.needIndex")} alohida komponentlar ko'rinishida ko'rsatiladi —
        vaznlar asoslanmaguncha yakuniy indeks hisoblanmaydi.</span>
      </div>
    </Shell>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n, bi } from "@/lib/i18n";
import { CATEGORIES, SERVICES, type CatId } from "@/lib/data";
import { Icon } from "@/components/Icon";
import { CAT_COLOR } from "@/lib/theme";

function Chevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="shrink-0 text-[#3c3c43]/30">
      <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ServicesPage() {
  const { t, lang } = useI18n();
  const [cat, setCat] = useState<CatId | "all">("all");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return SERVICES.filter((s) => {
      const okCat = cat === "all" || s.cat === cat;
      const okQ =
        !query ||
        bi(s.name, lang).toLowerCase().includes(query) ||
        bi(s.forWhom, lang).toLowerCase().includes(query);
      return okCat && okQ;
    });
  }, [cat, q, lang]);

  return (
    <Shell>
      <div className="mb-4 flex items-center gap-2.5 px-1">
        <Mark size={28} />
        <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[#1c1c1e]">
          {t("svc.heroTitle")}
        </h1>
      </div>

      {/* 2-rasm uslubidagi «Mahallam» sarlavha bloki — onboarding identikasi */}
      <div
        className="mb-5 overflow-hidden rounded-3xl"
        style={{
          background: "linear-gradient(180deg,#fbe9dc 0%,#fdf3ea 62%,#ffffff 100%)",
          border: "0.5px solid rgba(60,60,67,.08)",
        }}
      >
        <div className="flex gap-1.5 px-4 pt-4" aria-hidden>
          <span className="h-1 flex-1 rounded-full bg-[#3b2a1e]" />
          <span className="h-1 flex-1 rounded-full bg-white/70" />
          <span className="h-1 flex-1 rounded-full bg-white/70" />
        </div>

        {/* Aylanma yo'nalishli floating elementlar */}
        <div className="relative h-[208px] w-full" aria-hidden>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 340 208" fill="none" preserveAspectRatio="none">
            <ellipse cx="170" cy="104" rx="140" ry="72" stroke="rgba(255,255,255,.85)" strokeWidth="1.5" strokeDasharray="3 7" />
            <ellipse cx="170" cy="104" rx="98" ry="50" stroke="rgba(59,42,30,.12)" strokeWidth="1.5" strokeDasharray="3 7" />
            <path d="M188 128c14 8 30 10 44 4" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <path d="M236 126l-8 4 6 6" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M64 44l2.6 7.4L74 54l-7.4 2.6L64 64l-2.6-7.4L54 54l7.4-2.6L64 44Z" fill="#fff" />
            <path d="M286 78l2 5.8 5.8 2-5.8 2-2 5.8-2-5.8-5.8-2 5.8-2 2-5.8Z" fill="#fff" />
            <path d="M242 40l1.6 4.6 4.6 1.6-4.6 1.6-1.6 4.6-1.6-4.6-4.6-1.6 4.6-1.6 1.6-4.6Z" fill="rgba(255,255,255,.9)" />
          </svg>

          <span className="absolute left-[7%] top-[16%] flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-md" style={{ color: "#b35c00" }}>
            <Icon name="family" size={26} />
          </span>
          <span className="absolute right-[10%] top-[7%] flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-md" style={{ color: "#1b8a4b" }}>
            <Icon name="health" size={21} />
          </span>
          <span className="absolute left-[3%] top-[50%] flex items-center gap-1.5 rounded-full px-3 py-2 text-white shadow-md" style={{ background: "#3b2a1e" }}>
            <Icon name="calendar" size={15} />
          </span>
          <span className="absolute right-[4%] top-[34%] flex items-center rounded-full px-3 py-2 text-white shadow-md" style={{ background: "#3b2a1e" }}>
            <Icon name="mosque" size={15} />
          </span>
          <span className="absolute bottom-[9%] left-[20%] flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md" style={{ color: "#8b31c6" }}>
            <Icon name="person-cane" size={23} />
          </span>
          <span className="absolute bottom-[7%] right-[9%] flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-md" style={{ color: "#007a99" }}>
            <Icon name="child" size={26} />
          </span>
          <span className="absolute bottom-[4%] left-[45%] flex items-center rounded-full px-3 py-2 text-white shadow-md" style={{ background: "#3b2a1e" }}>
            <Icon name="hand-heart" size={15} />
          </span>

          {/* Marka nishoni */}
          <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-lg">
            <span className="flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ background: "#3b2a1e" }}>
              <Icon name="check" size={13} strokeWidth={2.8} />
            </span>
            <span className="text-[15px] font-bold tracking-[-0.01em] text-[#1c1c1e]">
              {t("svc.heroTitle")}
            </span>
          </div>
        </div>

        <div className="px-5 pb-6 text-center">
          <h2 className="text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-[#1c1c1e]">
            {t("svc.heroHead")}
          </h2>
          <p className="mx-auto mt-2 max-w-[19rem] text-[14px] leading-snug text-[#3c3c43]/60">
            {t("svc.heroSub")}
          </p>
          <button
            className="mt-5 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold text-white shadow-lg transition active:opacity-85"
            style={{ background: "#3b2a1e" }}
            onClick={() =>
              document.getElementById("svc-list")?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            {t("svc.heroCta")} <span aria-hidden>→</span>
          </button>
        </div>
      </div>

      <div className="mb-3 px-1">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("common.search")}
          className="ios-input"
        />
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto no-scrollbar px-1 pb-1">
        <button
          className={`chip shrink-0 transition ${cat === "all" ? "text-white" : "bg-white text-[#3c3c43]/70"}`}
          style={
            cat === "all"
              ? { background: "linear-gradient(180deg,#1a86d6,#0071bc)", boxShadow: "0 1px 2px rgba(0,113,188,.35)" }
              : { border: "0.5px solid rgba(60,60,67,.12)" }
          }
          onClick={() => setCat("all")}
        >
          {t("svc.all")}
        </button>
        {CATEGORIES.map((c) => {
          const col = CAT_COLOR[c.id];
          const on = cat === c.id;
          return (
          <button
            key={c.id}
            className={`chip shrink-0 transition ${on ? "text-white" : "bg-white"}`}
            style={
              on
                ? { background: col.ink, boxShadow: `0 1px 2px ${col.soft}` }
                : { border: "0.5px solid rgba(60,60,67,.12)", color: col.ink }
            }
            onClick={() => setCat(c.id)}
          >
            <Icon name={c.icon} size={15} />
            {t(`cat.${c.id}` as "cat.family")}
          </button>
          );
        })}
      </div>

      <div id="svc-list" className="card overflow-hidden scroll-mt-24">
        {list.map((s, i) => (
          <Link
            key={s.id}
            href={`/services/${s.id}`}
            className={`flex items-start gap-3 px-4 py-3.5 transition active:bg-black/[.03] ${
              i > 0 ? "border-t border-[#3c3c43]/10" : ""
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold leading-snug tracking-[-0.01em] text-[#1c1c1e]">
                {bi(s.name, lang)}
              </span>
              <span className="mt-1 block line-clamp-2 text-[13px] leading-snug text-[#3c3c43]/55">
                {bi(s.forWhom, lang)}
              </span>
              <span className="mt-1.5 flex items-center gap-2 text-[11px]" style={{ color: CAT_COLOR[s.cat].ink }}>
                <span className="flex items-center gap-1">
                  <Icon name={CATEGORIES.find((c) => c.id === s.cat)?.icon ?? "info"} size={13} />
                  {t(`cat.${s.cat}` as "cat.family")}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1"><Icon name="check" size={13} strokeWidth={2.4} style={{ color: "#1b8a4b" }} /> {s.checked}</span>
              </span>
            </span>
            <span
              className={`badge mt-0.5 shrink-0 ${
                s.cost.uz.includes("Bepul")
                  ? "bg-[#eafaf0] text-[#1b8a4b]"
                  : "bg-[#eef7fd] text-[#0071bc]"
              }`}
            >
              {bi(s.cost, lang)}
            </span>
            <span className="mt-2">
              <Chevron />
            </span>
          </Link>
        ))}
        {list.length === 0 && (
          <p className="px-4 py-8 text-center text-[15px] text-[#3c3c43]/50">Topilmadi</p>
        )}
      </div>
    </Shell>
  );
}

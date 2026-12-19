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
          {t("nav.services")}
        </h1>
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

      <div className="overflow-hidden rounded-xl bg-white" style={{ boxShadow: "0 1px 2px rgba(0,0,0,.04), 0 6px 24px -16px rgba(0,0,0,.18)", border: "0.5px solid rgba(60,60,67,.12)" }}>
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

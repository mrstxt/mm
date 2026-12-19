"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { useI18n, bi } from "@/lib/i18n";
import { CATEGORIES, SERVICES, type CatId } from "@/lib/data";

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
      <h1 className="mb-3 text-xl font-extrabold text-ink">{t("nav.services")}</h1>

      <div className="mb-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("common.search")}
          className="w-full rounded-xl border border-brand-200 bg-white px-4 py-3 text-sm outline-none ring-brand-400 focus:ring-2"
        />
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          className={`chip shrink-0 border ${cat === "all" ? "border-brand-600 bg-brand-600 text-white" : "border-brand-200 bg-white text-slate-600"}`}
          onClick={() => setCat("all")}
        >
          {t("svc.all")}
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={`chip shrink-0 border ${cat === c.id ? "border-brand-600 bg-brand-600 text-white" : "border-brand-200 bg-white text-slate-600"}`}
            onClick={() => setCat(c.id)}
          >
            <span aria-hidden>{c.icon}</span>
            {t(`cat.${c.id}` as "cat.family")}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {list.map((s) => (
          <li key={s.id}>
            <Link
              href={`/services/${s.id}`}
              className="card block p-4 active:scale-[.99]"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold leading-snug text-ink">
                  {bi(s.name, lang)}
                </h2>
                <span
                  className={`chip shrink-0 ${
                    s.cost.uz.includes("Bepul")
                      ? "bg-aqua-100 text-aqua-800"
                      : "bg-brand-50 text-brand-700"
                  }`}
                >
                  {bi(s.cost, lang)}
                </span>
              </div>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                {bi(s.forWhom, lang)}
              </p>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  {CATEGORIES.find((c) => c.id === s.cat)?.icon}{" "}
                  {t(`cat.${s.cat}` as "cat.family")}
                </span>
                <span>✓ {s.checked}</span>
              </div>
            </Link>
          </li>
        ))}
        {list.length === 0 && (
          <li className="card p-6 text-center text-sm text-slate-500">
            Topilmadi
          </li>
        )}
      </ul>
    </Shell>
  );
}

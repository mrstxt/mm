"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { useI18n, bi } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { CATEGORIES } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";

export default function RequestPage() {
  const { t, lang } = useI18n();
  const { addRequest } = useApp();
  const { tg } = useTelegram();
  const [topic, setTopic] = useState<string>("family");
  const [note, setNote] = useState("");
  const [number, setNumber] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    haptic(tg, "medium");
    const cat = CATEGORIES.find((c) => c.id === topic);
    const n = addRequest({
      topic: cat ? t(`cat.${cat.id}` as "cat.family") : topic,
      note: note.trim(),
    });
    setNumber(n);
  };

  return (
    <Shell>
      <h1 className="mb-1 text-xl font-extrabold text-ink">{t("req.title")}</h1>
      <p className="mb-4 text-sm text-slate-500">{t("req.disclaimer")}</p>

      {number ? (
        <div className="card p-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-aqua-100 text-2xl">
            ✅
          </div>
          <h2 className="text-base font-extrabold text-ink">{t("req.done")}</h2>
          <p className="mt-2 text-sm text-slate-500">{t("req.number")}</p>
          <p className="mt-1 inline-block rounded-xl bg-brand-50 px-4 py-2 font-mono text-lg font-extrabold text-brand-700">
            {number}
          </p>
          <div className="mt-5 grid gap-2">
            <Link href="/profile" className="btn-primary">
              {t("profile.requests")}
            </Link>
            <button className="btn-ghost" onClick={() => setNumber(null)}>
              {t("req.again")}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="card space-y-4 p-4">
          <div>
            <label className="mb-2 block text-xs font-bold uppercase text-brand-500">
              {t("req.topic")}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`rounded-xl border px-3 py-3 text-left text-sm font-semibold ${
                    topic === c.id
                      ? "border-brand-500 bg-brand-50 text-brand-800"
                      : "border-brand-100 bg-white text-slate-600"
                  }`}
                  onClick={() => setTopic(c.id)}
                >
                  <span className="mr-1" aria-hidden>{c.icon}</span>
                  {t(`cat.${c.id}` as "cat.family")}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase text-brand-500">
              {t("req.note")} <span className="normal-case text-slate-400">({t("common.optional")})</span>
            </span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder={t("req.notePh")}
              className="w-full rounded-xl border border-brand-200 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-400"
            />
          </label>

          <button type="submit" className="btn-primary w-full">
            📨 {t("req.submit")}
          </button>

          <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-800">
            {t("req.disclaimer")}
          </p>
        </form>
      )}
    </Shell>
  );
}

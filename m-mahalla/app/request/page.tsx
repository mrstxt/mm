"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BackLink, Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n, bi } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { CATEGORIES } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";
import { Icon } from "@/components/Icon";
import { CAT_COLOR } from "@/lib/theme";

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
      <BackLink />
      <h1 className="mb-1 px-1 text-[28px] font-bold tracking-[-0.03em] text-[#1c1c1e]">{t("req.title")}</h1>
      {number ? (
        <div className="card p-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white" style={{ boxShadow: "0 2px 8px rgba(15,76,69,.18)" }}>
            <Mark size={40} />
          </div>
          <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#1c1c1e]">{t("req.done")}</h2>
          <p className="mt-2 text-[14px] text-[#3c3c43]/55">{t("req.number")}</p>
          <p className="mt-1 inline-block rounded-xl px-5 py-2.5 font-mono text-[22px] font-bold text-[#0f4c45]" style={{ background: "rgba(15,76,69,.08)" }}>
            {number}
          </p>
          <div className="mt-5 grid gap-2">
            <Link href="/profile/section/requests" className="btn-primary">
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
            <label className="mb-1.5 block text-[13px] font-semibold text-[#636366]">
              {t("req.topic")}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((c, i) => {
                const col = CAT_COLOR[c.id];
                const on = topic === c.id;
                return (
                <button
                  key={c.id}
                  type="button"
                  className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-3 text-left text-[14px] font-medium transition ${
                    i === CATEGORIES.length - 1 ? "col-span-2" : ""
                  } ${on ? "" : "bg-white"}`}
                  style={
                    on
                      ? { borderColor: col.ink, background: col.soft, color: col.ink }
                      : { borderColor: "rgba(60,60,67,.12)", color: col.ink }
                  }
                  onClick={() => setTopic(c.id)}
                >
                  <Icon name={c.icon} size={17} />
                  <span style={{ color: on ? col.ink : "#1c1c1e" }}>
                    {t(`cat.${c.id}` as "cat.family")}
                  </span>
                </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#636366]">
              {t("req.note")} <span className="font-normal text-[#636366]/70">({t("common.optional")})</span>
            </span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder={t("req.notePh")}
              className="ios-input"
            />
          </label>

          <button type="submit" className="btn-primary w-full">
            <span className="inline-flex items-center gap-2"><Icon name="paperplane" size={17} /> {t("req.submit")}</span>
          </button>

        </form>
      )}

      {/* Audit 1.6: ogohlantirish — faqat bir marta, formaning pastida */}
      {!number && (
        <p
          className="mt-3 rounded-xl bg-[#fff8e8] px-3 py-2.5 text-[13px] leading-relaxed text-[#8a6116]"
          style={{ border: "0.5px solid rgba(217,169,63,.3)" }}
        >
          {t("req.disclaimer")}
        </p>
      )}
    </Shell>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { useI18n, bi, type Lang } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { SERVICES } from "@/lib/data";
import { useTelegram } from "@/lib/telegram";

export default function ProfilePage() {
  const { t, lang, setLang } = useI18n();
  const { plan, requests, addresses, addAddress, bigText, setBigText, mahalla } = useApp();
  const { user, isTG } = useTelegram();
  const [addr, setAddr] = useState("");
  const [saved, setSaved] = useState(false);

  return (
    <Shell>
      {/* Foydalanuvchi */}
      <div className="card mb-4 flex items-center gap-3 p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-xl">
          {user?.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.photo_url} alt="" className="h-12 w-12 rounded-full" />
          ) : (
            "👤"
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-ink">
            {user?.first_name ?? t("profile.guest")}
          </p>
          <p className="truncate text-xs text-slate-500">
            {bi(mahalla.name, lang)} ·{" "}
            {isTG ? t("profile.telegramUser") : "Demo rejim"}
          </p>
        </div>
      </div>

      {/* Rejam */}
      <section className="mb-4">
        <h2 className="section-title mb-2">
          {t("profile.plan")} · {plan.length}
        </h2>
        {plan.length === 0 ? (
          <p className="card p-4 text-sm text-slate-400">{t("profile.emptyPlan")}</p>
        ) : (
          <ul className="space-y-2">
            {plan.map((id) => {
              const s = SERVICES.find((x) => x.id === id);
              if (!s) return null;
              return (
                <li key={id}>
                  <Link
                    href={`/services/${s.id}`}
                    className="card flex items-center justify-between px-4 py-3"
                  >
                    <span className="text-sm font-semibold text-ink">
                      {bi(s.name, lang)}
                    </span>
                    <span className="text-brand-400">›</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Arizalar */}
      <section className="mb-4">
        <h2 className="section-title mb-2">{t("profile.requests")}</h2>
        {requests.length === 0 ? (
          <p className="card p-4 text-sm text-slate-400">{t("profile.emptyRequests")}</p>
        ) : (
          <ul className="space-y-2">
            {requests.map((r) => (
              <li key={r.id} className="card px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-brand-700">{r.number}</span>
                  <span className="text-[11px] text-slate-400">
                    {r.date.slice(0, 10)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{r.topic}</p>
                {r.note && (
                  <p className="mt-0.5 text-xs text-slate-400">{r.note}</p>
                )}
              </li>
            ))}
          </ul>
        )}
        <Link href="/request" className="btn-ghost mt-2 w-full">
          ＋ {t("home.testRequest")}
        </Link>
      </section>

      {/* Manzillar */}
      <section className="mb-4">
        <h2 className="section-title mb-2">{t("profile.addresses")}</h2>
        <ul className="mb-2 space-y-2">
          {addresses.map((a) => (
            <li
              key={a.id}
              className="card flex items-center gap-2 px-4 py-3 text-sm font-medium text-ink"
            >
              <span aria-hidden>📍</span> {a.label}
            </li>
          ))}
        </ul>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!addr.trim()) return;
            addAddress(addr.trim());
            setAddr("");
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }}
        >
          <input
            value={addr}
            onChange={(e) => setAddr(e.target.value)}
            placeholder={t("profile.addAddress")}
            className="flex-1 rounded-xl border border-brand-200 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-400"
          />
          <button className="btn-primary">{saved ? "✓" : t("common.save")}</button>
        </form>
      </section>

      {/* Sozlamalar */}
      <section className="mb-4">
        <h2 className="section-title mb-2">{t("profile.settings")}</h2>
        <div className="card divide-y divide-brand-50">
          <label className="flex cursor-pointer items-center justify-between px-4 py-3.5">
            <span className="text-sm font-semibold text-ink">🔍 {t("profile.bigText")}</span>
            <input
              type="checkbox"
              checked={bigText}
              onChange={(e) => setBigText(e.target.checked)}
              className="h-6 w-11 appearance-none rounded-full bg-slate-200 transition checked:bg-aqua-600 before:block before:h-5 before:w-5 before:translate-x-0.5 before:translate-y-0.5 before:rounded-full before:bg-white before:transition checked:before:translate-x-[22px]"
            />
          </label>
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="text-sm font-semibold text-ink">🌐 {t("profile.language")}</span>
            <div className="flex rounded-full bg-brand-50 p-0.5 text-xs font-bold">
              {(["uz", "ru"] as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`rounded-full px-3 py-1 uppercase ${
                    lang === l ? "bg-brand-600 text-white" : "text-slate-500"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <label className="flex cursor-pointer items-center justify-between px-4 py-3.5">
            <span className="text-sm font-semibold text-ink">🎤 {t("profile.voice")}</span>
            <span className="chip bg-slate-100 text-slate-400">{t("common.optional")}</span>
          </label>
        </div>
      </section>

      {/* Mahalla kabineti */}
      <Link href="/cabinet" className="card mb-4 block bg-gradient-to-br from-brand-700 to-brand-900 p-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-extrabold">🏛 {t("profile.cabinet")}</p>
            <p className="text-xs text-brand-100">{t("profile.cabinetNote")}</p>
          </div>
          <span className="text-xl">›</span>
        </div>
      </Link>

      <p className="text-center text-[11px] text-slate-400">{t("common.demo")}</p>
    </Shell>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import { useI18n, bi, type Lang } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { MAHALLAS } from "@/lib/data";
import { useTelegram } from "@/lib/telegram";

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <g>
        <path d="M24 4c5 5 7 11 7 16H17c0-5 2-11 7-16z" fill="#0f766e" />
        <path d="M44 24c-5 5-11 7-16 7V17c5 0 11 2 16 7z" fill="#2dd4bf" />
        <path d="M24 44c-5-5-7-11-7-16h14c0 5-2 11-7 16z" fill="#14b8a6" />
        <path d="M4 24c5-5 11-7 16-7v14c-5 0-11-2-16-7z" fill="#115e59" />
        <circle cx="24" cy="24" r="4.5" fill="#d9a93f" />
      </g>
    </svg>
  );
}

function MahallaPicker() {
  const { t, lang } = useI18n();
  const { mahalla, setMahalla } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-full bg-white border border-brand-200 px-3 py-1.5 text-xs font-semibold text-brand-800 shadow-sm active:scale-95"
        aria-label={t("home.chooseMahalla")}
      >
        <span aria-hidden>🕌</span>
        <span className="max-w-[9rem] truncate">{bi(mahalla.name, lang)}</span>
        <span className="text-gold-600">▾</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40" onClick={() => setOpen(false)}>
          <div
            className="w-full max-w-lg rounded-t-3xl bg-white p-5 pb-8 shadow-2xl safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-brand-100" />
            <h2 className="section-title mb-3">{t("home.chooseMahalla")}</h2>
            <ul className="space-y-2">
              {MAHALLAS.map((m) => (
                <li key={m.id}>
                  <button
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium ${
                      m.id === mahalla.id
                        ? "border-brand-500 bg-brand-50 text-brand-800"
                        : "border-brand-100 bg-white hover:bg-brand-50"
                    }`}
                    onClick={() => {
                      setMahalla(m);
                      setOpen(false);
                    }}
                  >
                    <span>{bi(m.name, lang)}</span>
                    <span className="text-xs font-normal text-slate-500">
                      {bi(m.district, lang)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}

function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex rounded-full bg-white p-0.5 text-xs font-bold shadow-sm ring-1 ring-brand-100">
      {(["uz", "ru"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`rounded-full px-2.5 py-1 uppercase transition ${
            lang === l ? "bg-brand-600 text-white" : "text-slate-500"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const { t } = useI18n();
  const { user } = useTelegram();
  return (
    <header className="sticky top-0 z-40 bg-brand-700 text-white shadow-md">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
          <span className="leading-tight">
            <span className="block text-sm font-extrabold tracking-wide">
              {t("app.name")}
            </span>
            <span className="block text-[10px] text-brand-100">
              {t("app.tagline")}
            </span>
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <LangSwitch />
          {user?.first_name && (
            <span className="hidden text-xs text-brand-100 sm:block">
              {user.first_name}
            </span>
          )}
        </div>
      </div>
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 pb-2.5">
        <MahallaPicker />
        <span className="text-[10px] text-brand-200">Open Data Challenge 2026</span>
      </div>
    </header>
  );
}

const TABS = [
  { href: "/", key: "nav.home", icon: "🏠" },
  { href: "/services", key: "nav.services", icon: "🧾" },
  { href: "/map", key: "nav.map", icon: "🗺️" },
  { href: "/chat", key: "nav.chat", icon: "💬" },
  { href: "/profile", key: "nav.profile", icon: "👤" },
] as const;

export function BottomNav() {
  const { t } = useI18n();
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-3xl">
      <div className="ornament" />
      <div className="safe-bottom bg-white shadow-nav">
        <ul className="grid grid-cols-5">
          {TABS.map((tab) => {
            const active =
              tab.href === "/"
                ? pathname === "/"
                : pathname.startsWith(tab.href);
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  className={`flex flex-col items-center gap-0.5 px-1 py-2 text-[11px] font-semibold transition ${
                    active ? "text-brand-700" : "text-slate-400"
                  }`}
                >
                  <span
                    className={`text-lg leading-none transition ${active ? "drop-shadow-[0_0_5px_rgba(45,212,191,.45)]" : "opacity-60 grayscale"}`}
                    aria-hidden
                  >
                    {tab.icon}
                  </span>
                  {t(tab.key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col">
      <Header />
      <main className="flex-1 px-4 pb-32 pt-4">{children}</main>
      <BottomNav />
    </div>
  );
}

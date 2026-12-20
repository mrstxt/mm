"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n, bi, type Lang } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import type { Mahalla } from "@/lib/data";
import { useData } from "@/lib/open-data";
import { LogoInline } from "./Logo";
import { Onboarding } from "./Onboarding";
import { Icon } from "./Icon";
import { HeaderPanels } from "./HeaderPanels";

function MahallaPicker() {
  const { t, lang } = useI18n();
  const { mahalla, setMahalla } = useApp();
  const [open, setOpen] = useState(false);
  const { data: mahallas } = useData<Mahalla[]>("/data/mahallas.json", []);

  /* Escape bilan yopish (HIG) */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const sheet = open ? (
    /* Header stacking context (backdrop-filter) ichida qolmasligi uchun — Portal */
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center"
      style={{ background: "rgba(0,0,0,0.35)" }}
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t("home.chooseMahalla")}
    >
          <div
            className="max-h-[85dvh] w-full max-w-lg overflow-y-auto bg-[#f2f2f7] px-4 pb-8 pt-2.5 safe-bottom shadow-2xl"
            style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-black/15" />
            <h2 className="mb-3 px-1 text-[17px] font-semibold tracking-tight">
              {t("home.chooseMahalla")}
            </h2>
            <ul className="overflow-hidden rounded-xl bg-white">
              {mahallas.map((m, i) => (
                <li key={m.id}>
                  <button
                    className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-[16px] transition active:bg-black/[.04] ${
                      i > 0 ? "border-t border-[#3c3c43]/10" : ""
                    }`}
                    onClick={() => {
                      setMahalla(m);
                      setOpen(false);
                    }}
                  >
                    <span className="font-medium">{bi(m.name, lang)}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-[13px] text-[#3c3c43]/50">
                        {bi(m.district, lang)}
                      </span>
                      {m.id === mahalla.id && (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                          <path
                            d="M3 8.5l3.2 3.2L13 5"
                            stroke="#0f4c45"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold text-[#1c1c1e] transition active:opacity-60"
        style={{ background: "rgba(118,118,128,.12)" }}
        aria-label={t("home.chooseMahalla")}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span aria-hidden className="text-[13px]" style={{ color: "#d97706" }}><Icon name="mosque" size={15} /></span>
        <span className="max-w-[7.5rem] truncate">{bi(mahalla.name, lang)}</span>
        <svg width="11" height="7" viewBox="0 0 11 7" fill="none" aria-hidden className="shrink-0 text-[#3c3c43]/45">
          <path d="M1 1.5 5.5 5.5 10 1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && typeof document !== "undefined"
        ? createPortal(sheet, document.body)
        : null}
    </>
  );
}

function LangSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <div className="segmented" role="tablist" aria-label="Language">
      {(["uz", "ru"] as Lang[]).map((l) => (
        <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/* iOS uslubidagi «Orqaga» havolasi — ichki sahifalar uchun */
export function BackLink({ href = "/", label }: { href?: string; label?: string }) {
  const { t } = useI18n();
  const router = useRouter();
  return (
    <Link
      href={href}
      className="mb-3 inline-flex items-center gap-1 text-[15px] font-medium text-[#0f4c45] active:opacity-60"
      onClick={(e) => {
        if (typeof window !== "undefined" && window.history.length > 1) {
          e.preventDefault();
          router.back();
        }
      }}
    >
      <svg width="12" height="16" viewBox="0 0 12 16" fill="none" aria-hidden>
        <path d="M10 2 4 8l6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label ?? t("common.back")}
    </Link>
  );
}

export function Header() {
  const { lang } = useI18n();
  const ru = lang === "ru";
  const [panel, setPanel] = useState<"menu" | "notifications" | null>(null);
  const closePanel = useCallback(() => setPanel(null), []);
  return (
    <>
      <header className="sticky top-0 z-40">
        <div className="frosted safe-top border-b border-[#e5ebe8] shadow-[0_4px_16px_rgba(24,62,49,0.035)]">
          <div className="mx-auto grid h-[68px] max-w-3xl grid-cols-[48px_1fr_48px] items-center gap-2 px-4 sm:px-6">
            <button type="button" onClick={() => setPanel("menu")} aria-label={ru ? "Открыть меню" : "Menyuni ochish"} aria-haspopup="dialog" aria-expanded={panel === "menu"}
              className="grid h-11 w-11 place-items-center rounded-2xl border border-[#e5ede9] bg-white text-[#244b3e] transition hover:bg-[#eef6f1] active:scale-95"><Icon name="menu" size={22}/></button>
            <Link href="/" className="mx-auto flex max-w-full items-center justify-center active:opacity-70" aria-label="Mening Mahallam"><LogoInline height={32}/></Link>
            <button type="button" onClick={() => setPanel("notifications")} aria-label={ru ? "Уведомления" : "Bildirishnomalar"} aria-haspopup="dialog" aria-expanded={panel === "notifications"}
              className="grid h-11 w-11 place-items-center rounded-2xl border border-[#e5ede9] bg-white text-[#244b3e] transition hover:bg-[#eef6f1] active:scale-95"><Icon name="bell" size={21}/></button>
          </div>
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 pb-2.5 sm:px-6"><MahallaPicker /><LangSwitch /></div>
        </div>
      </header>
      <HeaderPanels panel={panel} onClose={closePanel}/>
    </>
  );
}

/* SF Symbols uslubidagi chiziqli ikonkalar */
const ICONS = {
  home: (
    <path d="M4 10.8 12 4l8 6.8V19a1.5 1.5 0 0 1-1.5 1.5h-4.2V15h-4.6v5.5H5.5A1.5 1.5 0 0 1 4 19v-8.2Z" />
  ),
  services: (
    <>
      <rect x="4" y="4.5" width="7" height="7" rx="2" />
      <rect x="13" y="4.5" width="7" height="7" rx="2" />
      <rect x="4" y="13.5" width="7" height="7" rx="2" />
      <rect x="13" y="13.5" width="7" height="7" rx="2" />
    </>
  ),
  map: (
    <>
      <path d="M9 5 3.8 7v12L9 17l6 2 5.2-2V5L15 7 9 5Z" />
      <path d="M9 5v12M15 7v12" />
    </>
  ),
  chat: (
    <path d="M20 11.8c0 3.9-3.6 7-8 7a9.6 9.6 0 0 1-2.8-.4L5 20l1.3-3A6.7 6.7 0 0 1 4 11.8c0-3.9 3.6-7 8-7s8 3.1 8 7Z" />
  ),
  profile: (
    <>
      <circle cx="12" cy="8.5" r="3.7" />
      <path d="M5 19.5c1.2-3.2 3.8-4.8 7-4.8s5.8 1.6 7 4.8" />
    </>
  ),
} as const;

type TabKey = keyof typeof ICONS;

const TABS: {
  href: string;
  key: "nav.home" | "nav.services" | "nav.map" | "nav.chat" | "nav.profile";
  icon: TabKey;
  match: string[];
}[] = [
  { href: "/", key: "nav.home", icon: "home", match: ["/", "/help", "/request"] },
  { href: "/services", key: "nav.services", icon: "services", match: ["/services"] },
  { href: "/map", key: "nav.map", icon: "map", match: ["/map"] },
  { href: "/chat", key: "nav.chat", icon: "chat", match: ["/chat"] },
  { href: "/profile", key: "nav.profile", icon: "profile", match: ["/profile", "/cabinet"] },
];

export function BottomNav() {
  const { t } = useI18n();
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-3xl" aria-label="Tabs">
      <div className="frosted safe-bottom border-t-[0.5px] border-[#3c3c43]/13">
        <ul className="grid grid-cols-5">
          {TABS.map((tab) => {
            const active = tab.match.some((p) =>
              p === "/" ? pathname === "/" : pathname.startsWith(p),
            );
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[58px] flex-col items-center justify-center gap-[3px] px-1 pb-1.5 pt-1.5 text-[11px] font-medium transition active:opacity-70 ${
                    active ? "text-brand-600" : "text-[#8e8e93]"
                  }`}
                >
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={active ? 2.4 : 1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    {ICONS[tab.icon]}
                  </svg>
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
      <Onboarding />
      <Header />
      <main
        className="min-w-0 flex-1 px-4 pt-5 sm:px-6"
        style={{ paddingBottom: "calc(96px + env(safe-area-inset-bottom, 0px))" }}
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}

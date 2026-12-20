"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useCallback, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { LogoInline } from "./Logo";
import { Onboarding } from "./Onboarding";
import { Icon } from "./Icon";
import { HeaderPanels } from "./HeaderPanels";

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
        <div className="safe-top bg-[#f2f2f7]">
          <div className="mx-auto grid h-[68px] max-w-3xl grid-cols-[48px_1fr_48px] items-center gap-2 px-4 sm:px-6">
            <button type="button" onClick={() => setPanel("menu")} aria-label={ru ? "Открыть меню" : "Menyuni ochish"} aria-haspopup="dialog" aria-expanded={panel === "menu"}
              className="grid h-12 w-12 place-items-center rounded-2xl border border-[#e1e5e3] bg-transparent text-[#244b3e] transition hover:bg-[#eef6f1] active:scale-95"><Icon name="menu" size={22}/></button>
            <Link href="/" className="mx-auto flex max-w-full items-center justify-center active:opacity-70" aria-label="Mening Mahallam"><LogoInline height={32}/></Link>
            <button type="button" onClick={() => setPanel("notifications")} aria-label={ru ? "Уведомления" : "Bildirishnomalar"} aria-haspopup="dialog" aria-expanded={panel === "notifications"}
              className="grid h-12 w-12 place-items-center rounded-2xl border border-[#e1e5e3] bg-transparent text-[#244b3e] transition hover:bg-[#eef6f1] active:scale-95"><Icon name="bell" size={21}/></button>
          </div>
        </div>
      </header>
      <HeaderPanels panel={panel} onClose={closePanel}/>
    </>
  );
}

type TabKey = "home" | "apps" | "map" | "chat" | "person";

const TABS: {
  href: string;
  key: "nav.home" | "nav.services" | "nav.map" | "nav.chat" | "nav.profile";
  icon: TabKey;
  match: string[];
}[] = [
  { href: "/", key: "nav.home", icon: "home", match: ["/", "/help", "/request"] },
  { href: "/services", key: "nav.services", icon: "apps", match: ["/services"] },
  { href: "/map", key: "nav.map", icon: "map", match: ["/map"] },
  { href: "/chat", key: "nav.chat", icon: "chat", match: ["/chat"] },
  { href: "/profile", key: "nav.profile", icon: "person", match: ["/profile", "/cabinet"] },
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
                  className={`flex min-h-[58px] flex-col items-center justify-center gap-[1px] px-1 pb-1.5 pt-1.5 text-[11px] font-medium transition active:opacity-70 ${
                    active ? "text-brand-600" : "text-[#8e8e93]"
                  }`}
                >
                  <span className={`grid h-[30px] w-[46px] place-items-center rounded-full transition ${active ? "bg-[#deeee5]" : ""}`}>
                    <Icon name={tab.icon} size={23} strokeWidth={active ? 2.2 : 1.8} />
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

export function Shell({ children, showBottomNav = true }: { children: React.ReactNode; showBottomNav?: boolean }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col">
      <Onboarding />
      <Header />
      <main
        className="min-w-0 flex-1 px-4 pt-5 sm:px-6"
        style={{ paddingBottom: showBottomNav ? "calc(96px + env(safe-area-inset-bottom, 0px))" : "calc(24px + env(safe-area-inset-bottom, 0px))" }}
      >
        {children}
      </main>
      {showBottomNav && <BottomNav />}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useCallback, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { LogoInline } from "./Logo";
import { Onboarding } from "./Onboarding";
import { Icon } from "./Icon";
import { HeaderPanels } from "./HeaderPanels";
import { useCommunityUnread } from "@/lib/community-notifications";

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
  const unread = useCommunityUnread();
  const closePanel = useCallback(() => setPanel(null), []);
  return (
    <>
      <header className="sticky top-0 z-40">
        <div className="safe-top bg-white">
          <div className="mx-auto grid h-[68px] max-w-3xl grid-cols-[48px_1fr_48px] items-center gap-2 px-4 sm:px-6">
            <button type="button" onClick={() => setPanel("menu")} aria-label={ru ? "Открыть меню" : "Menyuni ochish"} aria-haspopup="dialog" aria-expanded={panel === "menu"}
              className="grid h-12 w-12 place-items-center rounded-2xl border border-[#e1e5e3] bg-transparent text-[#244b3e] transition hover:bg-[#eef6f1] active:scale-95"><Icon name="menu" size={22}/></button>
            <Link href="/" className="mx-auto flex max-w-full items-center justify-center active:opacity-70" aria-label="Mening Mahallam"><LogoInline height={32}/></Link>
            <button type="button" onClick={() => setPanel("notifications")} aria-label={ru ? "Уведомления" : "Bildirishnomalar"} aria-haspopup="dialog" aria-expanded={panel === "notifications"}
              className="relative grid h-12 w-12 place-items-center rounded-2xl border border-[#e1e5e3] bg-transparent text-[#244b3e] transition hover:bg-[#eef6f1] active:scale-95"><Icon name="bell" size={21}/>{unread.count > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-[#0071bc]" aria-label={ru ? `Непрочитанных: ${unread.count}` : `O‘qilmagan: ${unread.count}`}/>}</button>
          </div>
        </div>
      </header>
      <HeaderPanels panel={panel} onClose={closePanel} unread={unread.count} groupUnread={unread.group} directUnread={unread.direct}/>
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
  const unread = useCommunityUnread();
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[600px] px-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] sm:px-5" aria-label="Asosiy navigatsiya">
      <div className="pointer-events-auto rounded-full border border-white/90 bg-[#e8f2f7]/90 p-1.5 shadow-[0_8px_30px_rgba(0,71,112,0.15),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl">
        <ul className="grid grid-cols-5 items-center gap-0.5">
          {TABS.map((tab) => {
            const active = tab.match.some((p) =>
              p === "/" ? pathname === "/" : pathname.startsWith(p),
            );
            const featured = tab.href === "/map";
            return (
              <li key={tab.href} className="min-w-0">
                <Link
                  href={tab.href}
                  aria-label={t(tab.key)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[10px] font-semibold leading-tight transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071bc] active:scale-95 ${
                    featured
                      ? `mx-auto h-[64px] w-[64px] text-white shadow-[0_4px_12px_rgba(0,113,188,0.25)] ${active ? "bg-[#005f9f] ring-2 ring-white" : "bg-[#0071bc] hover:bg-[#005f9f]"}`
                      : active
                        ? "bg-white text-[#0071bc] shadow-sm"
                        : "text-[#31596d] hover:bg-white/55 hover:text-[#0071bc]"
                  }`}
                >
                  <span className="relative"><Icon name={tab.icon} size={featured ? 26 : 23} strokeWidth={active ? 2.2 : 1.8} />{tab.href === "/chat" && unread.count > 0 && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#0071bc] ring-2 ring-white" />}</span>
                  <span>{t(tab.key)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

export function Shell({ children, showBottomNav = true, showHeader = true }: { children: React.ReactNode; showBottomNav?: boolean; showHeader?: boolean }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col">
      <Onboarding />
      {showHeader && <Header />}
      <main
        className="min-w-0 flex-1 px-4 pt-5 sm:px-6"
        style={{ paddingTop: showHeader ? undefined : "calc(20px + env(safe-area-inset-top, 0px))", paddingBottom: showBottomNav ? "calc(112px + env(safe-area-inset-bottom, 0px))" : "calc(24px + env(safe-area-inset-bottom, 0px))" }}
      >
        {children}
      </main>
      {showBottomNav && <BottomNav />}
    </div>
  );
}

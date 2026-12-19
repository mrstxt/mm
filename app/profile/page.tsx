"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n, bi, type Lang } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { SERVICES } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";

function GroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-2 px-4 text-[13px] font-semibold uppercase tracking-[0.04em] text-[#3c3c43]/55">
      {children}
    </h2>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="mb-6 overflow-hidden rounded-xl bg-white"
      style={{ boxShadow: "0 1px 2px rgba(0,0,0,.04), 0 6px 24px -16px rgba(0,0,0,.18)", border: "0.5px solid rgba(60,60,67,.12)" }}
    >
      {children}
    </div>
  );
}

function Chevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="shrink-0 text-[#3c3c43]/30">
      <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProfilePage() {
  const { t, lang, setLang } = useI18n();
  const { plan, requests, addresses, addAddress, bigText, setBigText, mahalla } = useApp();
  const { user, isTG, tg } = useTelegram();
  const [addr, setAddr] = useState("");
  const [saved, setSaved] = useState(false);

  return (
    <Shell>
      {/* Foydalanuvchi kartochkasi — iOS profil boshi */}
      <div className="card mb-6 flex items-center gap-4 p-4">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-white"
          style={{ background: "linear-gradient(135deg,#0071bc,#29abe2)" }}
        >
          {user?.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.photo_url} alt="" className="h-16 w-16 rounded-full" />
          ) : (
            <Mark size={38} />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[19px] font-semibold tracking-[-0.02em] text-[#1c1c1e]">
            {user?.first_name ?? t("profile.guest")}
          </p>
          <p className="truncate text-[14px] text-[#3c3c43]/55">
            {bi(mahalla.name, lang)} ·{" "}
            {isTG ? t("profile.telegramUser") : "Demo rejim"}
          </p>
        </div>
      </div>

      {/* Tezkor amallar — sahifa boshida */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link href="/request" className="btn-primary w-full" onClick={() => haptic(tg)}>
          📝 {t("home.testRequest")}
        </Link>
        <Link href="/chat" className="btn-ghost w-full" onClick={() => haptic(tg)}>
          💬 {t("home.openChat")}
        </Link>
      </div>

      {/* Rejam */}
      <GroupTitle>
        {t("profile.plan")} · {plan.length}
      </GroupTitle>
      <Group>
        {plan.length === 0 ? (
          <p className="px-4 py-5 text-center text-[15px] text-[#3c3c43]/45">
            {t("profile.emptyPlan")}
          </p>
        ) : (
          plan.map((id, i) => {
            const s = SERVICES.find((x) => x.id === id);
            if (!s) return null;
            return (
              <Link
                key={id}
                href={`/services/${s.id}`}
                className={`flex items-center gap-3 px-4 py-3.5 transition active:bg-black/[.03] ${
                  i > 0 ? "border-t border-[#3c3c43]/10" : ""
                }`}
              >
                <span className="flex-1 text-[15px] font-medium tracking-[-0.01em] text-[#1c1c1e]">
                  {bi(s.name, lang)}
                </span>
                <Chevron />
              </Link>
            );
          })
        )}
        <Link
          href="/request"
          className="flex items-center gap-3 border-t border-[#3c3c43]/10 px-4 py-3.5 text-[15px] font-medium text-[#0071bc] transition active:bg-black/[.03]"
        >
          ＋ {t("home.testRequest")}
        </Link>
      </Group>

      {/* Arizalar */}
      <GroupTitle>{t("profile.requests")}</GroupTitle>
      <Group>
        {requests.length === 0 ? (
          <p className="px-4 py-5 text-center text-[15px] text-[#3c3c43]/45">
            {t("profile.emptyRequests")}
          </p>
        ) : (
          requests.map((r, i) => (
            <div
              key={r.id}
              className={`px-4 py-3.5 ${i > 0 ? "border-t border-[#3c3c43]/10" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[15px] font-semibold text-[#0071bc]">{r.number}</span>
                <span className="text-[12px] text-[#3c3c43]/45">{r.date.slice(0, 10)}</span>
              </div>
              <p className="mt-0.5 text-[14px] text-[#3c3c43]/75">{r.topic}</p>
              {r.note && (
                <p className="mt-0.5 text-[13px] text-[#3c3c43]/50">{r.note}</p>
              )}
            </div>
          ))
        )}
      </Group>

      {/* Manzillar */}
      <GroupTitle>{t("profile.addresses")}</GroupTitle>
      <Group>
        {addresses.map((a, i) => (
          <div
            key={a.id}
            className={`flex items-center gap-3 px-4 py-3.5 text-[16px] ${
              i > 0 ? "border-t border-[#3c3c43]/10" : ""
            }`}
          >
            <span aria-hidden className="text-[#0071bc]">📍</span>
            <span className="font-medium">{a.label}</span>
          </div>
        ))}
        <form
          className="flex gap-2 border-t border-[#3c3c43]/10 p-2.5"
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
            className="ios-input flex-1"
          />
          <button className="btn-primary px-4 py-2.5 text-[14px]">
            {saved ? "✓" : t("common.save")}
          </button>
        </form>
      </Group>

      {/* Sozlamalar — iOS Settings uslubi */}
      <GroupTitle>{t("profile.settings")}</GroupTitle>
      <Group>
        <label className="flex cursor-pointer items-center justify-between px-4 py-3">
          <span className="flex items-center gap-3">
            <span className="flex h-[29px] w-[29px] items-center justify-center rounded-[7px] bg-[#0071bc] text-[15px] text-white">
              🔍
            </span>
            <span className="text-[16px] tracking-[-0.01em]">{t("profile.bigText")}</span>
          </span>
          <input
            type="checkbox"
            checked={bigText}
            onChange={(e) => setBigText(e.target.checked)}
            className="ios-switch"
            data-on={bigText}
            role="switch"
          />
        </label>
        <div className="flex items-center justify-between border-t border-[#3c3c43]/10 px-4 py-3">
          <span className="flex items-center gap-3">
            <span className="flex h-[29px] w-[29px] items-center justify-center rounded-[7px] bg-[#29abe2] text-[15px] text-white">
              🌐
            </span>
            <span className="text-[16px] tracking-[-0.01em]">{t("profile.language")}</span>
          </span>
          <div className="segmented" role="tablist">
            {(["uz", "ru"] as Lang[]).map((l) => (
              <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-[#3c3c43]/10 px-4 py-3">
          <span className="flex items-center gap-3">
            <span className="flex h-[29px] w-[29px] items-center justify-center rounded-[7px] bg-[#8e8e93] text-[15px] text-white">
              🎤
            </span>
            <span className="text-[16px] tracking-[-0.01em]">{t("profile.voice")}</span>
          </span>
          <span className="text-[15px] text-[#3c3c43]/40">{t("common.optional")}</span>
        </div>
      </Group>

      {/* Mahalla kabineti */}
      <GroupTitle>{t("profile.cabinet")}</GroupTitle>
      <Link
        href="/cabinet"
        className="card mb-6 flex items-center gap-3.5 p-4 active:opacity-80"
        style={{ background: "linear-gradient(135deg,#0071bc,#005f9e)", border: 0 }}
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white/15 backdrop-blur">
          <Mark size={28} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-semibold tracking-[-0.01em] text-white">
            🏛 {t("profile.cabinet")}
          </p>
          <p className="text-[13px] text-white/70">{t("profile.cabinetNote")}</p>
        </div>
        <span className="text-white/60">
          <Chevron />
        </span>
      </Link>

      <p className="text-center text-[11px] text-[#3c3c43]/40">{t("common.demo")}</p>
    </Shell>
  );
}

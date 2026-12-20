"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n, bi, type Lang } from "@/lib/i18n";
import { useApp, type TrustLevel } from "@/lib/store";
import { CATEGORIES, SERVICES, FAMILY } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";
import { Icon } from "@/components/Icon";
import { CAT_COLOR } from "@/lib/theme";

/* 5-rasm uslubidagi bo'lim sarlavhasi — oddiy kulrang matn */
function GroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-2 px-4 text-[15px] font-medium text-[#3c3c43]/50">
      {children}
    </h2>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  return <div className="card mb-6 overflow-hidden">{children}</div>;
}

function Chevron({ className = "text-[#3c3c43]/30" }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className={`shrink-0 ${className}`}>
      <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* 5-rasm qatori: tashqi ikonka + yorliq + o'ngda qiymat/chevron */
function Row({
  icon,
  label,
  value,
  href,
  onClick,
  children,
  last,
}: {
  icon: string;
  label: string;
  value?: string;
  href?: string;
  onClick?: () => void;
  children?: React.ReactNode;
  last?: boolean;
}) {
  const inner = (
    <>
      <span className="flex w-[26px] shrink-0 justify-center text-[#1c1c1e]" aria-hidden>
        <Icon name={icon} size={21} />
      </span>
      <span className="flex-1 text-[16px] tracking-[-0.01em] text-[#1c1c1e]">{label}</span>
      {value && <span className="text-[15px] text-[#3c3c43]/45">{value}</span>}
      {children}
      <Chevron />
    </>
  );
  const cls = `flex items-center gap-3 px-4 py-3.5 transition active:bg-black/[.03] ${
    last ? "" : "border-t border-[#3c3c43]/10"
  }`;
  return href ? (
    <Link href={href} className={cls} onClick={onClick}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export default function ProfilePage() {
  const { t, lang, setLang } = useI18n();
  const { plan, requests, addresses, addAddress, bigText, setBigText, mahalla, trust, setTrust, pro, setPro } = useApp();
  const { user, isTG, tg } = useTelegram();
  const [addr, setAddr] = useState("");
  const [saved, setSaved] = useState(false);
  /* 4.2 — 3 darajali kirish demo oqimi */
  const [smsSent, setSmsSent] = useState(false);
  const [phone, setPhone] = useState("+998 90 123 45 67");
  const [code, setCode] = useState("");
  const [docs, setDocs] = useState<string[]>([]);
  const [sentDocs, setSentDocs] = useState(false);

  return (
    <Shell>
      {/* 5-rasm: markazdagi sahifa sarlavhasi */}
      <h1 className="mb-4 text-center text-[17px] font-semibold tracking-[-0.01em] text-[#1c1c1e]">
        {t("nav.profile")}
      </h1>

      {/* Foydalanuvchi kartochkasi */}
      <div className="card mb-6 flex items-center gap-4 p-4">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-white"
          style={{ background: "linear-gradient(135deg,#0f4c45,#29abe2)" }}
        >
          {user?.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.photo_url} alt="" className="h-16 w-16 rounded-full" />
          ) : (
            <Mark size={38} />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[18px] font-bold tracking-[-0.02em] text-[#1c1c1e]">
            {user?.first_name ?? t("profile.guest")}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[14px] text-[#636366]">
            {bi(mahalla.name, lang)} · {isTG ? t("profile.telegramUser") : "Demo rejim"}
            <span
              className="badge"
              style={
                trust === "guest"
                  ? { background: "rgba(60,60,67,.1)", color: "#636366" }
                  : trust === "resident"
                    ? { background: "rgba(15,76,69,.1)", color: "#0f4c45" }
                    : { background: "rgba(217,119,6,.14)", color: "#b45309" }
              }
            >
              {trust === "guest"
                ? t("trust.guest")
                : trust === "resident"
                  ? t("trust.resident")
                  : trust === "executor_pending"
                    ? t("trust.checking")
                    : t("trust.verified")}
            </span>
          </p>
        </div>
      </div>

      {/* ——— Mening oilam — profilda eng tepada, tez kirish ——— */}
      <Link
        href="/profile/family"
        aria-label="family-card"
        className="card mb-6 flex items-center gap-3.5 p-4 active:opacity-80"
      >
        <span
          aria-hidden
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[17px] text-white"
          style={{ background: "linear-gradient(135deg,#e8758a,#b23f56)" }}
        >
          ♥
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-semibold tracking-[-0.01em] text-[#1c1c1e]">
            {t("family.title")}
          </span>
          <span className="block truncate text-[13px] text-[#3c3c43]/55">
            {FAMILY.length} {t("family.members")} · {t("family.saved")}
          </span>
        </span>
        <Chevron />
      </Link>

      {/* ——— Hisob ——— */}
      <GroupTitle>{t("profile.account")}</GroupTitle>

      <Group>
        <div className="flex items-center justify-between border-b border-[#3c3c43]/10 px-4 py-3">
          <span className="flex items-center gap-3">
            <span className="flex w-[26px] justify-center text-[#1c1c1e]" aria-hidden>
              <Icon name="list" size={21} />
            </span>
            <span className="text-[16px] tracking-[-0.01em] text-[#1c1c1e]">
              {t("profile.plan")} · {plan.length}
            </span>
          </span>
          <Link
            href="/request"
            className="text-[15px] font-semibold text-[#0f4c45] active:opacity-60"
            onClick={() => haptic(tg)}
          >
            {t("common.add")}
          </Link>
        </div>
        {plan.length === 0 ? (
          <p className="px-4 py-4 text-center text-[15px] text-[#3c3c43]/45">
            {t("profile.emptyPlan")}
          </p>
        ) : (
          plan.map((id) => {
            const s = SERVICES.find((x) => x.id === id);
            if (!s) return null;
            return (
              <Link
                key={id}
                href={`/services/${s.id}`}
                className="flex items-center gap-3 border-t border-[#3c3c43]/10 px-4 py-3.5 transition active:bg-black/[.03]"
              >
                <span
                  className="flex w-[26px] justify-center"
                  style={{ color: CAT_COLOR[s.cat].ink }}
                  aria-hidden
                >
                  <Icon name={CATEGORIES.find((c) => c.id === s.cat)?.icon ?? "info"} size={20} />
                </span>
                <span className="flex-1 truncate text-[15.5px] tracking-[-0.01em] text-[#1c1c1e]">
                  {bi(s.name, lang)}
                </span>
                <Chevron />
              </Link>
            );
          })
        )}
      </Group>

      {/* Arizalar */}
      <Group>
        <div className="border-b border-[#3c3c43]/10 px-4 py-3">
          <span className="flex items-center gap-3">
            <span className="flex w-[26px] justify-center text-[#1c1c1e]" aria-hidden>
              <Icon name="pencil" size={20} />
            </span>
            <span className="text-[16px] tracking-[-0.01em] text-[#1c1c1e]">
              {t("profile.requests")}
            </span>
          </span>
        </div>
        {requests.length === 0 ? (
          <p className="px-4 py-4 text-center text-[15px] text-[#3c3c43]/45">
            {t("profile.emptyRequests")}
          </p>
        ) : (
          requests.map((r) => (
            <div key={r.id} className="border-t border-[#3c3c43]/10 px-4 py-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[15px] font-semibold text-[#0f4c45]">{r.number}</span>
                <span className="text-[12px] text-[#3c3c43]/45">{r.date.slice(0, 10)}</span>
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 text-[14px] text-[#3c3c43]/75">
                <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: "#00a088" }} aria-hidden />
                {r.topic}
              </p>
              {r.note && (
                <p className="mt-0.5 text-[13px] text-[#3c3c43]/50">{r.note}</p>
              )}
            </div>
          ))
        )}
      </Group>

      {/* ——— Ijrochi bo'lish / ishonch darajasi (spec 4.2) ——— */}
      <GroupTitle>{t("profile.executor")}</GroupTitle>
      <Group>
        <div className="flex items-center gap-3 border-b border-[#3c3c43]/10 px-4 py-3.5">
          <span className="flex w-[26px] justify-center text-[#1c1c1e]" aria-hidden>
            <Icon name="person" size={21} />
          </span>
          <span className="flex-1 text-[16px] tracking-[-0.01em] text-[#1c1c1e]">
            {t("trust.title")}
          </span>
        </div>

        {/* 3 bosqichli ko'rsatkich */}
        <div className="flex gap-1.5 px-4 pt-3">
          {(["guest", "resident", "executor"] as const).map((lv, i) => {
            const order: TrustLevel[] = ["guest", "resident", "executor"];
            const currentIdx = order.indexOf(trust === "executor_pending" ? "executor" : trust);
            const done = i < currentIdx;
            const active = i === currentIdx;
            return (
              <span
                key={lv}
                className="flex flex-1 flex-col items-center gap-1.5 text-[11px] font-semibold"
                style={{ color: active || done ? "#0f4c45" : "#8e8e93" }}
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold"
                  style={
                    done || active
                      ? { background: "#0f4c45", color: "#fff" }
                      : { background: "rgba(60,60,67,.1)", color: "#8e8e93" }
                  }
                >
                  {done ? <Icon name="check" size={12} strokeWidth={3} /> : i + 1}
                </span>
                {lv === "guest" ? t("trust.guest") : lv === "resident" ? t("trust.resident") : t("trust.verifiedShort")}
              </span>
            );
          })}
        </div>

        {/* Har bir daraja uchun amallar */}
        <div className="px-4 py-3.5">
          {trust === "guest" && !smsSent && (
            <div className="space-y-2.5">
              <p className="text-[13px] leading-snug text-[#636366]">{t("trust.guestNote")}</p>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                className="ios-input"
                aria-label={t("trust.phone")}
              />
              <button
                className="btn-primary w-full"
                onClick={() => {
                  setSmsSent(true);
                  haptic(tg, "medium");
                }}
              >
                {t("trust.getSms")}
              </button>
            </div>
          )}

          {trust === "guest" && smsSent && (
            <div className="space-y-2.5">
              <p className="text-[13px] leading-snug text-[#636366]">
                {t("trust.smsSent")} <bdi className="font-mono">{phone}</bdi> — {t("trust.demoCode")} <b className="font-mono">1234</b>
              </p>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                inputMode="numeric"
                maxLength={4}
                placeholder="1234"
                className="ios-input text-center font-mono"
                aria-label={t("trust.code")}
              />
              <div className="grid grid-cols-2 gap-2">
                <button className="btn-ghost" onClick={() => setSmsSent(false)}>
                  {t("common.back")}
                </button>
                <button
                  className="btn-primary"
                  disabled={code.length < 4}
                  onClick={() => {
                    setTrust("resident");
                    haptic(tg, "medium");
                  }}
                >
                  {t("trust.confirm")}
                </button>
              </div>
            </div>
          )}

          {trust === "resident" && (
            <div className="space-y-2.5">
              <p className="text-[13px] leading-snug text-[#636366]">{t("trust.residentNote")}</p>
              {(["pasport", "selfi", "diploma"] as const).map((d) => {
                const on = docs.includes(d);
                return (
                  <button
                    key={d}
                    className="flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-3.5 text-left text-[14px] font-medium transition"
                    style={{
                      borderColor: on ? "#0f4c45" : "rgba(60,60,67,.12)",
                      background: on ? "rgba(15,76,69,.06)" : "#fff",
                      color: on ? "#0f4c45" : "#1c1c1e",
                    }}
                    onClick={() =>
                      setDocs((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]))
                    }
                  >
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full"
                      style={{
                        background: on ? "#0f4c45" : "rgba(60,60,67,.1)",
                        color: on ? "#fff" : "#8e8e93",
                      }}
                      aria-hidden
                    >
                      <Icon name={on ? "check" : "plus"} size={13} strokeWidth={2.6} />
                    </span>
                    {d === "pasport" ? t("trust.docPassport") : d === "selfi" ? t("trust.docSelfi") : t("trust.docDiploma")}
                  </button>
                );
              })}
              <button
                className="btn-primary w-full"
                disabled={docs.length < 3 || sentDocs}
                onClick={() => {
                  setSentDocs(true);
                  setTrust("executor_pending");
                  haptic(tg, "medium");
                }}
              >
                {sentDocs ? t("trust.checking") : t("trust.sendDocs")}
              </button>
            </div>
          )}

          {trust === "executor_pending" && (
            <div className="flex items-start gap-2.5 rounded-xl px-3 py-2.5" style={{ background: "rgba(217,119,6,.1)" }}>
              <span className="mt-0.5 shrink-0" style={{ color: "#b45309" }} aria-hidden>
                <Icon name="clock" size={16} />
              </span>
              <p className="text-[13px] leading-snug" style={{ color: "#92400e" }}>
                <b>{t("trust.checking")}</b> — {t("trust.checkingNote")}
              </p>
            </div>
          )}

          {trust === "executor" && (
            <div className="flex items-center gap-2.5 rounded-xl px-3 py-2.5" style={{ background: "rgba(22,163,74,.1)" }}>
              <span className="shrink-0" style={{ color: "#16a34a" }} aria-hidden>
                <Icon name="check" size={16} strokeWidth={2.6} />
              </span>
              <p className="text-[13px] font-medium" style={{ color: "#15803d" }}>
                {t("trust.verifiedNote")}
              </p>
            </div>
          )}
        </div>
      </Group>

      {/* ——— PRO tarif (monetizatsiya, spec 4.3) ——— */}
      <div
        className="card mb-6 overflow-hidden"
        style={{ border: "1px solid rgba(217,119,6,.35)", background: "linear-gradient(180deg,#fffaf0 0%,#ffffff 55%)" }}
      >
        <div className="flex items-center gap-3 px-4 pt-4">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
            style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)", boxShadow: "0 4px 14px -4px rgba(217,119,6,.5)" }}
            aria-hidden
          >
            <Icon name="chart" size={22} />
          </span>
          <div className="flex-1">
            <p className="flex items-center gap-2 text-[16px] font-bold tracking-[-0.01em] text-[#1c1c1e]">
              {t("pro.title")}
              <span className="badge" style={{ background: "#d97706", color: "#fff" }}>PRO</span>
            </p>
            <p className="text-[13px] text-[#636366]">{t("pro.price")}</p>
          </div>
        </div>
        <ul className="space-y-1.5 px-4 py-3 text-[14px] text-[#636366]">
          {(["pro.f1", "pro.f2", "pro.f3"] as const).map((k) => (
            <li key={k} className="flex items-start gap-2">
              <span className="mt-0.5" style={{ color: "#d97706" }} aria-hidden>
                <Icon name="check" size={14} strokeWidth={2.6} />
              </span>
              {t(k)}
            </li>
          ))}
        </ul>
        <div className="px-4 pb-4">
          <button
            className={pro ? "btn-aqua w-full" : "btn-primary w-full"}
            disabled={pro}
            onClick={() => {
              setPro(true);
              haptic(tg, "medium");
            }}
          >
            {pro ? (
              <span className="inline-flex items-center gap-1.5">
                <Icon name="check" size={16} /> {t("pro.active")}
              </span>
            ) : (
              t("pro.cta")
            )}
          </button>
        </div>
      </div>

      {/* ——— Eko bonuslar (spec 4.3) ——— */}
      <GroupTitle>{t("eco.title")}</GroupTitle>
      <div className="card mb-6 p-4">
        <div className="flex items-center gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            style={{ background: "rgba(22,163,74,.12)", color: "#16a34a" }}
            aria-hidden
          >
            <Icon name="hand-heart" size={22} />
          </span>
          <div className="flex-1">
            <p className="text-[16px] font-bold tracking-[-0.01em] text-[#1c1c1e]">{t("eco.bonus")}</p>
            <p className="text-[13px] text-[#636366]">{t("eco.how")}</p>
          </div>
          <span className="badge" style={{ background: "rgba(22,163,74,.12)", color: "#16a34a" }}>
            {t("eco.points")}
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#3c3c43]/10">
          <div className="h-full rounded-full" style={{ width: "62%", background: "linear-gradient(90deg,#22c55e,#16a34a)" }} />
        </div>
        <p className="mt-1.5 text-[12px] text-[#636366]">{t("eco.next")}</p>
      </div>

      {/* Manzillar */}
      <Group>
        <div className="flex items-center gap-3 border-b border-[#3c3c43]/10 px-4 py-3.5">
          <span className="flex w-[26px] justify-center text-[#1c1c1e]" aria-hidden>
            <Icon name="pin" size={20} />
          </span>
          <span className="flex-1 text-[16px] tracking-[-0.01em] text-[#1c1c1e]">
            {t("profile.addresses")}
          </span>
        </div>
        {addresses.map((a) => (
          <div key={a.id} className="flex items-center gap-3 border-t border-[#3c3c43]/10 px-4 py-3.5">
            <span className="w-[26px]" aria-hidden />
            <span className="flex-1 text-[15.5px] font-medium text-[#1c1c1e]">{a.label}</span>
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
            {saved ? <Icon name="check" size={16} strokeWidth={2.6} /> : t("common.save")}
          </button>
        </form>
      </Group>

      {/* ——— Sozlamalar ——— */}
      <GroupTitle>{t("profile.settings")}</GroupTitle>
      <Group>
        <label className="flex cursor-pointer items-center gap-3 border-b border-[#3c3c43]/10 px-4 py-3.5">
          <span className="flex w-[26px] justify-center text-[#1c1c1e]" aria-hidden>
            <Icon name="list" size={21} />
          </span>
          <span className="flex-1 text-[16px] tracking-[-0.01em] text-[#1c1c1e]">
            {t("profile.bigText")}
          </span>
          <input
            type="checkbox"
            checked={bigText}
            onChange={(e) => setBigText(e.target.checked)}
            className="ios-switch shrink-0"
            data-on={bigText}
            role="switch"
          />
        </label>
        <div className="flex items-center gap-3 border-b border-[#3c3c43]/10 px-4 py-3">
          <span className="flex w-[26px] justify-center text-[#1c1c1e]" aria-hidden>
            <Icon name="globe" size={21} />
          </span>
          <span className="flex-1 text-[16px] tracking-[-0.01em] text-[#1c1c1e]">
            {t("profile.language")}
          </span>
          <div className="segmented" role="tablist">
            {(["uz", "ru"] as Lang[]).map((l) => (
              <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <span className="flex w-[26px] justify-center text-[#1c1c1e]" aria-hidden>
            <Icon name="mic" size={21} />
          </span>
          <span className="flex-1 text-[16px] tracking-[-0.01em] text-[#1c1c1e]">
            {t("profile.voice")}
          </span>
          <span className="text-[15px] text-[#3c3c43]/40">{t("common.optional")}</span>
          <Chevron />
        </div>
      </Group>

      {/* ——— Yordam ——— */}
      <GroupTitle>{t("profile.support")}</GroupTitle>

      <Link
        href="/cabinet"
        className="card mb-3 flex items-center gap-3.5 p-4 active:opacity-80"
        style={{ background: "linear-gradient(135deg,#0f4c45,#0b3b35)", border: 0 }}
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
          <Mark size={28} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-semibold tracking-[-0.01em] text-white">
            <span className="inline-flex items-center gap-2"><Icon name="landmark" size={17} /> {t("profile.cabinet")}</span>
          </p>
          <p className="text-[13px] text-white/70">{t("profile.cabinetNote")}</p>
        </div>
        <Chevron className="text-white" />
      </Link>

      <Group>
        <Row icon="walk" label={t("profile.help")} href="/help" last />
      </Group>

      <p className="text-center text-[11px] text-[#3c3c43]/40">{t("common.demo")}</p>
    </Shell>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/lib/i18n";
import { Icon } from "./Icon";
import { Mark } from "./Logo";
import { haptic, useTelegram } from "@/lib/telegram";

const KEY = "mm.onboarded";

const SLIDES = [
  {
    icon: "pin",
    title: "ob.1.title" as const,
    sub: "ob.1.sub" as const,
    bg: "linear-gradient(135deg,#eef6f4 0%,#d8ece8 100%)",
    ink: "#0f4c45",
  },
  {
    icon: "chart",
    title: "ob.2.title" as const,
    sub: "ob.2.sub" as const,
    bg: "linear-gradient(135deg,#fff8ec 0%,#fdeecf 100%)",
    ink: "#d97706",
  },
  {
    icon: "lock",
    title: "ob.3.title" as const,
    sub: "ob.3.sub" as const,
    bg: "linear-gradient(135deg,#eef4fb 0%,#dceafc 100%)",
    ink: "#007aff",
  },
];

/* MASTER TASK 3.4 — birinchi kirishdagi 3 slaydli onboarding */
export function Onboarding() {
  const { t } = useI18n();
  const { tg } = useTelegram();
  const [idx, setIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      if (!localStorage.getItem(KEY)) setIdx(0);
    } catch {
      /* ignore */
    }
  }, []);

  const finish = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* ignore */
    }
    setIdx(null);
  };

  if (!mounted || idx === null || typeof document === "undefined") return null;

  const slide = SLIDES[idx];
  const last = idx === SLIDES.length - 1;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex flex-col"
      style={{ background: "#f2f2f7" }}
      role="dialog"
      aria-modal="true"
      aria-label={t(slide.title)}
    >
      {/* O'tkazib yuborish — doim yuqorida */}
      <div className="flex justify-end px-4 pt-4 safe-top">
        <button
          className="min-h-12 rounded-full px-3 py-2 text-[15px] font-medium text-[#636366] transition active:opacity-60"
          onClick={finish}
        >
          {t("ob.skip")}
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <div
          className="mb-7 flex h-32 w-32 items-center justify-center rounded-[28px]"
          style={{ background: slide.bg, boxShadow: "0 20px 50px -30px rgba(0,0,0,.35)" }}
          aria-hidden
        >
          <span style={{ color: slide.ink }}>
            <Icon name={slide.icon} size={56} />
          </span>
        </div>
        <div className="mb-3 flex items-center gap-2">
          <Mark size={22} />
          <span className="text-[13px] font-bold tracking-[0.08em] text-[#636366]">MENING MAHALLAM</span>
        </div>
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#1c1c1e]">
          {t(slide.title)}
        </h1>
        <p className="mt-2.5 max-w-[19rem] text-[15px] leading-relaxed text-[#636366]">
          {t(slide.sub)}
        </p>
      </div>

      {/* Nuqtalar + harakat tugmasi */}
      <div className="px-6 pb-8 safe-bottom">
        <div className="mb-5 flex justify-center gap-2" aria-hidden>
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className="h-2 rounded-full transition-all"
              style={{
                width: i === idx ? 22 : 8,
                background: i === idx ? "var(--brand-primary)" : "rgba(60,60,67,.2)",
              }}
            />
          ))}
        </div>
        <button
          className="btn-primary w-full"
          onClick={() => {
            haptic(tg);
            if (last) finish();
            else setIdx(idx + 1);
          }}
        >
          {last ? t("ob.start") : t("ob.next")}
        </button>
      </div>
    </div>,
    document.body,
  );
}

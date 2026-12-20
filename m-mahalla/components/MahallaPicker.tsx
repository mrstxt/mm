"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n, bi } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import type { Mahalla } from "@/lib/data";
import { useData } from "@/lib/open-data";
import { Icon } from "./Icon";

export function MahallaPicker() {
  const { t, lang } = useI18n();
  const { mahalla, setMahalla } = useApp();
  const [open, setOpen] = useState(false);
  const { data: mahallas, loading, error } = useData<Mahalla[]>("/data/mahallas.json", []);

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
            {loading && <p className="px-2 pb-3 text-sm text-[#636366]" role="status">{lang === "ru" ? "Загрузка…" : "Yuklanmoqda…"}</p>}
            {error && <p className="px-2 pb-3 text-sm text-red-700" role="alert">{lang === "ru" ? "Не удалось загрузить махалли." : "Mahallalarni yuklab bo‘lmadi."}</p>}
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
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost mt-3 w-full">{t("common.close")}</button>
          </div>
        </div>
      ) : null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        type="button"
        className="flex min-h-[58px] w-full items-center gap-3 border-b border-[#3c3c43]/10 px-4 py-3.5 text-left transition active:bg-black/[.03]"
        aria-label={t("home.chooseMahalla")}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className="flex w-[26px] shrink-0 justify-center text-[#1c1c1e]" aria-hidden><Icon name="pin" size={21} /></span>
        <span className="min-w-0 flex-1 text-[16px] text-[#1c1c1e]">{t("home.mahalla")}</span>
        <span className="max-w-[45%] truncate text-right text-[15px] text-[#636366]">{bi(mahalla.name, lang)}</span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="shrink-0 text-[#3c3c43]/30"><path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {open && typeof document !== "undefined"
        ? createPortal(sheet, document.body)
        : null}
    </>
  );
}


"use client";

import { useEffect, useState } from "react";

/* Telegram Mini App SDK bilan ishlash.
   Telegram ichida bo'lsa — kengaytiriladi, tema ranglari olinadi.
   Tashqarida (oddiy brauzer) — hech narsa qilmaydi, ilova normal ishlaydi. */

type TG = any;

export function useTelegram(): { tg: TG | null; user: any | null; isTG: boolean } {
  const [tg, setTg] = useState<TG | null>(null);

  useEffect(() => {
    let tries = 0;
    const detect = () => {
      const w = window as any;
      if (w.Telegram?.WebApp) {
        const t = w.Telegram.WebApp;
        try {
          t.ready();
          t.expand();
          t.setHeaderColor?.("#f2f2f7");
          t.setBackgroundColor?.("#f2f2f7");
        } catch {}
        setTg(t);
      } else if (++tries < 20) {
        setTimeout(detect, 250);
      }
    };
    detect();
  }, []);

  const user = tg?.initDataUnsafe?.user ?? null;
  return { tg, user, isTG: !!tg?.initData };
}

export function haptic(tg: TG | null, style: "light" | "medium" | "rigid" = "light") {
  try {
    tg?.HapticFeedback?.impactOccurred?.(style);
  } catch {}
}

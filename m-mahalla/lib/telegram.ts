"use client";

import { useEffect, useState } from "react";

// initDataUnsafe is for display only; it must never be used for authorization.
type TelegramUser = { first_name?: string; last_name?: string; username?: string; photo_url?: string };
type TG = {
  initData?: string;
  initDataUnsafe?: { user?: TelegramUser };
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  HapticFeedback?: { impactOccurred: (style: "light" | "medium" | "rigid") => void };
};

declare global {
  interface Window { Telegram?: { WebApp?: TG } }
}

let initialized: TG | null = null;

export function useTelegram(): { tg: TG | null; user: TelegramUser | null; isTG: boolean } {
  const [tg, setTg] = useState<TG | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let tries = 0;
    const detect = () => {
      const app = window.Telegram?.WebApp;
      // The SDK can expose WebApp in ordinary browsers too; do not treat those as Telegram.
      if (app?.initData) {
        if (initialized !== app) {
          try { app.ready(); app.expand(); } catch { /* Older clients may not support every method. */ }
          try { app.setHeaderColor?.("#f2f2f7"); app.setBackgroundColor?.("#f2f2f7"); } catch { /* Colors are optional. */ }
          initialized = app;
        }
        setTg(app);
      } else if (++tries < 20) {
        timer = setTimeout(detect, 250);
      }
    };
    detect();
    return () => { if (timer) clearTimeout(timer); };
  }, []);

  return { tg, user: tg?.initDataUnsafe?.user ?? null, isTG: !!tg };
}

export function haptic(tg: TG | null, style: "light" | "medium" | "rigid" = "light") {
  try { tg?.HapticFeedback?.impactOccurred?.(style); } catch { /* Optional on desktop. */ }
}

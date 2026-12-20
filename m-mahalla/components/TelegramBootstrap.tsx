"use client";

import { useTelegram } from "@/lib/telegram";

// Initialize the Mini App on every route, including those with no Telegram-aware controls.
export function TelegramBootstrap() {
  useTelegram();
  return null;
}

"use client";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

type Settings = { vapidPublicKey: string | null; botUsername: string | null; telegramLinked: boolean };
const send = (body: object) => fetch("/api/community", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
function keyBytes(key: string): Uint8Array<ArrayBuffer> {
  const raw = atob((key + "=".repeat((4 - key.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  const array = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) array[i] = raw.charCodeAt(i);
  return array;
}

export function ChatNotificationSettings({ ru }: { ru: boolean }) {
  const [settings, setSettings] = useState<Settings | null>(null); const [pushOn, setPushOn] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [pairUrl, setPairUrl] = useState("");
  const refresh = useCallback(async () => {
    try { const response = await fetch("/api/community?mode=notification_settings", { cache: "no-store" }); if (!response.ok) throw new Error(); setSettings(await response.json()); } catch { /* Other chat features still work. */ }
  }, []);
  useEffect(() => {
    void refresh();
    const onVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);
  useEffect(() => {
    if (!settings?.vapidPublicKey || typeof navigator === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
    let active = true;
    navigator.serviceWorker.getRegistration("/").then(async registration => {
      const sub = await registration?.pushManager.getSubscription();
      if (sub) { const res = await send({ action: "push_subscribe", subscription: sub.toJSON() }); if (active && res.ok) setPushOn(true); }
    }).catch(() => {});
    return () => { active = false; };
  }, [settings?.vapidPublicKey]);
  async function togglePush() {
    if (!settings?.vapidPublicKey) { setError(ru ? "Push-уведомления ещё не настроены на сервере." : "Push bildirishnomalari serverda hali sozlanmagan."); return; }
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) { setError(ru ? "Этот браузер не поддерживает push. На iPhone откройте приложение с домашнего экрана." : "Bu brauzer push’ni qo‘llamaydi. iPhone’da ilovani bosh ekranga qo‘shib oching."); return; }
    setBusy(true); setError("");
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      let sub = await registration.pushManager.getSubscription();
      if (pushOn && sub) {
        const response = await send({ action: "push_unsubscribe", endpoint: sub.endpoint }); if (!response.ok) throw new Error();
        await sub.unsubscribe(); setPushOn(false);
      } else {
        if (await Notification.requestPermission() !== "granted") throw new Error();
        if (!sub) sub = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(settings.vapidPublicKey) });
        const response = await send({ action: "push_subscribe", subscription: sub.toJSON() }); if (!response.ok) throw new Error();
        setPushOn(true);
      }
    } catch { setError(ru ? "Не удалось изменить push-настройку. Проверьте разрешение браузера." : "Push sozlamasini o‘zgartirib bo‘lmadi. Brauzer ruxsatini tekshiring."); }
    finally { setBusy(false); }
  }
  async function telegram() {
    setBusy(true); setError(""); setPairUrl("");
    try {
      const response = await send({ action: settings?.telegramLinked ? "telegram_unlink" : "telegram_pair" });
      if (!response.ok) throw new Error();
      if (settings?.telegramLinked) await refresh();
      else { const data = await response.json(); setPairUrl(data.url); }
    } catch { setError(ru ? "Telegram-уведомления ещё не настроены на сервере." : "Telegram bildirishnomalari serverda hali sozlanmagan."); }
    finally { setBusy(false); }
  }
  return <details className="rounded-[22px] border border-[#e2eef4] bg-white p-4">
    <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 font-semibold text-[#17475f]"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#e6f4fa] text-[#0071bc]"><Icon name="bell" size={21}/></span>{ru ? "Настроить уведомления" : "Bildirishnomalarni sozlash"}<span className="ml-auto" aria-hidden>⌄</span></summary>
    <p className="mt-2 text-xs leading-5 text-[#68777c]">{ru ? "Разрешите уведомления на телефоне. На iPhone обычно требуется добавить сайт на домашний экран. В Telegram Mini App поддержка push зависит от приложения." : "Telefoningizda bildirishnomalarga ruxsat bering. iPhone’da saytni bosh ekranga qo‘shish talab qilinishi mumkin. Telegram Mini App’da push qo‘llab-quvvatlashi ilovaga bog‘liq."}</p>
    <div className="mt-3 grid gap-2 sm:grid-cols-2"><button type="button" onClick={togglePush} disabled={busy} className="min-h-12 rounded-xl bg-[#e6f4fa] px-3 text-sm font-semibold text-[#0071bc] disabled:opacity-50">{pushOn ? (ru ? "Выключить push" : "Push’ni o‘chirish") : (ru ? "Включить push" : "Push’ni yoqish")}</button><button type="button" onClick={telegram} disabled={busy} className="min-h-12 rounded-xl bg-[#e6f4fa] px-3 text-sm font-semibold text-[#0071bc] disabled:opacity-50">{settings?.telegramLinked ? (ru ? "Отключить Telegram" : "Telegram’ni uzish") : (ru ? "Подключить Telegram" : "Telegram’ni ulash")}</button></div>
    {pairUrl && <p className="mt-3 text-sm leading-6 text-[#4c6672]">{ru ? "Откройте бота и нажмите Start в течение 10 минут:" : "Botni ochib, 10 daqiqa ichida Start tugmasini bosing:"} <a href={pairUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0071bc] underline">{ru ? "Открыть бота" : "Botni ochish"}</a></p>}
    {settings?.telegramLinked && <p className="mt-2 text-xs font-medium text-[#087b55]">{ru ? "Telegram подключён" : "Telegram ulangan"}</p>}
    {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
  </details>;
}

import "server-only";
import * as webpush from "web-push";
import { isSafePushEndpoint } from "@/lib/push-validation";
import type { getSession } from "@/lib/auth/session";
import { groupNotificationRecipients, directNotificationRecipient, pushSubscriptions, deletePushSubscription, telegramChat } from "@/lib/db/notifications";

// Notification payloads intentionally omit names and message contents.
export async function notifyRecipients(ctx: NonNullable<Awaited<ReturnType<typeof getSession>>>, peer: string) {
  const { sql, me } = ctx;
  try {
    const receivers = peer === "group"
      ? await groupNotificationRecipients(sql, me.mahalla_id, me.id)
      : await directNotificationRecipient(sql, me.mahalla_id, peer, me.id);
    const vapidPublic = process.env.VAPID_PUBLIC_KEY, vapidPrivate = process.env.VAPID_PRIVATE_KEY;
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (vapidPublic && vapidPrivate) webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", vapidPublic, vapidPrivate);
    // Small pilot: do not fan out unbounded concurrent requests.
    for (const receiver of receivers) {
      const userId = receiver.id as string;
      if (vapidPublic && vapidPrivate) {
        const subs = await pushSubscriptions(sql, userId);
        for (const sub of subs) {
          if (!isSafePushEndpoint(sub.endpoint)) continue;
          try {
            await webpush.sendNotification({ endpoint: sub.endpoint as string, keys: { p256dh: sub.p256dh as string, auth: sub.auth as string } }, JSON.stringify({ title: "Mening Mahallam", body: peer === "group" ? "Mahalla guruhida yangi xabar" : "Sizga yangi xabar keldi", url: peer === "group" ? "/chat/community?open=group" : "/chat/community" }), { TTL: 3600, timeout: 5000 });
          } catch (error) {
            const status = (error as { statusCode?: number }).statusCode;
            if (status === 404 || status === 410) await deletePushSubscription(sql, sub.endpoint as string, userId);
          }
        }
      }
      if (botToken) {
        const [link] = await telegramChat(sql, userId);
        if (link) {
          try { await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: link.chat_id, text: peer === "group" ? "Mahalla guruhida yangi xabar bor. Ilovani ochib ko‘ring." : "Sizga yangi xabar keldi. Ilovani ochib ko‘ring." }), signal: AbortSignal.timeout(5000) }); } catch { /* A notification failure must not undo a sent message. */ }
        }
      }
    }
  } catch { /* A notification failure must not undo a sent message. */ }
}

import { createHash, randomBytes } from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import { notifyRecipients } from "@/lib/notification-delivery";
import { getSession } from "@/lib/auth/session";
import { output, validOrigin, jsonContent, parseJson, unavailable } from "@/lib/http/request";
import { isSafePushEndpoint, isPushKey } from "@/lib/push-validation";
import { validateMedia, MEDIA_LIMIT } from "@/lib/media-validation";
import { findPeople, groupUnread, directUnread, findMedia, findPeerForMessages, groupMessages, directMessages, joinCommunity, findPeerForRead, readGroupMessages, advanceGroupCursor, readDirectMessages, findPeerForMedia, insertMedia, findPeerForSend, insertMessage } from "@/lib/db/community";
import { telegramLinkStatus, savePushSubscription, unsubscribePush, clearPairingsForUser, savePairing, deleteTelegramLink, deletePairings } from "@/lib/db/notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const uuid = (value: string | null): value is string => !!value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export async function GET(req: NextRequest) {
  try {
    const ctx = await getSession(req); if (!ctx) return output({ error: "registration" }, 401);
    const { sql, me } = ctx;
    const mode = req.nextUrl.searchParams.get("mode") || "profile";
    if (mode === "profile") return output({ id: me.id, name: me.full_name, joined: me.community_consent });
    if (!me.community_consent) return output({ error: "consent" }, 403);
    if (mode === "notification_settings") {
      const [link] = await telegramLinkStatus(sql, me.id);
      const username = process.env.TELEGRAM_BOT_USERNAME || "";
      return output({ vapidPublicKey: process.env.VAPID_PUBLIC_KEY || null, botUsername: /^[A-Za-z0-9_]{5,32}$/.test(username) ? username : null, telegramLinked: !!link });
    }
    if (mode === "people") {
      const query = (req.nextUrl.searchParams.get("q") || "").trim();
      if (query.length > 80) return output({ error: "validation" }, 400);
      const people = await findPeople(sql, me.mahalla_id, me.id, me.id, me.mahalla_id, me.id, query);
      return output({ people });
    }
    if (mode === "unread") {
      const [count] = await groupUnread(sql, me.id);
      const [direct] = await directUnread(sql, me.mahalla_id, me.id, me.id);
      return output({ count: count.count + direct.count, group: count.count, direct: direct.count });
    }
    if (mode === "media") {
      const id = req.nextUrl.searchParams.get("id");
      if (!id || !/^\d{1,18}$/.test(id)) return output({ error: "validation" }, 400);
      const [media] = await findMedia(sql, id, me.mahalla_id, me.id, me.id);
      if (!media) return output({ error: "not_found" }, 404);
      return new NextResponse(new Uint8Array(Buffer.from(media.bytes as string, "base64")), { headers: { "Content-Type": media.mime as string, "Content-Disposition": "inline", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" } });
    }
    if (mode === "messages") {
      const peer = req.nextUrl.searchParams.get("peer");
      if (peer !== "group" && !uuid(peer)) return output({ error: "validation" }, 400);
      if (peer !== "group") {
        const [person] = await findPeerForMessages(sql, peer, me.mahalla_id, me.id);
        if (!person) return output({ error: "not_found" }, 404);
      }
      const messages = peer === "group"
        ? await groupMessages(sql, me.id, me.mahalla_id)
        : await directMessages(sql, me.id, me.mahalla_id, me.id, peer, peer, me.id);
      // A GET must not mark messages as read: opening a group explicitly does so below.
      return output({ messages: messages.reverse() });
    }
    return output({ error: "not_found" }, 404);
  } catch { return unavailable("community"); }
}

export async function POST(req: NextRequest) {
  if (!validOrigin(req)) return output({ error: "origin" }, 403);
  if (!jsonContent(req)) return output({ error: "format" }, 415);
  const maxBody = Math.ceil(MEDIA_LIMIT / 3) * 4 + 4096;
  const parsed = await parseJson(req, maxBody);
  if (!parsed.ok) return output({ error: parsed.reason }, parsed.reason === "size" ? 413 : 400);
  if (!parsed.value || typeof parsed.value !== "object") return output({ error: "format" }, 400);
  const body = parsed.value as Record<string, unknown>;
  try {
    const ctx = await getSession(req); if (!ctx) return output({ error: "registration" }, 401);
    const { sql, me, hash } = ctx;
    if (body.action === "join" && body.consent === true) {
      await joinCommunity(sql, hash);
      return output({ ok: true });
    }
    if (!me.community_consent) return output({ error: "consent" }, 403);
    if (body.action === "push_subscribe") {
      const sub = body.subscription as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null;
      if (!sub || !isSafePushEndpoint(sub.endpoint) || !isPushKey(sub.keys?.p256dh) || !isPushKey(sub.keys?.auth)) return output({ error: "validation" }, 400);
      await savePushSubscription(sql, sub.endpoint, me.id, sub.keys.p256dh, sub.keys.auth);
      return output({ ok: true });
    }
    if (body.action === "push_unsubscribe" && isSafePushEndpoint(body.endpoint)) {
      await unsubscribePush(sql, body.endpoint, me.id);
      return output({ ok: true });
    }
    if (body.action === "telegram_pair") {
      const username = process.env.TELEGRAM_BOT_USERNAME || "";
      if (!/^[A-Za-z0-9_]{5,32}$/.test(username) || !process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_WEBHOOK_SECRET) return output({ error: "not_configured" }, 503);
      const token = randomBytes(24).toString("base64url");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      await clearPairingsForUser(sql, me.id);
      await savePairing(sql, tokenHash, me.id);
      return output({ url: `https://t.me/${username}?start=${token}` });
    }
    if (body.action === "telegram_unlink") {
      await deleteTelegramLink(sql, me.id);
      await deletePairings(sql, me.id);
      return output({ ok: true });
    }
    if (body.action === "read_group") { body.action = "read"; body.peer = "group"; }
    if (body.action === "read" && typeof body.lastId === "string" && /^\d{1,18}$/.test(body.lastId) && typeof body.peer === "string") {
      const peer = body.peer;
      if (peer !== "group" && (!uuid(peer) || peer === me.id)) return output({ error: "validation" }, 400);
      if (peer !== "group") {
        const [person] = await findPeerForRead(sql, peer, me.mahalla_id);
        if (!person) return output({ error: "not_found" }, 404);
      }
      // Only mark the last 100 messages of this authorised conversation, never future messages.
      if (peer === "group") {
        await readGroupMessages(sql, me.id, me.mahalla_id, me.id, body.lastId);
        await advanceGroupCursor(sql, me.mahalla_id, body.lastId, hash);
      } else {
        await readDirectMessages(sql, me.id, me.mahalla_id, peer, me.id, body.lastId);
      }
      return output({ ok: true });
    }
    if (body.action === "send_media" && typeof body.peer === "string") {
      const peer = body.peer;
      const media = validateMedia(body.data, body.mime);
      if (!media || (peer !== "group" && (!uuid(peer) || peer === me.id))) return output({ error: "validation" }, 400);
      if (peer !== "group") {
        const [person] = await findPeerForMedia(sql, peer, me.mahalla_id);
        if (!person) return output({ error: "not_found" }, 404);
      }
      const recipient = peer === "group" ? null : peer;
      const encoded = media.bytes.toString("base64");
      await insertMedia(sql, me.mahalla_id, me.id, recipient, media.kind, media.kind, media.mime, encoded);
      after(() => notifyRecipients(ctx, peer));
      return output({ ok: true });
    }
    if (body.action === "send" && typeof body.text === "string" && typeof body.peer === "string") {
      const text = body.text.trim(), peer = body.peer;
      if (!text || text.length > 2000 || (peer !== "group" && (!uuid(peer) || peer === me.id))) return output({ error: "validation" }, 400);
      if (peer !== "group") {
        const [person] = await findPeerForSend(sql, peer, me.mahalla_id);
        if (!person) return output({ error: "not_found" }, 404);
      }
      const recipient = peer === "group" ? null : peer;
      await insertMessage(sql, me.mahalla_id, me.id, recipient, text);
      after(() => notifyRecipients(ctx, peer));
      return output({ ok: true });
    }
    return output({ error: "validation" }, 400);
  } catch { return unavailable("community"); }
}

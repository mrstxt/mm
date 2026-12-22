import "server-only";
import type { Db } from "./client";

export function groupNotificationRecipients(sql: Db, me_mahalla_id: string | null, me_id: string | null) {
  return sql`SELECT public_id::text AS id FROM mm_pilot_registrations WHERE mahalla_id = ${me_mahalla_id} AND community_consent = true AND public_id <> ${me_id}::uuid`;
}

export function directNotificationRecipient(sql: Db, me_mahalla_id: string | null, peer: string | null, me_id: string | null) {
  return sql`SELECT public_id::text AS id FROM mm_pilot_registrations WHERE mahalla_id = ${me_mahalla_id} AND community_consent = true AND public_id = ${peer}::uuid AND public_id <> ${me_id}::uuid`;
}

export function pushSubscriptions(sql: Db, userId: string | null) {
  return sql`SELECT endpoint, p256dh, auth FROM mm_push_subscriptions WHERE user_id = ${userId}::uuid`;
}

export function deletePushSubscription(sql: Db, sub_endpoint: string | null, userId: string | null) {
  return sql`DELETE FROM mm_push_subscriptions WHERE endpoint = ${sub_endpoint} AND user_id = ${userId}::uuid`;
}

export function telegramChat(sql: Db, userId: string | null) {
  return sql`SELECT chat_id FROM mm_telegram_links WHERE user_id = ${userId}::uuid`;
}

export function telegramLinkStatus(sql: Db, me_id: string | null) {
  return sql`SELECT 1 AS linked FROM mm_telegram_links WHERE user_id = ${me_id}::uuid`;
}

export function savePushSubscription(sql: Db, sub_endpoint: string | null, me_id: string | null, sub_keys_p256dh: string | null, sub_keys_auth: string | null) {
  return sql`INSERT INTO mm_push_subscriptions (endpoint, user_id, p256dh, auth) VALUES (${sub_endpoint}, ${me_id}::uuid, ${sub_keys_p256dh}, ${sub_keys_auth}) ON CONFLICT (endpoint) DO UPDATE SET user_id = EXCLUDED.user_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, updated_at = now()`;
}

export function unsubscribePush(sql: Db, body_endpoint: string | null, me_id: string | null) {
  return sql`DELETE FROM mm_push_subscriptions WHERE endpoint = ${body_endpoint} AND user_id = ${me_id}::uuid`;
}

export function clearPairingsForUser(sql: Db, me_id: string | null) {
  return sql`DELETE FROM mm_telegram_pairings WHERE user_id = ${me_id}::uuid OR expires_at < now()`;
}

export function savePairing(sql: Db, tokenHash: string | null, me_id: string | null) {
  return sql`INSERT INTO mm_telegram_pairings (token_hash, user_id, expires_at) VALUES (${tokenHash}, ${me_id}::uuid, now() + interval '10 minutes')`;
}

export function deleteTelegramLink(sql: Db, me_id: string | null) {
  return sql`DELETE FROM mm_telegram_links WHERE user_id = ${me_id}::uuid`;
}

export function deletePairings(sql: Db, me_id: string | null) {
  return sql`DELETE FROM mm_telegram_pairings WHERE user_id = ${me_id}::uuid`;
}

export function consumePairing(sql: Db, tokenHash: string, chatId: string) {
  return sql`WITH consumed AS (DELETE FROM mm_telegram_pairings WHERE token_hash = ${tokenHash} AND expires_at > now() RETURNING user_id)
    INSERT INTO mm_telegram_links (user_id, chat_id) SELECT user_id, ${chatId} FROM consumed
    ON CONFLICT (user_id) DO UPDATE SET chat_id = EXCLUDED.chat_id RETURNING user_id`;
}

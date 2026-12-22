import "server-only";
import type { Db } from "./client";

export function findPeople(sql: Db, me_mahalla_id: string | null, me_id: string | null, me_id2: string | null, me_mahalla_id2: string | null, me_id3: string | null, query: string | null) {
  return sql`SELECT p.public_id::text AS id, p.full_name AS name,
        (SELECT count(*)::int FROM mm_community_messages m WHERE m.mahalla_id = ${me_mahalla_id} AND m.sender_id = p.public_id AND m.recipient_id = ${me_id}::uuid AND NOT EXISTS (SELECT 1 FROM mm_community_reads r WHERE r.message_id = m.id AND r.reader_id = ${me_id2}::uuid)) AS unread
        FROM mm_pilot_registrations p WHERE p.mahalla_id = ${me_mahalla_id2} AND p.community_consent = true AND p.public_id <> ${me_id3}::uuid AND position(lower(${query}) in lower(p.full_name)) > 0 ORDER BY unread DESC, p.full_name, p.public_id LIMIT 50`;
}

export function groupUnread(sql: Db, me_id: string | null) {
  return sql`SELECT count(*)::int AS count FROM mm_community_messages m JOIN mm_pilot_registrations r ON r.public_id = ${me_id}::uuid WHERE m.mahalla_id = r.mahalla_id AND m.recipient_id IS NULL AND m.sender_id <> r.public_id AND m.id > r.group_seen`;
}

export function directUnread(sql: Db, me_mahalla_id: string | null, me_id: string | null, me_id2: string | null) {
  return sql`SELECT count(*)::int AS count FROM mm_community_messages m WHERE m.mahalla_id = ${me_mahalla_id} AND m.recipient_id = ${me_id}::uuid AND NOT EXISTS (SELECT 1 FROM mm_community_reads r WHERE r.message_id = m.id AND r.reader_id = ${me_id2}::uuid)`;
}

export function findMedia(sql: Db, id: string | null, me_mahalla_id: string | null, me_id: string | null, me_id2: string | null) {
  return sql`SELECT a.mime, encode(a.bytes, 'base64') AS bytes FROM mm_community_media a JOIN mm_community_messages m ON m.id = a.message_id WHERE m.id = ${id}::bigint AND m.mahalla_id = ${me_mahalla_id} AND (m.recipient_id IS NULL OR m.sender_id = ${me_id}::uuid OR m.recipient_id = ${me_id2}::uuid)`;
}

export function findPeerForMessages(sql: Db, peer: string | null, me_mahalla_id: string | null, me_id: string | null) {
  return sql`SELECT public_id FROM mm_pilot_registrations WHERE public_id = ${peer}::uuid AND mahalla_id = ${me_mahalla_id} AND community_consent = true AND public_id <> ${me_id}::uuid`;
}

export function groupMessages(sql: Db, me_id: string | null, me_mahalla_id: string | null) {
  return sql`SELECT m.id::text AS id, m.sender_id::text AS sender_id, p.full_name AS sender_name, m.body, m.created_at, a.kind AS media_kind,
          CASE WHEN m.sender_id = ${me_id}::uuid THEN COALESCE((SELECT json_agg(json_build_object('id', r.reader_id::text, 'name', reader.full_name) ORDER BY r.read_at) FROM mm_community_reads r JOIN mm_pilot_registrations reader ON reader.public_id = r.reader_id AND reader.mahalla_id = m.mahalla_id AND reader.community_consent = true WHERE r.message_id = m.id), '[]'::json) ELSE '[]'::json END AS readers
          FROM mm_community_messages m JOIN mm_pilot_registrations p ON p.public_id = m.sender_id LEFT JOIN mm_community_media a ON a.message_id = m.id WHERE m.mahalla_id = ${me_mahalla_id} AND m.recipient_id IS NULL ORDER BY m.id DESC LIMIT 100`;
}

export function directMessages(sql: Db, me_id: string | null, me_mahalla_id: string | null, me_id2: string | null, peer: string | null, peer2: string | null, me_id3: string | null) {
  return sql`SELECT m.id::text AS id, m.sender_id::text AS sender_id, p.full_name AS sender_name, m.body, m.created_at, a.kind AS media_kind,
          CASE WHEN m.sender_id = ${me_id}::uuid THEN COALESCE((SELECT json_agg(json_build_object('id', r.reader_id::text, 'name', reader.full_name) ORDER BY r.read_at) FROM mm_community_reads r JOIN mm_pilot_registrations reader ON reader.public_id = r.reader_id AND reader.mahalla_id = m.mahalla_id AND reader.community_consent = true WHERE r.message_id = m.id), '[]'::json) ELSE '[]'::json END AS readers
          FROM mm_community_messages m JOIN mm_pilot_registrations p ON p.public_id = m.sender_id LEFT JOIN mm_community_media a ON a.message_id = m.id WHERE m.mahalla_id = ${me_mahalla_id} AND ((m.sender_id = ${me_id2}::uuid AND m.recipient_id = ${peer}::uuid) OR (m.sender_id = ${peer2}::uuid AND m.recipient_id = ${me_id3}::uuid)) ORDER BY m.id DESC LIMIT 100`;
}

export function joinCommunity(sql: Db, hash: string | null) {
  return sql`UPDATE mm_pilot_registrations SET community_consent = true WHERE session_hash = ${hash}`;
}

export function findPeerForRead(sql: Db, peer: string | null, me_mahalla_id: string | null) {
  return sql`SELECT public_id FROM mm_pilot_registrations WHERE public_id = ${peer}::uuid AND mahalla_id = ${me_mahalla_id} AND community_consent = true`;
}

export function readGroupMessages(sql: Db, me_id: string | null, me_mahalla_id: string | null, me_id2: string | null, body_lastId: string | null) {
  return sql`INSERT INTO mm_community_reads (message_id, reader_id)
          SELECT id, ${me_id}::uuid FROM (SELECT id FROM mm_community_messages WHERE mahalla_id = ${me_mahalla_id} AND recipient_id IS NULL AND sender_id <> ${me_id2}::uuid AND id <= ${body_lastId}::bigint ORDER BY id DESC LIMIT 100) AS relevant ON CONFLICT DO NOTHING`;
}

export function advanceGroupCursor(sql: Db, me_mahalla_id: string | null, body_lastId: string | null, hash: string | null) {
  return sql`UPDATE mm_pilot_registrations SET group_seen = GREATEST(group_seen, COALESCE((SELECT max(id) FROM mm_community_messages WHERE mahalla_id = ${me_mahalla_id} AND recipient_id IS NULL AND id <= ${body_lastId}::bigint), 0)) WHERE session_hash = ${hash}`;
}

export function readDirectMessages(sql: Db, me_id: string | null, me_mahalla_id: string | null, peer: string | null, me_id2: string | null, body_lastId: string | null) {
  return sql`INSERT INTO mm_community_reads (message_id, reader_id)
          SELECT id, ${me_id}::uuid FROM (SELECT id FROM mm_community_messages WHERE mahalla_id = ${me_mahalla_id} AND sender_id = ${peer}::uuid AND recipient_id = ${me_id2}::uuid AND id <= ${body_lastId}::bigint ORDER BY id DESC LIMIT 100) AS relevant ON CONFLICT DO NOTHING`;
}

export function findPeerForMedia(sql: Db, peer: string | null, me_mahalla_id: string | null) {
  return sql`SELECT public_id FROM mm_pilot_registrations WHERE public_id = ${peer}::uuid AND mahalla_id = ${me_mahalla_id} AND community_consent = true`;
}

export function insertMedia(sql: Db, me_mahalla_id: string | null, me_id: string | null, recipient: string | null, media_kind: string | null, media_kind2: string | null, media_mime: string | null, encoded: string | null) {
  return sql`WITH msg AS (INSERT INTO mm_community_messages (mahalla_id, sender_id, recipient_id, body) VALUES (${me_mahalla_id}, ${me_id}::uuid, ${recipient}::uuid, ${media_kind}) RETURNING id)
        INSERT INTO mm_community_media (message_id, kind, mime, bytes) SELECT id, ${media_kind2}, ${media_mime}, decode(${encoded}, 'base64') FROM msg`;
}

export function findPeerForSend(sql: Db, peer: string | null, me_mahalla_id: string | null) {
  return sql`SELECT public_id FROM mm_pilot_registrations WHERE public_id = ${peer}::uuid AND mahalla_id = ${me_mahalla_id} AND community_consent = true`;
}

export function insertMessage(sql: Db, me_mahalla_id: string | null, me_id: string | null, recipient: string | null, text: string | null) {
  return sql`INSERT INTO mm_community_messages (mahalla_id, sender_id, recipient_id, body) VALUES (${me_mahalla_id}, ${me_id}::uuid, ${recipient}::uuid, ${text})`;
}

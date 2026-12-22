import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";

const COOKIE = "mm_registration_session";
export function getOrCreateSessionToken(req: NextRequest): string {
  const previous = req.cookies.get(COOKIE)?.value;
  return previous && /^[A-Za-z0-9_-]{43}$/.test(previous) ? previous : randomBytes(32).toString("base64url");
}
export function hashSessionToken(token: string): string { return createHash("sha256").update(token).digest("hex"); }
export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 365 });
}
export async function getSession(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const sql = getDb();
  const hash = hashSessionToken(token);
  await sql`UPDATE mm_pilot_registrations SET group_seen = 0, group_seen_mahalla = mahalla_id WHERE session_hash = ${hash} AND group_seen_mahalla <> mahalla_id`;
  const [me] = await sql`SELECT public_id::text AS id, full_name, mahalla_id, community_consent FROM mm_pilot_registrations WHERE session_hash = ${hash}`;
  return me ? { sql, me, hash } : null;
}

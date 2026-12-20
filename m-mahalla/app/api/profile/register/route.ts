import { neon } from "@neondatabase/serverless";
import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { validateRegistration } from "@/lib/registration-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const COOKIE = "mm_registration_session";

export async function POST(req: NextRequest) {
  // Only accept browser submissions from this origin. Do not accept cross-site form posts.
  const origin = req.headers.get("origin");
  try {
    if (!origin || new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "origin" }, { status: 403 });
  } catch { return NextResponse.json({ error: "origin" }, { status: 403 }); }
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return NextResponse.json({ error: "format" }, { status: 415 });
  if (Number(req.headers.get("content-length") || 0) > 4096) return NextResponse.json({ error: "size" }, { status: 413 });
  let input: unknown;
  try { const body = await req.text(); if (body.length > 4096) return NextResponse.json({ error: "size" }, { status: 413 }); input = JSON.parse(body); }
  catch { return NextResponse.json({ error: "format" }, { status: 400 }); }
  const data = validateRegistration(input);
  if (!data) return NextResponse.json({ error: "validation" }, { status: 400 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const previous = req.cookies.get(COOKIE)?.value;
  const token = previous && /^[A-Za-z0-9_-]{43}$/.test(previous) ? previous : randomBytes(32).toString("base64url");
  const sessionHash = createHash("sha256").update(token).digest("hex");
  try {
    const sql = neon(process.env.DATABASE_URL);
    // This table is server-only. Never expose DATABASE_URL or this table to browser clients.
    await sql`CREATE TABLE IF NOT EXISTS mm_pilot_registrations (
      session_hash text PRIMARY KEY,
      full_name text NOT NULL,
      phone text NOT NULL,
      region text NOT NULL,
      district text NOT NULL,
      mahalla_id text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`;
    await sql`INSERT INTO mm_pilot_registrations (session_hash, full_name, phone, region, district, mahalla_id)
      VALUES (${sessionHash}, ${data.fullName}, ${data.phone}, ${data.region}, ${data.district}, ${data.mahallaId})
      ON CONFLICT (session_hash) DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone,
        region = EXCLUDED.region, district = EXCLUDED.district, mahalla_id = EXCLUDED.mahalla_id, updated_at = now()`;
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 365 });
    return response;
  } catch {
    // Database errors can contain connection details; never return or log them.
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

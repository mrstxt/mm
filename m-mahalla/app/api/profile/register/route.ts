import { NextRequest, NextResponse } from "next/server";
import { validateRegistration } from "@/lib/registration-validation";
import { getDb } from "@/lib/db/client";
import { saveRegistration } from "@/lib/db/registration";
import { getOrCreateSessionToken, hashSessionToken, setSessionCookie } from "@/lib/auth/session";
import { validOrigin, jsonContent, parseJson, unavailable } from "@/lib/http/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  if (!validOrigin(req)) return NextResponse.json({ error: "origin" }, { status: 403 });
  if (!jsonContent(req)) return NextResponse.json({ error: "format" }, { status: 415 });
  const parsed = await parseJson(req, 4096);
  if (!parsed.ok) return NextResponse.json({ error: parsed.reason }, { status: parsed.reason === "size" ? 413 : 400 });
  const data = validateRegistration(parsed.value);
  if (!data) return NextResponse.json({ error: "validation" }, { status: 400 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  const token = getOrCreateSessionToken(req);
  try {
    await saveRegistration(getDb(), hashSessionToken(token), data);
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    setSessionCookie(response, token);
    return response;
  } catch { return unavailable("profile.register"); }
}

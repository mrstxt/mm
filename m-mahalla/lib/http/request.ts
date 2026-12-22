import "server-only";
import { NextRequest, NextResponse } from "next/server";
export function output(value: unknown, status = 200) { return NextResponse.json(value, { status, headers: { "Cache-Control": "no-store" } }); }
export function validOrigin(req: NextRequest) {
  try { const origin = req.headers.get("origin"); return !!origin && new URL(origin).host === req.headers.get("host"); } catch { return false; }
}
export function jsonContent(req: NextRequest) { return !!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"); }
export function unavailable(context: string) {
  // No exception messages: DB/HTTP errors may contain credentials or personal data.
  console.error(`[${context}] request failed`);
  return output({ error: "unavailable" }, 503);
}
// Preserve route-specific size/format responses while sharing request parsing.
export async function parseJson(req: NextRequest, max: number): Promise<{ ok: true; value: unknown } | { ok: false; reason: "size" | "format" }> {
  if (Number(req.headers.get("content-length") || 0) > max) return { ok: false, reason: "size" };
  try {
    const text = await req.text();
    if (text.length > max) return { ok: false, reason: "size" };
    return { ok: true, value: JSON.parse(text) };
  } catch { return { ok: false, reason: "format" }; }
}

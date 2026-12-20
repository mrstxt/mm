import { neon } from "@neondatabase/serverless";
import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  const received = req.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!expected || !received || Buffer.byteLength(received) !== Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(received), Buffer.from(expected))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (Number(req.headers.get("content-length") || 0) > 8192) return NextResponse.json({ error: "size" }, { status: 413 });
  let update: { message?: { text?: unknown; chat?: { id?: unknown; type?: unknown }; from?: { id?: unknown } } };
  try { const raw = await req.text(); if (raw.length > 8192) throw new Error(); update = JSON.parse(raw); } catch { return NextResponse.json({ error: "format" }, { status: 400 }); }
  const msg = update?.message, chatId = msg?.chat?.id, fromId = msg?.from?.id;
  const match = typeof msg?.text === "string" ? msg.text.match(/^\/start(?:@[A-Za-z0-9_]+)?\s+([A-Za-z0-9_-]{32})$/) : null;
  if (!match || msg?.chat?.type !== "private" || typeof chatId !== "number" || !Number.isSafeInteger(chatId) || chatId !== fromId) return NextResponse.json({ ok: true });
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  try {
    const sql = neon(process.env.DATABASE_URL);
    const tokenHash = createHash("sha256").update(match[1]).digest("hex");
    // Consume the token and bind in one statement. A token cannot be reused.
    const linked = await sql`WITH consumed AS (DELETE FROM mm_telegram_pairings WHERE token_hash = ${tokenHash} AND expires_at > now() RETURNING user_id)
      INSERT INTO mm_telegram_links (user_id, chat_id) SELECT user_id, ${String(chatId)} FROM consumed
      ON CONFLICT (user_id) DO UPDATE SET chat_id = EXCLUDED.chat_id RETURNING user_id`;
    if (linked.length && process.env.TELEGRAM_BOT_TOKEN) {
      try { await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: chatId, text: "Mening Mahallam bildirishnomalari ushbu Telegram hisobiga ulandi." }), signal: AbortSignal.timeout(5000) }); } catch { /* Pairing succeeded even if confirmation could not be delivered. */ }
    }
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "unavailable" }, { status: 503 }); }
}

/**
 * GET /api/health — health check
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Yaqin } from "../src/index.ts";
import path from "node:path";

export default function handler(_req: VercelRequest, res: VercelResponse) {
  const yaqin = new Yaqin({
    knowledgeDir: path.resolve(process.cwd(), "knowledge"),
    enableLogging: false,
  });
  yaqin.load();

  res.json({
    status: "ok",
    service: "YAQIN Agent",
    version: "1.0.0",
    articles: yaqin.articleCount(),
    timestamp: new Date().toISOString(),
  });
}

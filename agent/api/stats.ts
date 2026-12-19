/**
 * GET /api/stats — статистика запросов
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Yaqin, getQueryStats, getUnresolvedQueries } from "../src/index.ts";
import path from "node:path";

const yaqin = new Yaqin({
  knowledgeDir: path.resolve(process.cwd(), "knowledge"),
  enableLogging: true,
});
yaqin.load();

export default function handler(_req: VercelRequest, res: VercelResponse) {
  const stats = getQueryStats();
  const unresolved = getUnresolvedQueries();

  res.json({
    queries: stats,
    unresolvedQueries: unresolved,
    articles: yaqin.articleCount(),
  });
}

type Res = {
  status(code: number): Res;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
  end(): void;
};

/* Agent servisi sog'lig'i — GET /api/health */
export default function handler(_req: unknown, res: Res): void {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    ok: true,
    service: "mm-agent",
    desc: "Mahalla AI (YAQIN) mustaqil API",
    ts: Date.now(),
  });
}

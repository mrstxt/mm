export const MEDIA_LIMIT = 512 * 1024;
export type MediaInfo = { mime: string; kind: "image" | "audio"; bytes: Buffer };

// Accept only a bounded set of passive formats; never serve SVG or arbitrary HTML.
export function validateMedia(base64: unknown, declared: unknown): MediaInfo | null {
  if (typeof base64 !== "string" || typeof declared !== "string" || base64.length > Math.ceil(MEDIA_LIMIT / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64)) return null;
  const bytes = Buffer.from(base64, "base64");
  if (!bytes.length || bytes.length > MEDIA_LIMIT) return null;
  const mime = declared.toLowerCase().split(";")[0].trim();
  const is = (offset: number, value: number[]) => value.every((v, i) => bytes[offset + i] === v);
  if (mime === "image/jpeg" && is(0, [0xff,0xd8,0xff])) return { mime, kind: "image", bytes };
  if (mime === "image/png" && is(0, [0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])) return { mime, kind: "image", bytes };
  if (mime === "image/webp" && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return { mime, kind: "image", bytes };
  if (mime === "audio/webm" && is(0, [0x1a,0x45,0xdf,0xa3])) return { mime, kind: "audio", bytes };
  if (mime === "audio/ogg" && bytes.toString("ascii", 0, 4) === "OggS") return { mime, kind: "audio", bytes };
  if (mime === "audio/mp4" && bytes.toString("ascii", 4, 8) === "ftyp") return { mime, kind: "audio", bytes };
  return null;
}

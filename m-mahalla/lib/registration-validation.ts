export type Registration = { fullName: string; phone: string; region: string; district: string; mahallaId: string };
const MAHALLAS = new Set(["yangi-shahar", "bunyodkor", "dostlik", "farhod", "salar"]);

export function validateRegistration(input: unknown): Registration | null {
  if (!input || typeof input !== "object") return null;
  const x = input as Record<string, unknown>;
  if (typeof x.fullName !== "string" || typeof x.phone !== "string" || typeof x.mahallaId !== "string" || x.consent !== true) return null;
  const fullName = x.fullName.trim();
  const phone = x.phone.replace(/[\s()-]/g, "");
  if (fullName.length < 2 || fullName.length > 100 || /[\u0000-\u001f\u007f]/.test(fullName) || !/^\+[1-9]\d{7,14}$/.test(phone)) return null;
  if (x.region !== "tashkent-city" || x.district !== "yashnobod" || !MAHALLAS.has(x.mahallaId)) return null;
  return { fullName, phone, region: x.region, district: x.district, mahallaId: x.mahallaId };
}

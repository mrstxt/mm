import type { CatId } from "./data";

/* Ranglar psixologiyasi — barqaror rang-kod.
   Har bir kategoriya hamma joyda bir xil rangda: o'qiy olmasa ham
   ikonka + rang bilan tanlay oladi. ink = oq fonda o'qiladigan quyuq variant. */
export type CatColor = { solid: string; ink: string; soft: string };

export const CAT_COLOR: Record<CatId, CatColor> = {
  family: { solid: "#ff9500", ink: "#b35c00", soft: "rgba(255,149,0,.12)" },
  health: { solid: "#34c759", ink: "#1b8a4b", soft: "rgba(52,199,89,.12)" },
  elderly: { solid: "#af52de", ink: "#8b31c6", soft: "rgba(175,82,222,.12)" },
  disability: { solid: "#007aff", ink: "#0057b8", soft: "rgba(0,122,255,.12)" },
  housing: { solid: "#a2845e", ink: "#795548", soft: "rgba(162,132,94,.14)" },
  employment: { solid: "#00b8d9", ink: "#007a99", soft: "rgba(0,184,217,.12)" },
  mahalla: { solid: "#d9a93f", ink: "#97700f", soft: "rgba(217,169,63,.14)" },
};

/* Yordam turlari (5 bosqichli oqim) */
export type KindColor = { ink: string; soft: string };

export const HELP_KIND_COLOR: Record<string, KindColor> = {
  pharmacy: { ink: "#1b8a4b", soft: "rgba(52,199,89,.12)" },
  clothes: { ink: "#cc1a41", soft: "rgba(255,45,85,.10)" },
  companion: { ink: "#0057b8", soft: "rgba(0,122,255,.12)" },
  groceries: { ink: "#b35c00", soft: "rgba(255,149,0,.12)" },
  visit: { ink: "#8b31c6", soft: "rgba(175,82,222,.12)" },
};

/* Xarita qatlamlari */
export const LAYER_COLOR: Record<string, string> = {
  institutions: "#0f4c45",
  barriers: "#ff9500",
  requests: "#00a088",
};

/* Statuslar: yashil = tasdiqlangan, sariq = aholidan, kulrang = ma'lumot yo'q */
export const STATUS_COLOR = {
  confirmed: "#34c759",
  resident: "#ff9500",
  none: "#c7c7cc",
} as const;

/* Kabinet rollari */
export const ROLE_COLOR: { ink: string; soft: string }[] = [
  { ink: "#0057b8", soft: "rgba(0,122,255,.12)" }, // ijtimoiy xodim
  { ink: "#97700f", soft: "rgba(217,169,63,.14)" }, // rais
  { ink: "#8b31c6", soft: "rgba(175,82,222,.12)" }, // hokimiyat
  { ink: "#1b8a4b", soft: "rgba(52,199,89,.12)" }, // NKO
];

/* Avatar uchun ism bosh harflari (Dilshod Rahimov -> DR) */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const a = parts[0]?.[0] ?? "";
  const b = parts.length > 1 ? parts[1][0] : "";
  return (a + b).toUpperCase();
}

import type { Lang } from "./i18n";
import type { Mahalla } from "./data";
import type { DemoService } from "./open-data";

export const serviceRoles: Record<string, {uz:string;ru:string}> = {
  usta:{uz:"Usta",ru:"Мастер"}, hamshira:{uz:"Hamshira",ru:"Медсестра"},
  tikuvchi:{uz:"Tikuvchi",ru:"Швея"}, repetitor:{uz:"Repetitor",ru:"Репетитор"},
};
export function servicePrice(value:number, lang:Lang) {
  const amount = String(value).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return lang === "ru" ? `от ${amount} сум` : `${amount} so‘mdan`;
}
export function serviceMahalla(service:DemoService, mahallas:Mahalla[], lang:Lang) {
  return mahallas.find(m=>m.id === service.mahalla_id)?.name[lang] || (lang === "ru" ? "Махалля не указана" : "Mahalla ko‘rsatilmagan");
}
export function serviceBadge(service:DemoService,lang:Lang) {
  if (service.is_demo) return lang === "ru" ? "Демо" : "Demo";
  if (service.is_verified) return lang === "ru" ? "Подтверждён" : "Tasdiqlangan";
  return lang === "ru" ? "Не проверен" : "Tasdiqlanmagan";
}

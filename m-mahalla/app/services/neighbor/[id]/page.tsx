"use client";
import { useParams } from "next/navigation";
import { Shell, BackLink } from "@/components/Shell";
import { useI18n, bi } from "@/lib/i18n";
import { useData, type DemoService } from "@/lib/open-data";

export default function NeighborServicePage() {
  const { id } = useParams<{id:string}>();
  const { lang } = useI18n(); const ru = lang === "ru";
  const { data, loading, error } = useData<DemoService[]>("/data/services.json", []);
  const item = data.find(s=>s.id === id);
  const roles:Record<string,{uz:string;ru:string}> = {usta:{uz:"Usta",ru:"Мастер"}, hamshira:{uz:"Hamshira",ru:"Медсестра"},tikuvchi:{uz:"Tikuvchi",ru:"Швея"},repetitor:{uz:"Repetitor",ru:"Репетитор"}};
  return <Shell><BackLink href="/services"/>
    {loading ? <p role="status">{ru?"Загрузка…":"Yuklanmoqda…"}</p> : error ? <p role="alert">{ru?"Не удалось загрузить данные.":"Ma’lumotlarni yuklab bo‘lmadi."}</p> : !item ? <p>{ru?"Услуга не найдена.":"Xizmat topilmadi."}</p> : <>
      <div className="card p-5"><p className="text-xs font-bold uppercase text-[#71877e]">{ru?"Демо-исполнитель":"Demo ijrochi"}</p><h1 className="mt-2 text-2xl font-bold">{item.name}</h1><p className="mt-1 text-[#636366]">{roles[item.role] ? bi(roles[item.role],lang) : item.role}</p>
      <dl className="mt-5 space-y-3 text-sm">{[[ru?"Цена от":"Narx",`${item.min_price_uzs.toLocaleString("ru-RU")} ${ru?"сум":"so‘m"}`],[ru?"Расстояние":"Masofa",`${item.distance_m} m`],[ru?"Рейтинг":"Reyting",`${item.rating} / 5`],[ru?"Время ответа":"Javob vaqti",`~${item.response_min} ${ru?"мин":"daqiqa"}`],[ru?"Доступность":"Bandlik",bi(item.availability,lang)]].map(([k,v])=><div key={k} className="flex justify-between gap-4 border-t border-black/10 pt-3"><dt className="text-[#636366]">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl></div>
      <p className="mt-4 rounded-2xl bg-[#fff8e8] p-4 text-sm leading-relaxed text-[#705a35]">{ru?"Это вымышленные демо-данные. Связь с исполнителем и заказ пока недоступны.":"Bu shartli demo ma’lumotlar. Ijrochi bilan bog‘lanish va buyurtma berish hozircha mavjud emas."}</p>
    </>}
  </Shell>;
}

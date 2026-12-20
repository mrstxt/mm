"use client";
import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { Shell, BackLink } from "@/components/Shell";
import { useI18n, bi } from "@/lib/i18n";
import { useData, type DemoService } from "@/lib/open-data";
import type { Mahalla } from "@/lib/data";
import { serviceRoles as roles, servicePrice, serviceMahalla, serviceBadge } from "@/lib/service-display";

export default function NeighborServicePage() {
  const { id } = useParams<{id:string}>();
  const { lang } = useI18n(); const ru = lang === "ru";
  const { data, loading, error } = useData<DemoService[]>("/data/services.json", []);
  const item = data.find(s=>s.id === id);
  const { data: mahallas } = useData<Mahalla[]>("/data/mahallas.json", []);
  const [notice, setNotice] = useState(false);
  return <Shell><BackLink href="/services"/>
    {loading ? <p role="status">{ru?"Загрузка…":"Yuklanmoqda…"}</p> : error ? <p role="alert">{ru?"Не удалось загрузить данные.":"Ma’lumotlarni yuklab bo‘lmadi."}</p> : !item ? <p>{ru?"Услуга не найдена.":"Xizmat topilmadi."}</p> : <>
      <div className="card p-5"><p className="text-xs font-bold uppercase text-[#71877e]">{serviceBadge(item,lang)}</p><h1 className="mt-2 text-2xl font-bold">{item.name}</h1><p className="mt-1 text-[#636366]">{roles[item.role] ? bi(roles[item.role],lang) : item.role} · {serviceMahalla(item,mahallas,lang)}</p>
      <dl className="mt-5 space-y-3 text-sm">{[[ru?"Цена":"Narx",servicePrice(item.min_price_uzs,lang)],[ru?"Расстояние":"Masofa",`${item.distance_m} ${ru?"м":"m"}`],[ru?"Рейтинг":"Reyting",`★ ${item.rating}`],[ru?"Выполнено":"Bajarilgan ishlar",`${item.completed_jobs} ${ru?"заказов":"ta ish"}`],[ru?"Время ответа":"Javob vaqti",`~${item.response_min} ${ru?"мин":"daqiqa"}`],[ru?"Доступность":"Bandlik",bi(item.availability,lang)]].map(([k,v])=><div key={k} className="flex justify-between gap-4 border-t border-black/10 pt-3"><dt className="text-[#636366]">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl></div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2"><button type="button" className="btn-primary" onClick={()=>setNotice(true)}>{ru?"Позвонить (демо)":"Qo‘ng‘iroq qilish (demo)"}</button><Link className="btn-ghost" href="/chat">{ru?"Перейти в чаты":"Yozishish"}</Link></div>
      {notice && <p role="status" className="mt-3 rounded-xl bg-[#eef6f2] p-3 text-sm text-[#315e4b]">{ru?"Это демо. Звонок исполнителю недоступен.":"Bu demo. Ijrochiga qo‘ng‘iroq qilish mavjud emas."}</p>}
      <p className="mt-4 rounded-2xl bg-[#fff8e8] p-4 text-sm leading-relaxed text-[#705a35]">{ru?"Это вымышленные демо-данные. Связь с исполнителем и заказ недоступны; чаты не связывают с ним.":"Bu shartli demo ma’lumotlar. Ijrochi bilan bog‘lanish va buyurtma berish mavjud emas; chat unga ulanmagan."}</p>
    </>}
  </Shell>;
}

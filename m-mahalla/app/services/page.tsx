"use client";
import Link from "next/link";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { useI18n, bi } from "@/lib/i18n";
import { useData, type DemoService } from "@/lib/open-data";
import { useApp } from "@/lib/store";

const roles: Record<string, {uz:string; ru:string}> = {
  usta: {uz:"Usta", ru:"Мастер"}, hamshira: {uz:"Hamshira", ru:"Медсестра"},
  tikuvchi: {uz:"Tikuvchi", ru:"Швея"}, repetitor: {uz:"Repetitor", ru:"Репетитор"},
};
export default function ServicesPage() {
  const { lang } = useI18n(); const ru = lang === "ru"; const { mahalla } = useApp();
  const { data, error, loading } = useData<DemoService[]>("/data/services.json", []);
  const [sort, setSort] = useState("distance"); const [role, setRole] = useState("all");
  const items = data.filter(s => role === "all" || s.role === role).slice().sort((a,b) => sort === "price" ? a.min_price_uzs-b.min_price_uzs : sort === "rating" ? b.rating-a.rating : sort === "response" ? a.response_min-b.response_min : a.distance_m-b.distance_m);
  return (
    <Shell>
      <p className="px-1 text-xs font-semibold uppercase tracking-[.12em] text-[#71877e]">{ru ? "Соседи рядом" : "Qo‘shnilar yoningizda"}</p>
      <h1 className="mt-1 px-1 text-[28px] font-bold leading-tight tracking-[-0.03em]">{ru ? "Услуги соседей" : "Qo‘shni xizmatlari"}</h1>
      <p className="mt-2 px-1 text-sm leading-relaxed text-[#65746e]">{ru ? "Сравните специалистов по цене, расстоянию и времени ответа." : "Ijrochilarni narx, masofa va javob vaqti bo‘yicha solishtiring."}</p>
      <div className="my-4 flex items-start gap-2.5 rounded-2xl border border-[#eadfc7] bg-[#fffaf0] p-3.5 text-[13px] leading-relaxed text-[#705a35]"><Icon name="info" size={18}/><p><strong>{ru ? "Демо-данные пилота. " : "Demo ma’lumot (pilot). "}</strong>{ru ? "Имена, рейтинг, цены и расстояния вымышлены. Связь с исполнителями недоступна." : "Ismlar, reyting, narx va masofalar shartli. Ijrochilar bilan bog‘lanish mavjud emas."}</p></div>
      <div className="mb-5 grid grid-cols-2 gap-3">
        <label className="min-w-0 text-[13px] font-semibold text-[#536a61]">{ru ? "Специальность" : "Mutaxassislik"}<select className="ios-input mt-1.5" value={role} onChange={e => setRole(e.target.value)}><option value="all">{ru ? "Все" : "Barchasi"}</option>{Object.keys(roles).map(r => <option key={r} value={r}>{bi(roles[r],lang)}</option>)}</select></label>
        <label className="min-w-0 text-[13px] font-semibold text-[#536a61]">{ru ? "Сортировка" : "Saralash"}<select className="ios-input mt-1.5" value={sort} onChange={e => setSort(e.target.value)}><option value="distance">{ru ? "По расстоянию" : "Masofa"}</option><option value="price">{ru ? "По цене" : "Narx"}</option><option value="rating">{ru ? "По рейтингу" : "Reyting"}</option><option value="response">{ru ? "По времени ответа" : "Javob vaqti"}</option></select></label>
      </div>
      {!loading && !error && <p className="mb-2 px-1 text-xs font-semibold text-[#71847c]">{ru ? "Результаты" : "Natijalar"} · {items.length}</p>}
      {loading && <p className="card p-4 text-sm text-slate-600" role="status">{ru ? "Загрузка…" : "Yuklanmoqda…"}</p>}
      {error && <p className="card p-4 text-sm text-red-700" role="alert">{ru ? "Не удалось загрузить данные." : "Ma’lumotlarni yuklab bo‘lmadi."}</p>}
      <div className="grid gap-3 sm:grid-cols-2">{items.map(s => (
        <Link href={`/services/neighbor/${encodeURIComponent(s.id)}`} className="card block p-4 transition hover:bg-[#f8fcfa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#176b59]" key={s.id}>
          <div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e5f2ec] text-sm font-bold text-[#246d59]">{s.name.split(" ").map(part=>part[0]).join("").slice(0,2)}</span><div className="min-w-0 flex-1"><h2 className="break-words font-bold text-[#173e35]">{s.name}</h2><p className="mt-0.5 text-[13px] text-[#687b72]">{roles[s.role] ? bi(roles[s.role],lang) : s.role} · {s.mahalla_id===mahalla.id ? bi(mahalla.name,lang) : (ru ? "другой район" : "boshqa mahalla")}</p></div><span className="shrink-0 rounded-full bg-[#fff5df] px-2.5 py-1 text-[11px] font-semibold text-[#89601d]">{ru ? "Демо" : "Demo"}</span></div>
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl bg-[#f5f8f6] p-3 text-[13px] text-[#455b52]"><p><span className="text-[#c38827]">★</span> {s.rating} · {s.completed_jobs} {ru ? "заказов" : "ish"}</p><p>{s.distance_m} {ru ? "м" : "m"}</p><p>{ru ? "Ответ" : "Javob"}: ~{s.response_min} {ru ? "мин" : "daqiqa"}</p><p className="font-semibold text-[#173e35]">{ru ? "От" : "Dan"} {s.min_price_uzs.toLocaleString("ru-RU")} {ru ? "сум" : "so‘m"}</p></div>
          <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#28745d]"><span className="h-1.5 w-1.5 rounded-full bg-[#39a376]" />{bi(s.availability,lang)}</p>
          <p className="mt-3 text-right text-xs font-semibold text-[#28745d]">{ru ? "Подробнее →" : "Batafsil →"}</p>
        </Link>
      ))}</div>
      {!loading && !error && items.length===0 && <p className="card p-6 text-center text-sm text-slate-600">{ru ? "Ничего не найдено." : "Hech narsa topilmadi."}</p>}
    </Shell>
  );
}

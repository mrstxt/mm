"use client";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { useI18n, bi } from "@/lib/i18n";
import { useData, type DemoService } from "@/lib/open-data";
import { useApp } from "@/lib/store";

export default function ServicesPage() {
 const {lang}=useI18n(); const ru=lang==='ru'; const {mahalla}=useApp();
 const {data,error,loading}=useData<DemoService[]>('/data/services.json',[]);
 const [sort,setSort]=useState('distance'); const [role,setRole]=useState('all');
 const roles:Record<string,{uz:string;ru:string}>={usta:{uz:'Usta',ru:'Мастер'},hamshira:{uz:'Hamshira',ru:'Медсестра'},tikuvchi:{uz:'Tikuvchi',ru:'Швея'},repetitor:{uz:'Repetitor',ru:'Репетитор'}};
 const items=data.filter(s=>role==='all'||s.role===role).slice().sort((a,b)=>sort==='price'?a.min_price_uzs-b.min_price_uzs:sort==='rating'?b.rating-a.rating:sort==='response'?a.response_min-b.response_min:a.distance_m-b.distance_m);
 return <Shell><h1 className="text-[28px] font-bold">{ru?'Услуги соседей':'Qo‘shni xizmatlari'}</h1>
 <p className="my-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{ru?'Демо-данные пилота: имена, рейтинг, цены и расстояния вымышлены. Связь с исполнителями недоступна.':'Demo ma’lumot (pilot): ismlar, reyting, narx va masofalar shartli. Ijrochilar bilan bog‘lanish mavjud emas.'}</p>
 <div className="mb-4 grid grid-cols-2 gap-2"><label className="text-sm">{ru?'Специальность':'Mutaxassislik'}<select className="ios-input mt-1" value={role} onChange={e=>setRole(e.target.value)}><option value="all">{ru?'Все':'Barchasi'}</option>{Object.keys(roles).map(r=><option key={r} value={r}>{bi(roles[r],lang)}</option>)}</select></label><label className="text-sm">{ru?'Сортировка':'Saralash'}<select className="ios-input mt-1" value={sort} onChange={e=>setSort(e.target.value)}><option value="distance">{ru?'По расстоянию':'Masofa'}</option><option value="price">{ru?'По цене':'Narx'}</option><option value="rating">{ru?'По рейтингу':'Reyting'}</option><option value="response">{ru?'По времени ответа':'Javob vaqti'}</option></select></label></div>
 {loading&&<p role="status">{ru?'Загрузка…':'Yuklanmoqda…'}</p>}{error&&<p role="alert">{ru?'Не удалось загрузить данные.':'Ma’lumotlarni yuklab bo‘lmadi.'}</p>}
 <div className="space-y-3">{items.map(s=><article className="card p-4" key={s.id}><div className="flex items-start justify-between gap-2"><div><h2 className="font-bold">{s.name}</h2><p className="text-sm text-slate-600">{roles[s.role]?bi(roles[s.role],lang):s.role} · {s.mahalla_id===mahalla.id?bi(mahalla.name,lang):(ru?'другой район':'boshqa mahalla')}</p></div><span className="rounded-full bg-amber-50 px-2 py-1 text-xs">{ru?'Демо':'Demo'}</span></div><div className="mt-3 grid grid-cols-2 gap-2 text-sm"><p>★ {s.rating} · {s.completed_jobs} {ru?'заказов':'ish'}</p><p>{s.distance_m} {ru?'м':'m'}</p><p>{ru?'Ответ':'Javob'}: ~{s.response_min} {ru?'мин':'daqiqa'}</p><p>{ru?'От':'Dan'} {s.min_price_uzs.toLocaleString('ru-RU')} {ru?'сум':'so‘m'}</p></div><p className="mt-2 text-sm text-emerald-700">{bi(s.availability,lang)}</p></article>)}</div>
 {!loading&&!error&&items.length===0&&<p>{ru?'Ничего не найдено.':'Hech narsa topilmadi.'}</p>}</Shell>;
}

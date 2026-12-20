"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { useI18n } from "@/lib/i18n";
import { useData, type Point } from "@/lib/open-data";
const MapView = dynamic(() => import("@/components/MapView"), {ssr:false, loading:()=> <div className="h-[55vh]">Yuklanmoqda…</div>});
export default function MapPage() {
 const {lang}=useI18n(); const ru=lang==='ru';
 const {data,error}=useData<{features:Point[]}>('/data/points.geojson',{features:[]});
 const [ramp,setRamp]=useState(false); const [cat,setCat]=useState('all');
 const points=data.features.filter(p=>(!ramp||p.properties.has_ramp)&&(cat==='all'||p.properties.category===cat));
 return <Shell><h1 className="mb-2 text-[28px] font-bold">{ru?'Карта':'Xarita'}</h1>
 <p className="mb-3 text-sm text-slate-600">{ru?'Демо-данные пилота: адреса, часы работы и пандусы не проверены.':'Demo ma’lumot (pilot): manzil, ish vaqti va panduslar tekshirilmagan.'}</p>
 <div className="mb-3 flex flex-wrap gap-2"><button className="chip" onClick={()=>setRamp(!ramp)} aria-pressed={ramp}>{ru?'Только с пандусом':'Faqat pandusli'} {ramp?'✓':''}</button><select className="chip" value={cat} onChange={e=>setCat(e.target.value)} aria-label={ru?'Категория':'Toifa'}><option value="all">{ru?'Все':'Barchasi'}</option><option value="pharmacy">{ru?'Аптеки':'Dorixona'}</option><option value="clinic">{ru?'Клиники':'Poliklinika'}</option><option value="kindergarten">{ru?'Детские сады':'Bog‘cha'}</option><option value="eco">{ru?'Эко':'Eko'}</option><option value="charity">{ru?'Благотворительность':'Xayriya'}</option></select></div>
 {error?<p role="alert">{ru?'Не удалось загрузить данные.':'Ma’lumotlarni yuklab bo‘lmadi.'}</p>:<MapView points={points}/>}
 <a className="btn-primary mt-4 inline-flex" href="/data/points.geojson" download>{ru?'Скачать GeoJSON':'GeoJSON yuklab olish'}</a>
 <p className="mt-2 text-xs text-slate-600">{ru?'Источник: Pilot field demo. Фон карты: OpenStreetMap / CARTO.':'Manba: Pilot field demo. Xarita: OpenStreetMap / CARTO.'}</p>
 <div className="mt-4 space-y-2">{points.map(({properties:p})=><div key={p.id} className="card p-3"><strong>{ru?p.name_ru:p.name_uz}</strong><p className="text-sm">{p.address} · {p.working_hours} · {ru?'пандус':'pandus'}: {p.has_ramp?(ru?'есть':'bor'):(ru?'нет':'yo‘q')}</p></div>)}</div></Shell>;
}

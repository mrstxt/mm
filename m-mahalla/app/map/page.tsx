"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Shell } from "@/components/Shell";
import { useI18n } from "@/lib/i18n";
import { haversineMetres } from "@/lib/distance";
import { useData, type Point } from "@/lib/open-data";
const MapView = dynamic(() => import("@/components/MapView"), {ssr:false, loading:()=> <div className="h-[55vh]" />});
export default function MapPage() {
 const {lang}=useI18n(); const ru=lang==='ru';
 const {data,error,loading}=useData<{features:Point[]}>('/data/points.geojson',{features:[]});
 const [ramp,setRamp]=useState(false); const [cat,setCat]=useState('all');
 const [start,setStart]=useState(''); const [end,setEnd]=useState('');
 const points=useMemo(()=>data.features.filter(p=>(!ramp||p.properties.has_ramp)&&(cat==='all'||p.properties.category===cat)),[data,ramp,cat]);
 const route=useMemo(()=>{const a=data.features.find(p=>p.properties.id===start), b=data.features.find(p=>p.properties.id===end); return a&&b ? [a,b] as [Point,Point] : null},[data,start,end]);
 const metres=route?haversineMetres([route[0].properties.lat,route[0].properties.lng],[route[1].properties.lat,route[1].properties.lng]):0;
 const name=(p:Point)=>ru?p.properties.name_ru:p.properties.name_uz;
 return <Shell><h1 className="mb-2 text-[28px] font-bold">{ru?'Карта':'Xarita'}</h1>
 <p className="mb-4 rounded-xl border border-[#eadfc7] bg-[#fffaf0] p-3 text-sm leading-relaxed text-[#705a35]">{ru?'Демо-данные пилота: адреса, часы работы и пандусы не проверены.':'Demo ma’lumot (pilot): manzil, ish vaqti va panduslar tekshirilmagan.'}</p>
 <div className="mb-3 flex flex-wrap gap-2"><button className={`chip border transition ${ramp ? "border-[#176a58] bg-[#176a58] text-white" : "border-[#d6e4dc] bg-white text-[#245747]"}`} onClick={()=>setRamp(!ramp)} aria-pressed={ramp}>{ru?'Только с пандусом':'Faqat pandusli'} {ramp?'✓':''}</button><select className="chip min-w-0 max-w-full border border-[#d6e4dc] bg-white text-[#245747]" value={cat} onChange={e=>setCat(e.target.value)} aria-label={ru?'Категория':'Toifa'}><option value="all">{ru?'Все':'Barchasi'}</option><option value="pharmacy">{ru?'Аптеки':'Dorixona'}</option><option value="clinic">{ru?'Клиники':'Poliklinika'}</option><option value="kindergarten">{ru?'Детские сады':'Bog‘cha'}</option><option value="eco">{ru?'Эко':'Eko'}</option><option value="charity">{ru?'Благотворительность':'Xayriya'}</option></select></div>
 {loading&&<p role="status">{ru?'Загрузка…':'Yuklanmoqda…'}</p>}{error&&<p role="alert">{ru?'Не удалось загрузить данные.':'Ma’lumotlarni yuklab bo‘lmadi.'}</p>}
 {!loading&&!error&&<MapView points={points} allPoints={data.features} route={route}/>}
 <section className="card mt-4 p-4"><h2 className="font-bold">{ru?'Расстояние между точками':'Nuqtalar orasidagi masofa'}</h2><div className="mt-2 grid grid-cols-2 gap-2">{[[start,setStart,ru?'Откуда':'Qayerdan'],[end,setEnd,ru?'Куда':'Qayerga']].map(([value,setter,label],i)=><label key={i} className="min-w-0 text-sm">{label as string}<select className="ios-input mt-1" value={value as string} onChange={e=>(setter as (v:string)=>void)(e.target.value)}><option value="">{ru?'Выберите':'Tanlang'}</option>{data.features.map(p=><option value={p.properties.id} key={p.properties.id}>{name(p)}</option>)}</select></label>)}</div>{route&&<p className="mt-3 font-bold">{(metres/1000).toFixed(2)} km</p>}<p className="mt-2 text-xs text-slate-600">{ru?'Расстояние по прямой (Haversine), не маршрут по дорогам; препятствия и доступность не учитываются.':'Haversine bo‘yicha to‘g‘ri chiziq masofasi, yo‘l marshruti emas; to‘siqlar va qulaylik hisobga olinmaydi.'}</p></section>
 <a className="btn-primary mt-4 inline-flex w-full sm:w-auto" href="/data/points.geojson" download>{ru?'Скачать GeoJSON':'GeoJSON yuklab olish'}</a>
 <p className="mt-2 text-xs text-slate-600">{ru?'Источник: Pilot field demo. Фон карты: OpenStreetMap / CARTO.':'Manba: Pilot field demo. Xarita: OpenStreetMap / CARTO.'}</p>
 <h2 className="mt-5 mb-2 px-1 text-lg font-bold text-[#173e35]">{ru?"Точки на карте":"Xaritadagi nuqtalar"} <span className="text-sm font-medium text-[#71847c]">· {points.length}</span></h2>
 {!loading && !error && points.length === 0 && <p className="card p-4 text-sm text-slate-600">{ru?"Нет точек для выбранного фильтра.":"Tanlangan filtr bo‘yicha nuqtalar yo‘q."}</p>}
 <div className="space-y-2">{points.map(({properties:p})=><div key={p.id} className="card p-4"><strong className="text-[#173e35]">{ru?p.name_ru:p.name_uz}</strong><p className="text-sm">{ru?p.address_ru:p.address} · {ru?p.working_hours_ru:p.working_hours} · {ru?'пандус':'pandus'}: {p.has_ramp?(ru?'есть':'bor'):(ru?'нет':'yo‘q')}</p></div>)}</div></Shell>;
}

"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Point } from "@/lib/open-data";
import { useI18n } from "@/lib/i18n";

export default function MapView({points, allPoints, route}: {points: Point[]; allPoints: Point[]; route: [Point, Point] | null}) {
 const ref = useRef<HTMLDivElement>(null);
 const {lang} = useI18n();
 const [tileError,setTileError] = useState(false);
 useEffect(() => {
  if (!ref.current || !allPoints.length) return;
  const first=allPoints[0].geometry.coordinates;
  const map = L.map(ref.current).setView([first[1],first[0]],14);
  setTileError(false);
  const tiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {subdomains:'abcd', maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'}).addTo(map);
  let errors=0, fallback=false, osmErrors=0, loaded=false;
  const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
  const useOsm=()=>{if(fallback)return; fallback=true; map.removeLayer(tiles); osm.addTo(map)};
  tiles.on('tileload',()=>{loaded=true}); tiles.on('tileerror',()=>{if(++errors>=4)useOsm()});
  osm.on('tileload',()=>{loaded=true; setTileError(false)}); osm.on('tileerror',()=>{if(++osmErrors>=4)setTileError(true)});
  const timeout=window.setTimeout(()=>{if(!loaded)useOsm()},8000);
  const failTimeout=window.setTimeout(()=>{if(!loaded)setTileError(true)},16000);
  points.forEach(({properties:p,geometry})=>{
   const content=document.createElement('div'); const title=document.createElement('strong'); title.textContent=lang==='ru'?p.name_ru:p.name_uz; content.append(title,document.createElement('br'),document.createTextNode(lang==='ru'?`${p.address_ru} · ${p.working_hours_ru}`:`${p.address} · ${p.working_hours}`),document.createElement('br'),document.createTextNode((lang==='ru'?'Пандус: ':'Pandus: ')+(p.has_ramp?(lang==='ru'?'есть':'bor'):(lang==='ru'?'нет':'yo‘q'))),document.createElement('br'),document.createTextNode(lang==='ru'?'Демо-данные, не проверены':'Demo ma’lumot, tekshirilmagan'));
   L.circleMarker([geometry.coordinates[1],geometry.coordinates[0]],{radius:10,color:'#fff',weight:3,fillColor:p.category==='eco'?'#198754':p.category==='charity'?'#bb6b19':'#1678af',fillOpacity:1}).bindPopup(content).addTo(map);
  });
  if(route){const coords=route.map(p=>[p.geometry.coordinates[1],p.geometry.coordinates[0]] as [number,number]); const line=L.polyline(coords,{color:'#087b70',dashArray:'6 6'}).addTo(map); map.fitBounds(line.getBounds(),{padding:[30,30],maxZoom:16});}
  const resize=window.setTimeout(()=>map.invalidateSize(),100);
  return ()=>{window.clearTimeout(timeout);window.clearTimeout(failTimeout);window.clearTimeout(resize);map.remove()};
 },[points,allPoints,route,lang]);
 return <div className="relative"><div ref={ref} className="h-[55vh] min-h-[320px] w-full rounded-2xl" />{tileError&&<p role="alert" className="absolute bottom-8 left-2 z-[500] rounded-lg bg-white p-2 text-sm shadow">{lang==='ru'?'Подложка карты недоступна. Список точек ниже.':'Xarita foni yuklanmadi. Nuqtalar ro‘yxati quyida.'}</p>}</div>;
}

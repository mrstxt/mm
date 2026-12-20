"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Point } from "@/lib/open-data";
import { useI18n } from "@/lib/i18n";

export default function MapView({points}: {points: Point[]}) {
 const ref = useRef<HTMLDivElement>(null);
 const {lang} = useI18n();
 useEffect(() => {
  if (!ref.current) return;
  const map = L.map(ref.current).setView([41.318,69.279],14);
  const tiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {subdomains:'abcd', maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'}).addTo(map);
  let errors=0; tiles.on('tileerror',()=>{ if (++errors === 4) {map.removeLayer(tiles); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);} });
  points.forEach(({properties:p,geometry})=>{
   const content=document.createElement('div'); const title=document.createElement('strong'); title.textContent=lang==='ru'?p.name_ru:p.name_uz; content.append(title,document.createElement('br'),document.createTextNode(`${p.address} · ${p.working_hours}`),document.createElement('br'),document.createTextNode((lang==='ru'?'Пандус: ':'Pandus: ')+(p.has_ramp?(lang==='ru'?'есть':'bor'):(lang==='ru'?'нет':'yo‘q'))),document.createElement('br'),document.createTextNode(lang==='ru'?'Демо-данные, не проверены':'Demo ma’lumot, tekshirilmagan'));
   L.circleMarker([geometry.coordinates[1],geometry.coordinates[0]],{radius:9,color:'#fff',weight:3,fillColor:p.category==='eco'?'#198754':p.category==='charity'?'#bb6b19':'#1678af',fillOpacity:1}).bindPopup(content).addTo(map);
  });
  setTimeout(()=>map.invalidateSize(),100);
  return ()=>{map.remove()};
 },[points,lang]);
 return <div ref={ref} className="h-[55vh] min-h-[320px] w-full rounded-2xl" />;
}

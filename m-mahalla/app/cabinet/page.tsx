"use client";
import { Shell, BackLink } from "@/components/Shell";
import { useI18n } from "@/lib/i18n";
import { useData, type Point } from "@/lib/open-data";
export default function Cabinet() {
 const {lang}=useI18n(); const ru=lang==='ru';
 const {data,error}=useData<{features:Point[]}>('/data/points.geojson',{features:[]});
 return <Shell><BackLink href="/profile/section/support"/><h1 className="text-[28px] font-bold">{ru?'Кабинет махалли':'Mahalla kabineti'}</h1><div className="card mt-4 p-4"><p className="font-bold">{ru?'Демо-данные пилота':'Demo ma’lumot (pilot)'}</p><p className="mt-2">{error ? (ru?'Ошибка загрузки данных':'Ma’lumot yuklanmadi') : `${ru?'Точек в наборе':'To‘plamdagi nuqtalar'}: ${data.features.length}`}</p><p className="mt-2 text-sm text-slate-600">{ru?'Это не государственная статистика. Данные не проверены.':'Bu davlat statistikasi emas. Ma’lumotlar tekshirilmagan.'}</p></div></Shell>;
}

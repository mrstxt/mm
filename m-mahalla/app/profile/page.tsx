"use client";
import Link from "next/link";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { ProfileSections } from "@/components/ProfileSections";
import { Icon } from "@/components/Icon";
import { useI18n } from "@/lib/i18n";
import { useTelegram } from "@/lib/telegram";
import { useApp } from "@/lib/store";

export default function ProfilePage() {
  const { lang } = useI18n(); const ru = lang === "ru";
  const { profile } = useApp(); const { user } = useTelegram();
  const [info, setInfo] = useState("");
  const name = profile.fullName || [user?.first_name, user?.last_name].filter(Boolean).join(" ") || (ru ? "Гость" : "Mehmon");
  const rows = [
    {icon:"receipt", title:ru?"Мои заявления и отзывы":"Arizalarim va sharhlarim", sub:ru?"История и статус заявлений":"Arizalar tarixi va holati", href:"/profile#requests"},
    {icon:"health", title:ru?"Моё здоровье":"Mening salomatligim", sub:ru?"Сведения о здоровье":"Salomatlikka oid ma’lumotlar"},
    {icon:"family", title:ru?"Моя семья":"Mening oilam", sub:ru?"Состав семьи":"Oila tarkibi", href:"/profile/family"},
    {icon:"house", title:ru?"Мой дом":"Mening uyim", sub:ru?"Адреса":"Manzillar", href:"/profile#addresses"},
    {icon:"briefcase", title:ru?"Трудовая деятельность":"Mehnat faoliyati", sub:ru?"История работы":"Mehnat tarixi"},
    {icon:"car", title:ru?"Мой транспорт":"Mening avtotransportim", sub:ru?"Транспорт и услуги":"Transport va xizmatlar"},
    {icon:"wallet", title:ru?"Мои финансы":"Moliyam", sub:ru?"Пенсия, зарплата и накопления":"Pensiya, maosh va jamg‘arishlar"},
  ];
  return <Shell><div className="overflow-hidden rounded-[26px] border border-[#dfeae4] bg-white text-[#183e34] shadow-sm">
    <div className="flex items-center gap-3 rounded-b-[24px] bg-[#edf6f1] p-4 sm:p-5">
      <Link href="/profile/details" className="flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#176b59]" aria-label={ru ? "Личные данные" : "Shaxsiy ma’lumotlar"}>
        <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-white bg-[#176b59] text-xl font-bold text-white">{user?.photo_url ? <img src={user.photo_url} alt="" className="h-full w-full object-cover"/> : name.charAt(0).toUpperCase()}</span>
        <span className="min-w-0"><strong className="block truncate text-[17px]">{name}</strong><span className="block truncate text-[13px] text-[#637970]">{profile.phone || (ru ? "Телефон не указан" : "Telefon ko‘rsatilmagan")}</span></span>
      </Link>
      <Link href="/profile#settings" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#276b57] hover:bg-[#dcece3]" aria-label={ru?"Настройки":"Sozlamalar"}><Icon name="settings" size={25}/></Link>
    </div>
    <nav aria-label={ru?"Разделы профиля":"Profil bo‘limlari"} className="px-4 py-4 sm:px-6">{rows.map(row=>{
      const content = <><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#eaf4ee] text-[#2c7960]"><Icon name={row.icon} size={23}/></span><span className="min-w-0 flex-1"><span className="block text-[16px] font-semibold">{row.title}</span><span className="mt-1 block text-[13px] text-[#6b8075]">{row.sub}</span></span><span aria-hidden className="text-2xl text-[#829a8d]">›</span></>;
      const cls="flex min-h-[82px] w-full items-center gap-4 border-b border-[#eaf0ec] py-4 text-left last:border-0 hover:bg-[#f5faf7]";
      return row.href ? <Link key={row.title} className={cls} href={row.href}>{content}</Link> : <button key={row.title} className={cls} onClick={()=>setInfo(row.title)} type="button">{content}</button>;
    })}</nav>
    {info && <div role="status" className="mx-4 mb-5 rounded-xl bg-[#edf6f1] p-4 text-sm leading-relaxed text-[#365b4b]"><strong>{info}</strong><p className="mt-1">{ru?"Этот раздел пока не подключён; реальные данные недоступны.":"Bu bo‘lim hozircha ulanmagan, haqiqiy ma’lumotlar mavjud emas."}</p><button className="mt-2 text-[#176b59]" onClick={()=>setInfo("")}>{ru?"Закрыть":"Yopish"}</button></div>}
    <div className="px-4 pb-5"><Link href="/profile/details" className="text-sm font-semibold text-[#176b59]">{ru?"Личные данные →":"Shaxsiy ma’lumotlar →"}</Link></div>
  </div><div className="mt-6"><ProfileSections /></div></Shell>;
}

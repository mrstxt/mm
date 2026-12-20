"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { useI18n } from "@/lib/i18n";
import { useTelegram } from "@/lib/telegram";
import { useApp } from "@/lib/store";

export default function ProfilePage() {
  const { lang } = useI18n(); const ru = lang === "ru";
  const { profile } = useApp(); const { user } = useTelegram();
  const router = useRouter();
  useEffect(() => {
    const redirectLegacyHash = () => {
      const hash = window.location.hash.slice(1);
      if (["requests", "addresses", "settings"].includes(hash)) router.replace(`/profile/section/${hash}`);
    };
    redirectLegacyHash();
    window.addEventListener("hashchange", redirectLegacyHash);
    return () => window.removeEventListener("hashchange", redirectLegacyHash);
  }, [router]);
  const name = profile.fullName || [user?.first_name, user?.last_name].filter(Boolean).join(" ") || (ru ? "Гость" : "Mehmon");
  const rows = [
    {icon:"receipt", title:ru?"Мои заявления и отзывы":"Arizalarim va sharhlarim", sub:ru?"История и статус заявлений":"Arizalar tarixi va holati", href:"/profile/section/requests"},
    {icon:"health", title:ru?"Моё здоровье":"Mening salomatligim", sub:ru?"Сведения о здоровье":"Salomatlikka oid ma’lumotlar", href:"/profile/section/health"},
    {icon:"family", title:ru?"Моя семья":"Mening oilam", sub:ru?"Состав семьи":"Oila tarkibi", href:"/profile/family"},
    {icon:"house", title:ru?"Мой дом":"Mening uyim", sub:ru?"Адреса":"Manzillar", href:"/profile/section/addresses"},
    {icon:"briefcase", title:ru?"Трудовая деятельность":"Mehnat faoliyati", sub:ru?"История работы":"Mehnat tarixi", href:"/profile/section/employment"},
    {icon:"car", title:ru?"Мой транспорт":"Mening avtotransportim", sub:ru?"Транспорт и услуги":"Transport va xizmatlar", href:"/profile/section/vehicle"},
    {icon:"wallet", title:ru?"Мои финансы":"Moliyam", sub:ru?"Пенсия, зарплата и накопления":"Pensiya, maosh va jamg‘arishlar", href:"/profile/section/finance"},
    {icon:"list", title:ru?"Сохранённые услуги":"Saqlangan xizmatlar", sub:ru?"Ваш план услуг":"Xizmatlar rejangiz", href:"/profile/section/plan"},
    {icon:"settings", title:ru?"Настройки":"Sozlamalar", sub:ru?"Махалля, язык и доступность":"Mahalla, til va qulaylik", href:"/profile/section/settings"},
    {icon:"info", title:ru?"Поддержка":"Yordam", sub:ru?"Помощь и кабинет":"Yordam va kabinet", href:"/profile/section/support"},
  ];
  return <Shell><div className="overflow-hidden rounded-[26px] border border-[#dfeae4] bg-white text-[#183e34] shadow-sm">
    <div className="flex items-center gap-3 rounded-b-[24px] bg-[#edf6f1] p-4 sm:p-5">
      <Link href="/profile/details" className="flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#176b59]" aria-label={ru ? "Личные данные" : "Shaxsiy ma’lumotlar"}>
        <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-white bg-[#176b59] text-xl font-bold text-white">{user?.photo_url ? <img src={user.photo_url} alt="" className="h-full w-full object-cover"/> : name.charAt(0).toUpperCase()}</span>
        <span className="min-w-0"><strong className="block truncate text-[17px]">{name}</strong><span className="block truncate text-[13px] text-[#637970]">{profile.phone || (ru ? "Телефон не указан" : "Telefon ko‘rsatilmagan")}</span></span>
      </Link>
      <Link href="/profile/section/settings" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#276b57] hover:bg-[#dcece3]" aria-label={ru?"Настройки":"Sozlamalar"}><Icon name="settings" size={25}/></Link>
    </div>
    <nav aria-label={ru?"Разделы профиля":"Profil bo‘limlari"} className="px-4 py-4 sm:px-6">{rows.map(row=>{
      const content = <><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#eaf4ee] text-[#2c7960]"><Icon name={row.icon} size={23}/></span><span className="min-w-0 flex-1"><span className="block text-[16px] font-semibold">{row.title}</span><span className="mt-1 block text-[13px] text-[#6b8075]">{row.sub}</span></span><span aria-hidden className="text-2xl text-[#829a8d]">›</span></>;
      const cls="flex min-h-[82px] w-full items-center gap-4 border-b border-[#eaf0ec] py-4 text-left last:border-0 hover:bg-[#f5faf7]";
      return <Link key={row.title} className={cls} href={row.href}>{content}</Link>;
    })}</nav>
    <div className="px-4 pb-5"><Link href="/profile/details" className="text-sm font-semibold text-[#176b59]">{ru?"Личные данные →":"Shaxsiy ma’lumotlar →"}</Link></div>
  </div></Shell>;
}

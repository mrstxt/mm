"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { ProfileSections, type ProfileSection } from "@/components/ProfileSections";
import { useI18n } from "@/lib/i18n";

const sections: Record<string, {uz:string; ru:string; available:boolean}> = {
  requests: {uz:"Arizalarim va sharhlarim",ru:"Мои заявления и отзывы",available:true},
  addresses: {uz:"Mening uyim",ru:"Мой дом",available:true},
  settings: {uz:"Sozlamalar",ru:"Настройки",available:true},
  plan: {uz:"Saqlangan xizmatlar",ru:"Сохранённые услуги",available:true},
  support: {uz:"Yordam",ru:"Поддержка",available:true},
  health: {uz:"Mening salomatligim",ru:"Моё здоровье",available:false},
  employment: {uz:"Mehnat faoliyati",ru:"Трудовая деятельность",available:false},
  vehicle: {uz:"Mening avtotransportim",ru:"Мой транспорт",available:false},
  finance: {uz:"Moliyam",ru:"Мои финансы",available:false},
};

export default function ProfileSectionPage() {
  const { section } = useParams<{section:string}>();
  const { lang } = useI18n(); const ru = lang === "ru";
  const item = Object.hasOwn(sections, section) ? sections[section] : undefined;
  return <Shell>
    <Link href="/profile" className="mb-3 inline-flex min-h-10 items-center gap-1 text-[15px] font-medium text-[#0f4c45]"><span aria-hidden>‹</span>{ru ? "Профиль" : "Profil"}</Link>
    <h1 className="mb-5 px-1 text-[26px] font-bold leading-tight tracking-tight text-[#1c1c1e]">{item ? item[lang] : (ru ? "Раздел не найден" : "Bo‘lim topilmadi")}</h1>
    {item?.available ? <>
      {section === "requests" && <p className="mb-4 rounded-2xl bg-[#eef6f2] p-4 text-sm leading-relaxed text-[#47685a]">{ru ? "Здесь хранятся демо-заявления на этом устройстве. Отзывы пока не подключены.":"Bu yerda shu qurilmada saqlangan demo arizalar ko‘rsatiladi. Sharhlar hali ulanmagan."}</p>}
      <ProfileSections section={section as ProfileSection}/>
    </> : <div className="card p-6 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf4ee] text-[#28745d]"><Icon name="info" size={26}/></span><p className="mt-4 text-sm leading-relaxed text-[#63786c]">{item ? (ru ? "Этот раздел пока не подключён. Реальные данные недоступны." : "Bu bo‘lim hozircha ulanmagan. Haqiqiy ma’lumotlar mavjud emas.") : (ru ? "Выберите раздел в профиле." : "Profildan kerakli bo‘limni tanlang.")}</p><Link href="/profile" className="btn-ghost mt-4">{ru ? "Вернуться в профиль" : "Profilga qaytish"}</Link></div>}
  </Shell>;
}

"use client";
import { useState } from "react";
import { useApp, type ProfileInfo } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { useTelegram } from "@/lib/telegram";
import { Icon } from "@/components/Icon";

export function ProfileDetails() {
  const { profile, setProfile } = useApp();
  const { lang } = useI18n(); const ru = lang === "ru";
  const { user } = useTelegram();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ProfileInfo>(profile);
  const name = profile.fullName || [user?.first_name, user?.last_name].filter(Boolean).join(" ") || (ru ? "Гость" : "Mehmon");
  const username = profile.telegram || (user?.username ? `@${user.username}` : "");
  const blank = ru ? "Не указано" : "Ko‘rsatilmagan";
  const contact = [
    { label: ru ? "Номер телефона" : "Telefon raqami", value: profile.phone },
    { label: "Telegram", value: username },
  ];
  const personal = [
    { label: ru ? "Область / город" : "Viloyat / shahar", value: profile.region },
    { label: ru ? "Район" : "Tuman", value: profile.district },
    { label: ru ? "Махалля" : "Mahalla", value: profile.neighborhood },
    { label: ru ? "Возраст" : "Yosh", value: profile.age ? `${profile.age} ${ru ? "лет" : "yosh"}` : "" },
    { label: ru ? "Пол" : "Jinsi", value: profile.gender === "male" ? (ru ? "Мужской" : "Erkak") : profile.gender === "female" ? (ru ? "Женский" : "Ayol") : "" },
    { label: ru ? "Гражданство" : "Fuqaroligi", value: profile.citizenship },
  ];
  const fields: {key: keyof ProfileInfo; label: string; type?: string; maxLength?: number}[] = [
    {key:"fullName",label:ru?"Имя и фамилия":"Ism va familiya",maxLength:100},
    {key:"phone",label:ru?"Номер телефона":"Telefon raqami",type:"tel",maxLength:25},
    {key:"telegram",label:ru?"Имя пользователя Telegram":"Telegram username",maxLength:33},
    {key:"region",label:ru?"Область / город":"Viloyat / shahar",maxLength:80},
    {key:"district",label:ru?"Район":"Tuman",maxLength:80},
    {key:"neighborhood",label:ru?"Махалля":"Mahalla",maxLength:80},
    {key:"age",label:ru?"Возраст":"Yosh",type:"number"},
    {key:"citizenship",label:ru?"Гражданство":"Fuqaroligi",maxLength:80},
  ];
  return <section className="mb-6 rounded-[26px] border border-[#dfeae4] bg-[#f7fbf8] p-4 sm:p-6">
    <div className="mb-5 flex flex-col items-center px-3 pt-2 text-center">
      <div className="grid h-28 w-28 place-items-center overflow-hidden rounded-full border-[5px] border-white bg-[#176b59] text-4xl font-bold text-white shadow-md">{user?.photo_url ? <img src={user.photo_url} alt="" className="h-full w-full object-cover"/> : name.charAt(0).toUpperCase()}</div>
      <h2 className="mt-3 text-[20px] font-bold leading-tight tracking-tight text-[#173e35]">{name}</h2>
      <button type="button" onClick={() => { setDraft(profile); setEditing(!editing); }} className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#e1f0e7] px-4 text-[13px] font-semibold text-[#176b59]"><Icon name="pencil" size={14}/>{editing ? (ru ? "Отменить" : "Bekor qilish") : (ru ? "Редактировать" : "Tahrirlash")}</button>
    </div>
    {editing ? <form className="card mb-3 space-y-3 p-4" onSubmit={e => {e.preventDefault(); setProfile({...draft, ...Object.fromEntries(Object.entries(draft).map(([k,v])=>[k,v.trim()]))}); setEditing(false);}}>
      <p className="rounded-xl bg-[#fff8e8] p-3 text-[13px] leading-relaxed text-[#795e2d]">{ru ? "Данные сохраняются только на этом устройстве и не подтверждаются. Не вводите паспортные данные." : "Ma’lumotlar faqat shu qurilmada saqlanadi va tasdiqlanmaydi. Pasport ma’lumotlarini kiritmang."}</p>
      <div className="grid gap-3 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="min-w-0 text-[13px] font-semibold text-[#636366]">{f.label}<input className="ios-input mt-1" type={f.type || "text"} min={f.type === "number" ? 0 : undefined} max={f.type === "number" ? 120 : undefined} maxLength={f.maxLength} value={draft[f.key]} onChange={e=>setDraft({...draft,[f.key]:e.target.value})}/></label>)}
      <label className="min-w-0 text-[13px] font-semibold text-[#636366]">{ru ? "Пол" : "Jinsi"}<select className="ios-input mt-1" value={draft.gender} onChange={e=>setDraft({...draft,gender:e.target.value})}><option value="">{blank}</option><option value="male">{ru ? "Мужской" : "Erkak"}</option><option value="female">{ru ? "Женский" : "Ayol"}</option></select></label></div>
      <button className="btn-primary w-full" type="submit">{ru ? "Сохранить" : "Saqlash"}</button>
    </form> : <div className="space-y-3">{[{title:ru?"Контактные данные":"Aloqa ma’lumotlari", rows:contact},{title:ru?"Личные данные":"Shaxsiy ma’lumotlar",rows:personal}].map(group=><div key={group.title} className="rounded-[22px] border border-[#e3ede6] bg-white p-4 sm:p-5"><h3 className="mb-2 text-[17px] font-bold text-[#173e35]">{group.title}</h3><dl>{group.rows.map(row=><div className="flex items-start justify-between gap-4 border-t border-[#e8efeb] py-3 first:border-0" key={row.label}><dt className="text-[14px] text-[#65786e]">{row.label}</dt><dd className={`max-w-[55%] break-words text-right text-[14px] ${row.value ? "font-medium text-[#1c3d32]" : "text-[#899b91]"}`}>{row.value || blank}</dd></div>)}</dl></div>)}</div>}
    <p className="mt-2 px-1 text-[12px] leading-relaxed text-[#687d72]">{ru ? "Данные не проверены и хранятся только на этом устройстве." : "Ma’lumotlar tasdiqlanmagan va faqat shu qurilmada saqlanadi."}</p>
  </section>;
}

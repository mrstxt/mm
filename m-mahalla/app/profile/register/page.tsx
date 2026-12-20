"use client";

import { useState } from "react";
import { BackLink, Shell } from "@/components/Shell";
import { useApp } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { LOCATION_REGIONS, findLocation } from "@/lib/locations";

export default function RegisterPage() {
  const { lang } = useI18n(); const ru = lang === "ru";
  const { profile, setProfile, setMahalla } = useApp();
  const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const [region, setRegion] = useState(""); const [district, setDistrict] = useState(""); const [mahallaId, setMahallaId] = useState("");
  const [consent, setConsent] = useState(false);
  const selectedRegion = LOCATION_REGIONS.find(r => r.id === region);
  const selectedDistrict = selectedRegion?.districts.find(d => d.id === district);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [saved, setSaved] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setSaved(false);
    const cleanName = name.trim(); const cleanPhone = phone.replace(/[\s()-]/g, "");
    const chosen = findLocation(region, district, mahallaId);
    if (cleanName.length < 2 || cleanName.length > 100 || !/^\+[1-9]\d{7,14}$/.test(cleanPhone) || !chosen || !consent) { setError(ru ? "Проверьте имя, номер и выбранный адрес." : "Ism, telefon raqami va tanlangan hududni tekshiring."); return; }
    setBusy(true);
    try {
      const response = await fetch("/api/profile/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: cleanName, phone: cleanPhone, region, district, mahallaId: chosen.mahalla.id, consent }),
      });
      if (!response.ok) throw new Error("save failed");
      setProfile({ ...profile, fullName: cleanName, phone: cleanPhone, region: ru ? chosen.region.nameRu : chosen.region.name, district: ru ? chosen.district.nameRu : chosen.district.name, neighborhood: ru ? chosen.mahalla.nameRu : chosen.mahalla.name });
      setMahalla({ id: chosen.mahalla.id, name: { uz: chosen.mahalla.name, ru: chosen.mahalla.nameRu }, district: { uz: chosen.district.name, ru: chosen.district.nameRu } }); setSaved(true);
    } catch { setError(ru ? "Не удалось сохранить данные. Повторите попытку позже." : "Ma’lumotlarni saqlab bo‘lmadi. Birozdan keyin qayta urinib ko‘ring."); }
    finally { setBusy(false); }
  }
  const input = "ios-input mt-1 w-full";
  return <Shell showHeader={false} showBottomNav={false}>
    <BackLink href="/profile" />
    <h1 className="text-[28px] font-bold text-[#183e34]">{ru ? "Регистрация" : "Ro‘yxatdan o‘tish"}</h1>
    <p className="mt-2 text-sm leading-6 text-[#63766c]">{ru ? "Выберите область, район и махаллю. Справочник не является официальным реестром." : "Viloyat, tuman va mahallani tanlang. Ma’lumotnoma rasmiy reyestr emas."}</p>
    <form onSubmit={submit} className="mt-5 space-y-4 rounded-[22px] bg-white p-4 sm:p-6">
      <label className="block text-sm font-semibold">{ru ? "Имя и фамилия" : "Ism va familiya"}<input className={input} value={name} onChange={e => setName(e.target.value)} autoComplete="name" minLength={2} maxLength={100} required /></label>
      <label className="block text-sm font-semibold">{ru ? "Номер телефона" : "Telefon raqami"}<input className={input} value={phone} onChange={e => setPhone(e.target.value)} type="tel" autoComplete="tel" placeholder="+998901234567" maxLength={25} required /></label>
      <label className="block text-sm font-semibold">{ru ? "Область / город" : "Viloyat / shahar"}<select className={input} value={region} onChange={e => { setRegion(e.target.value); setDistrict(""); setMahallaId(""); }} required><option value="">{ru ? "Выберите" : "Tanlang"}</option>{LOCATION_REGIONS.map(r => <option key={r.id} value={r.id}>{ru ? r.nameRu : r.name}</option>)}</select></label>
      <label className="block text-sm font-semibold">{ru ? "Район" : "Tuman"}<select className={input} value={district} onChange={e => { setDistrict(e.target.value); setMahallaId(""); }} disabled={!region} required><option value="">{ru ? "Выберите" : "Tanlang"}</option>{selectedRegion?.districts.map(d => <option key={d.id} value={d.id}>{ru ? d.nameRu : d.name}</option>)}</select></label>
      <label className="block text-sm font-semibold">{ru ? "Махалля" : "Mahalla"}<select className={input} value={mahallaId} onChange={e => setMahallaId(e.target.value)} disabled={!selectedDistrict} required><option value="">{ru ? "Выберите" : "Tanlang"}</option>{selectedDistrict?.mahallas.map(m => <option key={m.id} value={m.id}>{ru ? m.nameRu : m.name}</option>)}</select></label>
      <p className="rounded-xl bg-[#fff8e8] p-3 text-xs leading-5 text-[#795e2d]">{ru ? "Номер и место жительства не подтверждаются. Доступ связан с этим браузером: после удаления данных браузера восстановить профиль без входа будет невозможно." : "Telefon va yashash joyi tasdiqlanmaydi. Profil shu brauzerga bog‘liq: brauzer ma’lumotlari o‘chirilsa, kirish usulisiz uni tiklab bo‘lmaydi."}</p>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0" checked={consent} onChange={e => setConsent(e.target.checked)} required />{ru ? "Согласен на сохранение имени, телефона и адреса в базе данных для регистрации." : "Ro‘yxatdan o‘tish uchun ismim, telefon raqamim va hududim bazada saqlanishiga roziman."}</label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {saved && <p role="status" className="text-sm font-medium text-green-700">{ru ? "Данные сохранены в базе." : "Ma’lumotlar bazaga saqlandi."}</p>}
      <button className="btn-primary w-full disabled:opacity-50" type="submit" disabled={busy || !consent}>{busy ? (ru ? "Сохранение…" : "Saqlanmoqda…") : (ru ? "Зарегистрироваться" : "Ro‘yxatdan o‘tish")}</button>
    </form>
  </Shell>;
}

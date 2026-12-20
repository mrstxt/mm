"use client";

import { useEffect, useState } from "react";
import { BackLink, Shell } from "@/components/Shell";
import { useApp } from "@/lib/store";
import { useI18n, bi } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase-browser";
import type { Mahalla } from "@/lib/data";

export default function RegisterPage() {
  const { lang } = useI18n(); const ru = lang === "ru";
  const { profile, setProfile, setMahalla } = useApp();
  const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const [region, setRegion] = useState(""); const [district, setDistrict] = useState(""); const [mahallaId, setMahallaId] = useState("");
  const [mahallas, setMahallas] = useState<Mahalla[]>([]); const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [saved, setSaved] = useState(false);
  useEffect(() => { let active = true; fetch("/data/mahallas.json").then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(data => { if (active && Array.isArray(data)) setMahallas(data); }).catch(() => { if (active) setError(ru ? "Не удалось загрузить список махаллей." : "Mahallalar ro‘yxatini yuklab bo‘lmadi."); }); return () => { active = false; }; }, [ru]);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setSaved(false);
    const db = getSupabase(); const cleanName = name.trim(); const cleanPhone = phone.replace(/[\s()-]/g, "");
    const chosen = mahallas.find(m => m.id === mahallaId);
    if (!db) { setError(ru ? "База данных ещё не настроена." : "Ma’lumotlar bazasi hali sozlanmagan."); return; }
    if (cleanName.length < 2 || cleanName.length > 100 || !/^\+[1-9]\d{7,14}$/.test(cleanPhone) || region !== "tashkent-city" || district !== "yashnobod" || !chosen || !consent) { setError(ru ? "Проверьте имя, номер и выбранный адрес." : "Ism, telefon raqami va tanlangan hududni tekshiring."); return; }
    setBusy(true);
    try {
      const session = await db.auth.getSession();
      if (session.error) throw session.error;
      let user = session.data.session?.user;
      if (!user) { const auth = await db.auth.signInAnonymously(); if (auth.error) throw auth.error; user = auth.data.user ?? undefined; }
      if (!user) throw new Error("session");
      const { error: dbError } = await db.from("resident_registrations").upsert({ user_id: user.id, full_name: cleanName, phone: cleanPhone, region, district, mahalla_id: chosen.id, updated_at: new Date().toISOString() });
      if (dbError) throw dbError;
      setProfile({ ...profile, fullName: cleanName, phone: cleanPhone, region: ru ? "Ташкент" : "Toshkent shahri", district: bi(chosen.district, lang), neighborhood: bi(chosen.name, lang) });
      setMahalla(chosen); setSaved(true);
    } catch { setError(ru ? "Не удалось сохранить. Проверьте настройку базы данных и анонимного входа и повторите попытку." : "Saqlab bo‘lmadi. Baza va anonim kirish sozlanganini tekshirib, qayta urinib ko‘ring."); }
    finally { setBusy(false); }
  }
  const input = "ios-input mt-1 w-full";
  return <Shell showHeader={false} showBottomNav={false}>
    <BackLink href="/profile" />
    <h1 className="text-[28px] font-bold text-[#183e34]">{ru ? "Регистрация" : "Ro‘yxatdan o‘tish"}</h1>
    <p className="mt-2 text-sm leading-6 text-[#63766c]">{ru ? "Пилот: пока доступны только демонстрационные махалли Яшнабадского района Ташкента." : "Pilot: hozircha Toshkent shahri Yashnobod tumanidagi namuna mahallalar mavjud."}</p>
    <form onSubmit={submit} className="mt-5 space-y-4 rounded-[22px] bg-white p-4 sm:p-6">
      <label className="block text-sm font-semibold">{ru ? "Имя и фамилия" : "Ism va familiya"}<input className={input} value={name} onChange={e => setName(e.target.value)} autoComplete="name" minLength={2} maxLength={100} required /></label>
      <label className="block text-sm font-semibold">{ru ? "Номер телефона" : "Telefon raqami"}<input className={input} value={phone} onChange={e => setPhone(e.target.value)} type="tel" autoComplete="tel" placeholder="+998901234567" maxLength={25} required /></label>
      <label className="block text-sm font-semibold">{ru ? "Область / город" : "Viloyat / shahar"}<select className={input} value={region} onChange={e => { setRegion(e.target.value); setDistrict(""); setMahallaId(""); }} required><option value="">{ru ? "Выберите" : "Tanlang"}</option><option value="tashkent-city">{ru ? "Ташкент" : "Toshkent shahri"}</option></select></label>
      <label className="block text-sm font-semibold">{ru ? "Район" : "Tuman"}<select className={input} value={district} onChange={e => { setDistrict(e.target.value); setMahallaId(""); }} disabled={!region} required><option value="">{ru ? "Выберите" : "Tanlang"}</option><option value="yashnobod">{ru ? "Яшнабадский район" : "Yashnobod tumani"}</option></select></label>
      <label className="block text-sm font-semibold">{ru ? "Махалля" : "Mahalla"}<select className={input} value={mahallaId} onChange={e => setMahallaId(e.target.value)} disabled={!district || !mahallas.length} required><option value="">{ru ? "Выберите" : "Tanlang"}</option>{mahallas.map(m => <option key={m.id} value={m.id}>{bi(m.name,lang)}</option>)}</select></label>
      <p className="rounded-xl bg-[#fff8e8] p-3 text-xs leading-5 text-[#795e2d]">{ru ? "Номер и место жительства не подтверждаются. Доступ связан с этим браузером: после удаления данных браузера восстановить профиль без входа будет невозможно." : "Telefon va yashash joyi tasdiqlanmaydi. Profil shu brauzerga bog‘liq: brauzer ma’lumotlari o‘chirilsa, kirish usulisiz uni tiklab bo‘lmaydi."}</p>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0" checked={consent} onChange={e => setConsent(e.target.checked)} required />{ru ? "Согласен на сохранение имени, телефона и адреса в базе данных для регистрации." : "Ro‘yxatdan o‘tish uchun ismim, telefon raqamim va hududim bazada saqlanishiga roziman."}</label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {saved && <p role="status" className="text-sm font-medium text-green-700">{ru ? "Данные сохранены в базе." : "Ma’lumotlar bazaga saqlandi."}</p>}
      <button className="btn-primary w-full disabled:opacity-50" type="submit" disabled={busy || !consent || !mahallas.length}>{busy ? (ru ? "Сохранение…" : "Saqlanmoqda…") : (ru ? "Зарегистрироваться" : "Ro‘yxatdan o‘tish")}</button>
    </form>
  </Shell>;
}

"use client";

import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { bi, useI18n } from "@/lib/i18n";
import { useApp } from "@/lib/store";

export default function HomePage() {
  const { lang } = useI18n();
  const ru = lang === "ru";
  const { mahalla } = useApp();
  const links = [
    { href: "/services", icon: "apps", title: ru ? "Услуги" : "Xizmatlar", sub: ru ? "Найдите специалиста" : "Ijrochilarni ko‘ring", color: "#e7f3eb", ink: "#176b59" },
    { href: "/map", icon: "map", title: ru ? "Карта" : "Xarita", sub: ru ? "Полезные места рядом" : "Yaqindagi foydali joylar", color: "#e9f2f5", ink: "#286d7b" },
    { href: "/chat", icon: "chat", title: ru ? "Общение" : "Suhbatlar", sub: ru ? "Группа вашей махалли" : "Mahalla guruhi va chat", color: "#f0ecf7", ink: "#70588b" },
    { href: "/help", icon: "hand-heart", title: ru ? "Помощь" : "Yordam", sub: ru ? "Пример помощи по пути" : "Yo‘l-yo‘lakay yordam", color: "#fbf1df", ink: "#956622" },
  ];

  return (
    <Shell>
      <section className="relative overflow-hidden rounded-[28px] bg-[#eaf5ee] p-5 text-[#173e35] sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full border border-[#a9cdb9]/50" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 right-2 h-48 w-48 rounded-full border border-[#a9cdb9]/50" />
        <p className="relative inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#326d57]">
          <Icon name="pin" size={14} /><span className="truncate">{bi(mahalla.name, lang)}{bi(mahalla.district, lang) ? ` · ${bi(mahalla.district, lang)}` : ""}</span>
        </p>
        <h1 className="relative mt-5 max-w-md text-[30px] font-bold leading-[1.14] tracking-[-0.035em] sm:text-[38px]">{ru ? "Всё нужное — рядом" : "Kerakli yordam — yoningizda"}</h1>
        <p className="relative mt-3 max-w-md text-[15px] leading-6 text-[#536f61]">{ru ? "Услуги, полезные места и общение с соседями — в одном приложении." : "Xizmatlar, foydali joylar va mahalladoshlar bilan suhbat — bir ilovada."}</p>
        <Link href="/chat/community?open=group" className="relative mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#176b59] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#125849] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b59]">
          <Icon name="group" size={18} /> {ru ? "Группа махалли" : "Mahalla guruhi"}<span aria-hidden>→</span>
        </Link>
      </section>

      <div className="mb-3 mt-7 px-1"><p className="text-xs font-bold uppercase tracking-[.12em] text-[#71867c]">{ru ? "Быстрый доступ" : "Tezkor kirish"}</p><h2 className="mt-1 text-[21px] font-bold tracking-tight text-[#183d34]">{ru ? "Что вы ищете?" : "Nima qidiryapsiz?"}</h2></div>
      <div className="grid grid-cols-2 gap-3">
        {links.map(item => <Link href={item.href} key={item.href} className="card group flex min-h-[146px] flex-col items-start p-4 transition hover:border-[#bddac9] hover:bg-[#fbfefc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#176b59] sm:min-h-[150px] sm:p-5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl" style={{ background: item.color, color: item.ink }}><Icon name={item.icon} size={21}/></span>
          <span className="mt-3 flex w-full items-center justify-between gap-2"><strong className="text-[16px] leading-snug text-[#173e35]">{item.title}</strong><span className="text-[#87a495]" aria-hidden>↗</span></span>
          <span className="mt-1 text-[13px] leading-snug text-[#667a6e]">{item.sub}</span>
        </Link>)}
      </div>
      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#eadfc7] bg-[#fffaf0] p-4 text-[13px] leading-relaxed text-[#705a35]">
        <span className="mt-0.5 shrink-0"><Icon name="info" size={18} /></span>
        <p><strong>{ru ? "Демо-данные пилота. " : "Demo ma’lumot (pilot). "}</strong>{ru ? "Услуги, адреса и пандусы не проверены; заявки не отправляются." : "Xizmatlar, manzillar va panduslar tekshirilmagan; arizalar yuborilmaydi."}</p>
      </div>
    </Shell>
  );
}

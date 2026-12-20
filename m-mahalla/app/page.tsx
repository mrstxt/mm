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
    { href: "/services", icon: "group", number: "01", title: ru ? "Услуги соседей" : "Qo‘shni xizmatlari", sub: ru ? "Сравните специалистов рядом" : "Yaqin atrofdagi ijrochilarni solishtiring", color: "#dceee8", ink: "#176a58" },
    { href: "/map", icon: "map", number: "02", title: ru ? "Карта района" : "Mahalla xaritasi", sub: ru ? "Пандусы, эко и благотворительность" : "Pandus, eko va xayriya nuqtalari", color: "#e1eef4", ink: "#276e82" },
    { href: "/help", icon: "hand-heart", number: "03", title: ru ? "Помощь по пути" : "Yo‘l-yo‘lakay yordam", sub: ru ? "Посмотрите пример заявки" : "Namunaviy so‘rovni ko‘ring", color: "#f8ead5", ink: "#9a6926" },
  ];

  return (
    <Shell>
      <section className="relative overflow-hidden rounded-[24px] border border-[#d8eade] bg-[#e8f4ed] p-5 text-[#173e35] sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full border border-[#a4cbb6]/40" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 right-4 h-48 w-48 rounded-full border border-[#a4cbb6]/40" />
        <p className="relative inline-flex max-w-full items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-medium text-[#326d57]">
          <Icon name="pin" size={14} /> <span className="truncate">{bi(mahalla.name, lang)} · {bi(mahalla.district, lang)}</span>
        </p>
        <h1 className="relative mt-5 max-w-sm text-[30px] font-bold leading-[1.12] tracking-[-0.035em] sm:text-[36px]">{ru ? "Соседи рядом" : "Qo‘shnilar yoningizda"}</h1>
        <p className="relative mt-3 max-w-md text-[15px] leading-relaxed text-[#597568]">{ru ? "Услуги соседей и полезные точки района — в одном месте." : "Qo‘shni xizmatlari va mahalladagi foydali nuqtalar — bir joyda."}</p>
        <Link href="/map" className="relative mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#176b59] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#125849] active:scale-[.98]">
          <Icon name="map" size={17} /> {ru ? "Открыть карту" : "Xaritani ochish"} <span aria-hidden>↗</span>
        </Link>
      </section>

      <div className="mt-5 flex items-end justify-between gap-3 px-1">
        <div><p className="text-xs font-semibold uppercase tracking-[.12em] text-[#687e76]">{ru ? "Всё рядом" : "Hammasi yaqin"}</p><h2 className="mt-1 text-[21px] font-bold tracking-tight text-[#183d34]">{ru ? "С чего начнём?" : "Nimadan boshlaymiz?"}</h2></div>
        <span className="pb-1 text-xs font-medium text-[#71847c]">03</span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {links.map((item) => (
          <Link href={item.href} key={item.href} className="card group flex min-h-[108px] items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-md active:scale-[.99]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl" style={{ background: item.color, color: item.ink }}><Icon name={item.icon} size={23} /></span>
            <span className="min-w-0 flex-1"><strong className="block text-[16px] leading-snug text-[#173e35]">{item.title}</strong><span className="mt-1 block text-[13px] leading-snug text-[#65746e]">{item.sub}</span></span>
            <span aria-hidden className="self-start text-xs font-semibold text-[#95a69e]">{item.number} ↗</span>
          </Link>
        ))}
      </div>
      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#eadfc7] bg-[#fffaf0] p-4 text-[13px] leading-relaxed text-[#705a35]">
        <span className="mt-0.5 shrink-0"><Icon name="info" size={18} /></span>
        <p><strong>{ru ? "Демо-данные пилота. " : "Demo ma’lumot (pilot). "}</strong>{ru ? "Услуги, адреса и пандусы не проверены; заявки не отправляются." : "Xizmatlar, manzillar va panduslar tekshirilmagan; arizalar yuborilmaydi."}</p>
      </div>
    </Shell>
  );
}

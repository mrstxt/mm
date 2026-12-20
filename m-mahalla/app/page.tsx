"use client";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { bi, useI18n } from "@/lib/i18n";
import { useApp } from "@/lib/store";

export default function HomePage() {
 const {lang}=useI18n(); const ru=lang==='ru'; const {mahalla}=useApp();
 const links=[
  {href:'/services',icon:'person',title:ru?'Услуги соседей':'Qo‘shni xizmatlari',sub:ru?'Сравните специалистов':'Ijrochilarni solishtiring'},
  {href:'/map',icon:'map',title:ru?'Карта района':'Mahalla xaritasi',sub:ru?'Пандусы, эко и благотворительность':'Pandus, eko va xayriya'},
  {href:'/help',icon:'hand-heart',title:ru?'Помощь по пути':'Yo‘l-yo‘lakay yordam',sub:ru?'Посмотрите пример заявки':'Namunaviy so‘rovni ko‘ring'},
 ];
 return <Shell><p className="text-sm text-slate-500">{bi(mahalla.district,lang)} · {bi(mahalla.name,lang)}</p>
 <h1 className="mt-1 text-[28px] font-bold leading-tight">{ru?'Соседи рядом':'Qo‘shnilar yoningizda'}</h1>
 <p className="mt-2 text-sm text-slate-600">{ru?'Услуги соседей и доступные точки района в одном месте.':'Qo‘shni xizmatlari va mahalladagi qulay nuqtalar bir joyda.'}</p>
 <p className="my-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{ru?'Демо-данные пилота. Услуги, адреса и пандусы не проверены; заявки не отправляются.':'Demo ma’lumot (pilot). Xizmatlar, manzillar va panduslar tekshirilmagan; arizalar yuborilmaydi.'}</p>
 <div className="grid gap-3 sm:grid-cols-2">{links.map(l=><Link href={l.href} key={l.href} className="card flex items-center gap-4 p-5"><span className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><Icon name={l.icon} size={24}/></span><span><strong className="block">{l.title}</strong><span className="text-sm text-slate-500">{l.sub}</span></span></Link>)}</div></Shell>;
}

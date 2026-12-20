"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icon";
import { Mark } from "@/components/Logo";
import { useI18n } from "@/lib/i18n";
import { useTelegram } from "@/lib/telegram";
import { useApp } from "@/lib/store";

type Panel = "menu" | "notifications" | null;
type Info = "payments" | "history" | "logout" | null;

export function HeaderPanels({ panel, onClose, unread = 0, groupUnread = 0, directUnread = 0 }: { panel: Panel; onClose: () => void; unread?: number; groupUnread?: number; directUnread?: number }) {
  const { lang } = useI18n();
  const ru = lang === "ru";
  const { user } = useTelegram();
  const { profile } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const [info, setInfo] = useState<Info>(null);
  const name = profile.fullName || [user?.first_name, user?.last_name].filter(Boolean).join(" ") || (ru ? "Гость" : "Mehmon");

  useEffect(() => {
    if (!panel) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => ref.current?.querySelector<HTMLElement>("[data-panel-close]")?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      if (e.key !== "Tab" || !ref.current) return;
      const focusable = Array.from(ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]'));
      if (!focusable.length) { e.preventDefault(); return; }
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !ref.current.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(timer); window.removeEventListener("keydown", onKey); document.body.style.overflow = oldOverflow; previouslyFocused?.focus(); };
  }, [panel, onClose]);

  useEffect(() => { setInfo(null); }, [panel]);
  if (!panel || typeof document === "undefined") return null;

  const entries = [
    { icon: "receipt", label: ru ? "Заявки" : "Arizalar", href: "/profile/section/requests" },
    { icon: "list", label: ru ? "Сохранённые услуги" : "Saqlangan xizmatlar", href: "/profile/section/plan" },
    { icon: "settings", label: ru ? "Настройки" : "Sozlamalar", href: "/profile/section/settings" },
    { icon: "info", label: ru ? "Поддержка" : "Yordam va Mahalla kabineti", href: "/profile/section/support" },
  ];
  const infoText = info === "logout"
    ? (ru ? "В этом демо нет входа в аккаунт, поэтому выйти пока нельзя. Данные на устройстве не удаляются." : "Bu demoda hisobga kirish mavjud emas, shuning uchun chiqish hozircha ishlamaydi. Qurilmadagi ma’lumotlar o‘chirilmaydi.")
    : (ru ? "Платёжная система пока не подключена. Реальных платежей и истории операций здесь нет." : "To‘lov tizimi hali ulanmagan. Bu yerda haqiqiy to‘lovlar va operatsiyalar tarixi mavjud emas.");

  return createPortal(
    <div className={`fixed inset-0 z-[150] flex ${panel === "menu" ? "justify-start" : "items-start justify-end"}`} onMouseDown={onClose}>
      <div aria-hidden className="absolute inset-0 bg-[#122e2c]/45 backdrop-blur-[2px]" />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={panel === "menu" ? (ru ? "Меню" : "Menyu") : (ru ? "Уведомления" : "Bildirishnomalar")}
        onMouseDown={e => e.stopPropagation()}
        className={panel === "menu" ? "relative flex h-[100dvh] w-[min(88vw,380px)] flex-col overflow-y-auto bg-[#f7f9f8] shadow-2xl" : "relative mx-3 mt-[max(12px,env(safe-area-inset-top))] w-full max-w-sm overflow-hidden rounded-[24px] bg-white shadow-2xl"}>
        {panel === "menu" ? <>
          <div className="border-b border-[#e7eeeb] bg-white px-5 pb-5 pt-[max(20px,env(safe-area-inset-top))]">
            <div className="mb-6 flex items-center justify-between"><span className="flex items-center gap-2.5"><Mark size={28}/><span className="text-[15px] font-bold tracking-tight text-[#1d3b35]">Mening Mahallam</span></span><button data-panel-close onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-[#f2f5f3] text-[#486158]" aria-label={ru ? "Закрыть меню" : "Menyuni yopish"}><Icon name="close" size={20}/></button></div>
            <Link href="/profile/details" onClick={onClose} className="flex items-center gap-3 rounded-2xl bg-[#edf5f1] p-3.5 transition hover:bg-[#e5f1eb]">
              <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-[#b8d7c7] bg-[#176b59] text-lg font-bold text-white">{user?.photo_url ? <img src={user.photo_url} alt="" className="h-full w-full object-cover" /> : name.charAt(0).toUpperCase()}</span>
              <span className="min-w-0 flex-1"><strong className="block truncate text-[16px] text-[#163c33]">{name}</strong><span className="mt-0.5 block truncate text-[13px] text-[#71847b]">{profile.phone || (ru ? "Номер телефона не указан" : "Telefon raqami ko‘rsatilmagan")}</span></span><span className="text-xl text-[#83a095]" aria-hidden>›</span>
            </Link>
          </div>
          <div className="flex-1 px-4 py-5">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[.13em] text-[#94a59e]">{ru ? "Личный кабинет" : "Shaxsiy kabinet"}</p>
            <nav aria-label={ru ? "Разделы меню" : "Menyu bo‘limlari"} className="space-y-1">
              {entries.map(item => {
                const content = <><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#31725e] shadow-sm"><Icon name={item.icon} size={19}/></span><span className="min-w-0 flex-1 text-left text-[15px] font-semibold text-[#29443b]">{item.label}</span><span className="text-xl font-normal text-[#a2b2aa]" aria-hidden>›</span></>;
                return <Link key={item.label} href={item.href} onClick={onClose} className="flex min-h-[56px] items-center gap-3 rounded-2xl px-2 transition hover:bg-[#eaf2ee]">{content}</Link>;
              })}
            </nav>
            {info && <div role="status" className="mt-3 rounded-2xl border border-[#e7dbc3] bg-[#fffaf0] p-4 text-[13px] leading-relaxed text-[#705a35]"><strong className="mb-1 block">{info === "logout" ? (ru ? "Выход" : "Profildan chiqish") : info === "payments" ? (ru ? "Платежи" : "To‘lovlar") : (ru ? "История платежей" : "To‘lovlar tarixi")}</strong>{infoText}</div>}
          </div>
          <div className="border-t border-[#e7eeeb] px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3"><button type="button" onClick={() => setInfo("logout")} className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-2 text-left text-[15px] font-semibold text-[#bc5a51] hover:bg-red-50"><Icon name="logout" size={20}/>{ru ? "Выйти из профиля" : "Profildan chiqish"}</button><p className="px-2 pt-1 text-[11px] text-[#9aa9a2]">Mening Mahallam · Demo</p></div>
        </> : <>
          <div className="flex items-center justify-between border-b border-[#edf1ef] px-5 py-4"><div><p className="text-[11px] font-bold uppercase tracking-[.12em] text-[#91a49a]">Mening Mahallam</p><h2 className="mt-1 text-lg font-bold text-[#1b3f35]">{ru ? "Уведомления" : "Bildirishnomalar"}</h2></div><button data-panel-close onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-[#f2f5f3] text-[#486158]" aria-label={ru ? "Закрыть уведомления" : "Bildirishnomalarni yopish"}><Icon name="close" size={20}/></button></div>
          {unread > 0 ? <div className="divide-y divide-[#edf3f6]">
            {groupUnread > 0 && <Link onClick={onClose} href="/chat/community?open=group" className="flex min-h-[80px] items-center gap-3 px-6 py-4 hover:bg-[#f1f8fb]"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e2f3fa] text-[#0071bc]"><Icon name="group" size={23}/></span><span><strong className="block text-sm">{ru ? "Группа махалли" : "Mahalla guruhi"}</strong><span className="text-xs text-[#657a83]">{ru ? `Новых сообщений: ${groupUnread}` : `${groupUnread} ta yangi xabar`}</span></span></Link>}
            {directUnread > 0 && <Link onClick={onClose} href="/chat/community" className="flex min-h-[80px] items-center gap-3 px-6 py-4 hover:bg-[#f1f8fb]"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e2f3fa] text-[#0071bc]"><Icon name="chat" size={23}/></span><span><strong className="block text-sm">{ru ? "Личные сообщения" : "Shaxsiy xabarlar"}</strong><span className="text-xs text-[#657a83]">{ru ? `Новых сообщений: ${directUnread}` : `${directUnread} ta yangi xabar`}</span></span></Link>}
          </div> : <div className="px-6 py-10 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-[22px] bg-[#edf6f1] text-[#397d64]"><Icon name="bell" size={28}/></span><h3 className="mt-4 font-bold text-[#27463b]">{ru ? "Пока ничего нет" : "Hozircha bildirishnomalar yo‘q"}</h3><p className="mx-auto mt-2 max-w-[260px] text-[13px] leading-relaxed text-[#7b8d84]">{ru ? "Новые сообщения отображаются в приложении." : "Yangi xabarlar ilova ichida ko‘rsatiladi."}</p></div>}
        </>}
      </div>
    </div>, document.body,
  );
}

"use client";

import { Shell, BackLink } from "@/components/Shell";
import { ProfileDetails } from "@/components/ProfileDetails";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function PersonalDetailsPage() {
  const { lang } = useI18n();
  return (
    <Shell showHeader={false} showBottomNav={false}>
      <BackLink href="/profile" />
      <h1 className="mb-4 px-1 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#1c1c1e]">
        {lang === "ru" ? "Личные данные" : "Shaxsiy ma’lumotlar"}
      </h1>
      <Link href="/profile/register" className="mb-4 flex min-h-12 items-center justify-center rounded-xl bg-[#0071bc] px-4 text-sm font-semibold text-white">{lang === "ru" ? "Регистрация" : "Ro‘yxatdan o‘tish"}</Link>
      <ProfileDetails />
    </Shell>
  );
}

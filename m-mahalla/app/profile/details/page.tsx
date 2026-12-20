"use client";

import { Shell, BackLink } from "@/components/Shell";
import { ProfileDetails } from "@/components/ProfileDetails";
import { useI18n } from "@/lib/i18n";

export default function PersonalDetailsPage() {
  const { lang } = useI18n();
  return (
    <Shell showHeader={false} showBottomNav={false}>
      <BackLink href="/profile" />
      <h1 className="mb-4 px-1 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#1c1c1e]">
        {lang === "ru" ? "Личные данные" : "Shaxsiy ma’lumotlar"}
      </h1>
      <ProfileDetails />
    </Shell>
  );
}

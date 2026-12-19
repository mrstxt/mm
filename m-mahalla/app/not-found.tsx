"use client";

import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <Shell>
      <div className="card p-8 text-center">
        <div className="mb-3 flex justify-center"><Mark size={56} /></div>
        <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-[#1c1c1e]">{t("err.title")}</h1>
        <Link href="/" className="btn-primary mt-4">
          {t("err.home")}
        </Link>
      </div>
    </Shell>
  );
}

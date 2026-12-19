"use client";

import Link from "next/link";
import { Shell } from "@/components/Shell";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <Shell>
      <div className="card p-8 text-center">
        <p className="mb-2 text-4xl">🧭</p>
        <h1 className="text-lg font-extrabold text-ink">{t("err.title")}</h1>
        <Link href="/" className="btn-primary mt-4">
          {t("err.home")}
        </Link>
      </div>
    </Shell>
  );
}

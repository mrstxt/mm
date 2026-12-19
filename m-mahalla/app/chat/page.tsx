"use client";

import React from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Mark } from "@/components/Logo";
import { Icon } from "@/components/Icon";
import { useI18n, bi } from "@/lib/i18n";
import { ANNOUNCEMENTS } from "@/lib/data";

/* 4-rasm uslubidagi suhbatlar ro'yxati:
   avatar · nom + ko'rinish · o'ngda vaqt · yashil o'qilmagan belgisi */

type Row = {
  id: string;
  href: string;
  name: string;
  preview: string;
  time: string;
  unread: number;
  kind: "ai" | "coordinator" | "employee";
};

export default function ChatListPage() {
  const { t, lang } = useI18n();

  const rows: Row[] = [
    {
      id: "ai",
      href: "/chat/ai",
      name: "Mahalla AI",
      preview: t("chat.aiPreview"),
      time: "12:27",
      unread: 1,
      kind: "ai",
    },
    {
      id: "coordinator",
      href: "/chat/ai",
      name: t("chat.coordinator"),
      preview: bi(ANNOUNCEMENTS[0]?.text ?? { uz: "", ru: "" }, lang),
      time: "13:15",
      unread: 2,
      kind: "coordinator",
    },
    {
      id: "employee",
      href: "/chat/ai",
      name: t("chat.employee"),
      preview: bi(ANNOUNCEMENTS[1]?.text ?? { uz: "", ru: "" }, lang),
      time: "14:42",
      unread: 0,
      kind: "employee",
    },
  ];

  return (
    <Shell>
      <div className="mb-4 px-1">
        <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[#1c1c1e]">
          {t("chat.title")}
        </h1>
      </div>

      <div className="card overflow-hidden">
        {rows.map((r, i) => (
          <Link
            key={r.id}
            href={r.href}
            className={`flex items-center gap-3 px-4 py-3.5 transition active:bg-black/[.03] ${
              i > 0 ? "border-t border-[#3c3c43]/10" : ""
            }`}
          >
            {/* Avatar */}
            <span
              className={`flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full ${
                r.kind === "ai" ? "bg-white" : ""
              }`}
              style={
                r.kind === "ai"
                  ? { boxShadow: "0 1px 3px rgba(0,0,0,.12)" }
                  : r.kind === "coordinator"
                    ? { background: "rgba(52,199,89,.14)", color: "#1b8a4b" }
                    : { background: "rgba(0,113,188,.12)", color: "#0071bc" }
              }
              aria-hidden
            >
              {r.kind === "ai" ? (
                <Mark size={28} />
              ) : (
                <Icon name={r.kind === "coordinator" ? "hand-heart" : "person"} size={23} />
              )}
            </span>

            {/* Matn */}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15.5px] font-bold tracking-[-0.01em] text-[#1c1c1e]">
                {r.name}
              </span>
              <span className="mt-0.5 block truncate text-[13.5px] text-[#3c3c43]/55">
                {r.preview}
              </span>
            </span>

            {/* Vaqt + o'qilmagan */}
            <span className="flex shrink-0 flex-col items-end gap-1.5">
              <time className="text-[12px] text-[#3c3c43]/45">{r.time}</time>
              {r.unread > 0 && (
                <span
                  className="flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold text-white"
                  style={{ background: "#34c759" }}
                >
                  {r.unread}
                </span>
              )}
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-3 px-1 text-center text-[11px] leading-relaxed text-[#3c3c43]/45">
        {t("chat.hint")}
      </p>
    </Shell>
  );
}

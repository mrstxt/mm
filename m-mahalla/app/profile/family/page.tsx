"use client";

import { useRouter } from "next/navigation";
import { FAMILY } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { Icon } from "@/components/Icon";

/* ============================================================
   Mening oilam — xizmatlardagi "Mahallam" hero'si bilan bir
   xil struktura: 3 nuqta, orbita, suzuvchi a'zolar (boshi va
   yaqinlik pilli bilan), marka nishoni, pastda matn + qorong'i
   CTA. Pastda — oila a'zolari ro'yxati.
   ============================================================ */

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function Azo({
  name,
  color,
  color2,
  relation,
  pos,
}: {
  name: string;
  color: string;
  color2: string;
  relation: string;
  pos: string; // absolute pozitsiya klassi
}) {
  return (
    <span className={`absolute flex flex-col items-center gap-1 ${pos}`}>
      <span className="block h-14 w-14 overflow-hidden rounded-full border-2 border-white shadow-md">
        <span
          className="grid h-full w-full place-items-center rounded-full text-[15px] font-bold text-white"
          style={{ background: `linear-gradient(160deg, ${color}, ${color2})` }}
        >
          {initials(name)}
        </span>
      </span>
      <span className="whitespace-nowrap rounded-full bg-[#3b2a1e] px-2.5 py-1 text-[11px] font-medium text-white shadow-sm">
        {relation}
      </span>
    </span>
  );
}

export default function FamilyPage() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const members = FAMILY;

  return (
    <div className="pb-6">
      {/* ——— Sarlavha ——— */}
      <div className="flex items-center gap-3 px-5 pt-4">
        <button
          aria-label={t("common.back")}
          onClick={() => router.replace("/profile")}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[20px] text-[#1c1c1e] shadow-sm active:bg-[#f2f2f7]"
        >
          ‹
        </button>
        <h1 className="mb-0">{t("family.title")}</h1>
      </div>

      <p className="mx-4 mt-4 rounded-2xl border border-[#eadfc7] bg-[#fffaf0] p-3 text-sm leading-relaxed text-[#705a35]">{lang === "ru" ? "Демо: члены семьи вымышлены, настоящие данные не подключены." : "Demo: oila a’zolari namunaviy, haqiqiy ma’lumotlar ulanmagan."}</p>
      {/* ——— «Mahallam» uslubidagi hero ——— */}
      <section className="mt-3 px-4">
        <div
          className="overflow-hidden rounded-3xl"
          style={{
            background: "linear-gradient(180deg,#fbe9dc 0%,#fdf3ea 62%,#ffffff 100%)",
            border: "0.5px solid rgba(60,60,67,.08)",
          }}
        >
          {/* 3 nuqta — bosqich indikatori */}
          <div className="flex gap-1.5 px-4 pt-4" aria-hidden>
            <span className="h-1 flex-1 rounded-full bg-[#3b2a1e]" />
            <span className="h-1 flex-1 rounded-full bg-white/70" />
            <span className="h-1 flex-1 rounded-full bg-white/70" />
          </div>

          {/* Aylanma yo'nalishli floating a'zolar */}
          <div className="relative h-[208px] w-full" aria-hidden>
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 340 208" fill="none" preserveAspectRatio="none">
              <ellipse cx="170" cy="104" rx="140" ry="72" stroke="rgba(255,255,255,.85)" strokeWidth="1.5" strokeDasharray="3 7" />
              <ellipse cx="170" cy="104" rx="98" ry="50" stroke="rgba(59,42,30,.12)" strokeWidth="1.5" strokeDasharray="3 7" />
              <path d="M188 128c14 8 30 10 44 4" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
              <path d="M236 126l-8 4 6 6" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M64 44l2.6 7.4L74 54l-7.4 2.6L64 64l-2.6-7.4L54 54l7.4-2.6L64 44Z" fill="#fff" />
              <path d="M286 78l2 5.8 5.8 2-5.8 2-2 5.8-2-5.8-5.8-2 5.8-2 2-5.8Z" fill="#fff" />
              <path d="M242 40l1.6 4.6 4.6 1.6-4.6 1.6-1.6 4.6-1.6-4.6-4.6-1.6 4.6-1.6 1.6-4.6Z" fill="rgba(255,255,255,.9)" />
            </svg>

            <Azo {...members[0]} relation={members[0].relation[lang]} pos="left-[6%] top-[3%]" />
            <Azo {...members[3]} relation={members[3].relation[lang]} pos="right-[7%] top-[2%]" />
            <Azo {...members[1]} relation={members[1].relation[lang]} pos="left-[3%] top-[46%]" />
            <Azo {...members[2]} relation={members[2].relation[lang]} pos="bottom-[4%] right-[4%]" />
            <Azo {...members[4]} relation={members[4].relation[lang]} pos="bottom-[3%] left-[18%]" />

            {/* Marka nishoni */}
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-lg">
              <span className="flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ background: "#3b2a1e" }}>
                <Icon name="hand-heart" size={13} strokeWidth={2.4} />
              </span>
              <span className="text-[15px] font-bold tracking-[-0.01em] text-[#1c1c1e]">
                {t("family.title")}
              </span>
            </div>
          </div>

          {/* Matn + CTA */}
          <div className="px-5 pb-6 text-center">
            <h2 className="text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-[#1c1c1e]">
              {t("family.head")}
            </h2>
            <p className="mx-auto mt-2 max-w-[19rem] text-[14px] leading-snug text-[#3c3c43]/60">
              {t("family.sub")}
            </p>
            <button
              className="mt-5 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold text-white shadow-lg transition active:opacity-85"
              style={{ background: "#3b2a1e" }}
              onClick={() =>
                document.getElementById("family-members")?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            >
              {t("family.cta")} <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      </section>

      {/* ——— A'zolar ro'yxati ——— */}
      <section id="family-members" className="mt-6 px-5">
        <div className="flex items-baseline justify-between">
          <h2 className="mb-0">{t("family.title")}</h2>
          <span className="text-[13px] text-[#6e6e73]">
            {members.length} {t("family.members")}
          </span>
        </div>

        <div className="card mt-3 overflow-hidden px-0">
          {members.map((m, i) => (
            <div
              key={m.id}
              className="flex items-center gap-3 px-4 py-3.5"
              style={{ borderTop: i ? "1px solid #f2f2f7" : undefined }}
            >
              <span className="h-11 w-11 shrink-0 overflow-hidden rounded-full">
                <span
                  className="grid h-full w-full place-items-center rounded-full text-[14px] font-bold text-white"
                  style={{ background: `linear-gradient(160deg, ${m.color}, ${m.color2})` }}
                >
                  {initials(m.name)}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold text-[#1c1c1e]">
                  {m.name}
                </span>
                <span className="block text-[12px] text-[#6e6e73]">
                  {m.relation[lang]} · {m.age} {t("family.yosh")}
                </span>
              </span>

            </div>
          ))}
        </div>

        <div className="mt-3 px-1 text-[12px] text-[#8e8e93]">
          {lang === "uz"
            ? "Bu ma’lumotlar namunaviy va tahrirlanmaydi."
            : "Это пример данных; редактирование недоступно."}
        </div>

        <button
          className="mt-4 w-full rounded-xl bg-[#1c1c1e] px-4 py-3.5 text-[15px] font-semibold text-white active:opacity-85"
          onClick={() => router.replace("/profile")}
        >
          {lang === "uz" ? "Profilga qaytish" : "Вернуться в профиль"}
        </button>
      </section>
    </div>
  );
}

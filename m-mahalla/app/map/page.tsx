"use client";

import dynamic from "next/dynamic";
import React, { useCallback, useState } from "react";
import { Shell } from "@/components/Shell";
import { useI18n, bi } from "@/lib/i18n";
import { BARRIERS, INSTITUTIONS, NEIGHBOR_REQUESTS, type Layer } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";
import { Icon } from "@/components/Icon";
import { LAYER_COLOR, STATUS_COLOR, initials } from "@/lib/theme";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[55vh] w-full items-center justify-center rounded-2xl bg-brand-50 text-sm text-brand-500">
      Xarita yuklanmoqda…
    </div>
  ),
});
import type { PickInfo } from "@/components/MapView";

type Pick = PickInfo;

export default function MapPage() {
  const { t, lang } = useI18n();
  const { tg } = useTelegram();
  const [layers, setLayers] = useState<Record<Layer, boolean>>({
    institutions: true,
    barriers: true,
    requests: true,
  });
  const [pick, setPick] = useState<Pick | null>(null);
  const [view, setView] = useState<"map" | "list">("map");
  const [reportDone, setReportDone] = useState(false);

  const toggle = (l: Layer) => {
    haptic(tg);
    setLayers((p) => ({ ...p, [l]: !p[l] }));
  };

  const onPick = useCallback((p: Pick) => setPick(p), []);

  const chips: { id: Layer; icon: string }[] = [
    { id: "institutions", icon: "building" },
    { id: "barriers", icon: "construction" },
    { id: "requests", icon: "hand-heart" },
  ];

  const FILTERS = (
    <>
      {chips.map((c) => (
        <button
          key={c.id}
          onClick={() => toggle(c.id)}
          className="chip pointer-events-auto shrink-0 transition active:opacity-80"
          style={
            layers[c.id]
              ? { background: "#1c1c1e", color: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,.22)" }
              : {
                  background: "rgba(255,255,255,.92)",
                  color: "#3c3c43",
                  border: "0.5px solid rgba(60,60,67,.14)",
                  boxShadow: "0 1px 4px rgba(0,0,0,.12)",
                  backdropFilter: "blur(8px)",
                }
          }
        >
          <Icon name={c.icon} size={15} />
          {c.id === "institutions"
            ? t("map.institutions")
            : c.id === "barriers"
              ? t("map.barriers")
              : t("map.requests")}
        </button>
      ))}
      <button
        className="pointer-events-auto ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition active:opacity-80"
        style={{ background: "#1c1c1e", boxShadow: "0 2px 6px rgba(0,0,0,.25)" }}
        aria-label={t("map.report")}
        title={t("map.report")}
        onClick={() => {
          setReportDone(true);
          haptic(tg, "medium");
          setTimeout(() => setReportDone(false), 2600);
        }}
      >
        <Icon name="plus" size={17} strokeWidth={2.4} />
      </button>
    </>
  );

  return (
    <Shell>
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[#1c1c1e]">
          {t("nav.map")}
        </h1>
        <div className="segmented" role="tablist">
          <button role="tab" aria-selected={view === "map"} onClick={() => setView("map")}>
            <span className="inline-flex items-center gap-1"><Icon name="map" size={14} /> {t("common.map")}</span>
          </button>
          <button role="tab" aria-selected={view === "list"} onClick={() => setView("list")}>
            <span className="inline-flex items-center gap-1"><Icon name="list" size={14} /> {t("common.list")}</span>
          </button>
        </div>
      </div>

      {/* Qatlam chiplari — spec 3.2: xarita ustida suzuvchi filtrlar */}
      {view === "map" ? (
        <div className="relative">
          <div
            className="no-scrollbar pointer-events-none absolute inset-x-0 top-0 z-[600] flex items-center gap-2 overflow-x-auto pt-2"
            style={{ paddingLeft: 46, paddingRight: 8 }}
          >
            {FILTERS}
          </div>
          <MapView layers={layers} selectedId={pick?.id} onPick={onPick} />
        </div>
      ) : (
        <div className="no-scrollbar mb-3 flex items-center gap-2 overflow-x-auto px-1 pb-0.5">
          {FILTERS}
        </div>
      )}

      {view === "list" && (
        <div className="space-y-2">
          {layers.institutions &&
            INSTITUTIONS.map((i) => (
              <button
                key={i.id}
                className="card w-full p-4 text-left"
                onClick={() =>
                  setPick({
                    id: i.id,
                    layer: "institutions",
                    icon: "building",
                    title: bi(i.name, lang),
                    body: `${bi(i.hours, lang)}\n${bi(i.entranceNote ?? { uz: "", ru: "" }, lang)}`,
                    status:
                      i.status === "confirmed"
                        ? t("map.confirmed")
                        : i.status === "resident"
                          ? t("map.resident")
                          : t("map.noData"),
                  })
                }
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-ink">{bi(i.name, lang)}</span>
                  <StatusDot status={i.status} />
                </div>
                <p className="mt-0.5 text-[13px] text-[#3c3c43]/55">{bi(i.hours, lang)}</p>
              </button>
            ))}
          {layers.barriers &&
            BARRIERS.map((b) => (
              <button
                key={b.id}
                className="card w-full border-amber-200 p-4 text-left"
                onClick={() =>
                  setPick({
                    id: b.id,
                    layer: "barriers",
                    icon: "construction",
                    title: bi(b.name, lang),
                    body: bi(b.note, lang),
                    status:
                      b.status === "confirmed"
                        ? t("map.confirmed")
                        : b.status === "resident"
                          ? t("map.resident")
                          : t("map.noData"),
                  })
                }
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-ink">{bi(b.name, lang)}</span>
                  <StatusDot status={b.status} />
                </div>
                <p className="mt-0.5 text-[13px] text-[#3c3c43]/55">{bi(b.note, lang)}</p>
              </button>
            ))}
          {layers.requests &&
            NEIGHBOR_REQUESTS.map((r) => (
              <div key={r.id} className="card border-aqua-200 p-4">
                <span className="text-sm font-bold text-ink">{bi(r.kind, lang)}</span>
                <p className="mt-0.5 text-[13px] text-[#3c3c43]/55">
                  <span className="font-semibold text-[#1c1c1e]">{r.author}</span> · {bi(r.zone, lang)} · {bi(r.time, lang)}
                </p>
                {r.detourMin && (
                  <p className="mt-1 text-xs font-semibold text-aqua-700">
                    <span className="inline-flex items-center gap-1"><Icon name="clock" size={13} /> {t("help.baseRoute")}</span> {r.baseMin}′ → {t("help.withPoint")} {r.viaMin}′ · {t("help.extra")}
                  </p>
                )}
              </div>
            ))}
          {!layers.institutions && !layers.barriers && !layers.requests && (
            <p className="card p-4 text-center text-[14px] text-[#3c3c43]/55">
              {t("map.emptyList")}
            </p>
          )}
        </div>
      )}

      {/* Yaqin atrofda ogohlantirish — Apple uslubidagi alert qatori */}
      <section className="mb-5 mt-4">
        <div className="mb-1 flex items-center gap-2 px-1">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
            style={{ background: "rgba(255,149,0,.14)", color: "#b35c00" }}
            aria-hidden
          >
            <Icon name="warning" size={16} />
          </span>
          <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#1c1c1e]">
            {t("map.alertTitle")}
          </h2>
        </div>
        <p className="mb-3 px-1 text-[13px] leading-snug text-[#3c3c43]/55">
          {t("map.alertSub")}
        </p>
        <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
          {/* Qo'shish */}
          <button
            className="flex w-[100px] shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#3c3c43]/20 bg-white/60 py-5 text-[#3c3c43]/55 transition active:opacity-75"
            onClick={() => {
              setReportDone(true);
              haptic(tg, "medium");
              setTimeout(() => setReportDone(false), 2600);
            }}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f2f7]">
              <Icon name="plus" size={18} />
            </span>
            <span className="text-[13px] font-semibold">{t("common.add")}</span>
          </button>
          {/* Qo'shnilar kartalari */}
          {NEIGHBOR_REQUESTS.map((r) => (
            <button
              key={r.id}
              className="card w-[150px] shrink-0 p-3 text-left transition active:opacity-80"
              onClick={() =>
                setPick({
                  id: r.id,
                  layer: "requests",
                  initials: initials(r.author),
                  title: bi(r.kind, lang),
                  body: `${r.author}\n${bi(r.zone, lang)}\n${bi(r.time, lang)}${
                    r.detourMin ? `\n${t("help.extra")}` : ""
                  }`,
                  status: t("map.requests"),
                })
              }
            >
              <span
                className="mb-2 flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-bold text-white"
                style={{ background: LAYER_COLOR.requests }}
                aria-hidden
              >
                {initials(r.author)}
              </span>
              <p className="truncate text-[14px] font-semibold text-[#1c1c1e]">
                {r.author.split(" ")[0]}
              </p>
              <p className="truncate text-[12px] text-[#3c3c43]/55">
                {bi(r.kind, lang)}
              </p>
            </button>
          ))}
        </div>
      </section>

      <p className="mt-3 text-center text-[12px] text-[#3c3c43]/45">{t("map.detour")}</p>

      {/* Pastki kartochka — 3-rasm uslubidagi varaq */}
      {pick && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[74px] z-40 mx-auto max-w-3xl px-4">
          <div
            className="pointer-events-auto card rounded-3xl p-3.5"
            style={{ boxShadow: "0 12px 44px -14px rgba(0,0,0,.32)" }}
            role="dialog"
            aria-label={pick.title}
          >
            <div className="flex gap-3">
              {/* Miniatyra */}
              <span
                className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl"
                style={
                  pick.initials
                    ? { background: LAYER_COLOR[pick.layer], color: "#fff" }
                    : { background: `${LAYER_COLOR[pick.layer]}1a`, color: LAYER_COLOR[pick.layer] }
                }
                aria-hidden
              >
                {pick.initials ? (
                  <span className="text-[15px] font-bold">{pick.initials}</span>
                ) : (
                  <Icon name={pick.icon ?? "pin"} size={24} />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="badge"
                    style={{ background: `${LAYER_COLOR[pick.layer]}1a`, color: LAYER_COLOR[pick.layer] }}
                  >
                    <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full" style={{ background: LAYER_COLOR[pick.layer] }} />
                    {pick.layer === "institutions"
                      ? t("map.institutions")
                      : pick.layer === "barriers"
                        ? t("map.barriers")
                        : t("map.requests")}
                  </span>
                  <button
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f2f2f7] text-[#3c3c43]/60 transition active:opacity-60"
                    aria-label={t("common.close")}
                    onClick={() => setPick(null)}
                  >
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden>
                      <path d="M1.5 1.5l8 8M9.5 1.5l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
                <p className="mt-1 truncate text-[15px] font-bold tracking-[-0.01em] text-[#1c1c1e]">
                  {pick.title}
                </p>
                <p className="mt-0.5 line-clamp-2 whitespace-pre-line text-[13px] leading-snug text-[#3c3c43]/60">
                  {pick.body}
                </p>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button className="btn-ghost flex-1 py-2.5 text-[14px]" onClick={() => setPick(null)}>
                {t("common.close")}
              </button>
              <button
                className="btn-primary flex-1 py-2.5 text-[14px]"
                onClick={() => {
                  setPick(null);
                  setReportDone(true);
                  setTimeout(() => setReportDone(false), 2600);
                }}
              >
                <span className="inline-flex items-center gap-1.5"><Icon name="warning" size={15} /> {t("map.notify")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {reportDone && (
        <div className="fixed bottom-28 left-1/2 z-50 flex -translate-x-1/2 items-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-lg" style={{ background: "#1b8a4b" }}>
          <span className="inline-flex items-center gap-1.5"><Icon name="check" size={15} /> {t("map.reportDone")}</span>
        </div>
      )}
    </Shell>
  );
}

function StatusDot({ status }: { status: "confirmed" | "resident" | "none" }) {
  return (
    <span
      className="inline-block h-2.5 w-2.5 rounded-full"
      style={{ background: STATUS_COLOR[status] }}
      aria-hidden
    />
  );
}

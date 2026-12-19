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

type Pick = { title: string; body: string; status: string };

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

      {/* Qatlamlar */}
      <div className="mb-3 flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c.id}
            onClick={() => toggle(c.id)}
            className={`chip transition ${
              layers[c.id] ? "text-white" : "bg-white"
            }`}
            style={
              layers[c.id]
                ? { background: LAYER_COLOR[c.id], boxShadow: "0 1px 2px rgba(0,0,0,.15)" }
                : { border: "0.5px solid rgba(60,60,67,.12)", color: LAYER_COLOR[c.id] }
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
          className="chip text-[#0d73a8]"
          style={{ background: "rgba(41,171,226,.12)", border: "0.5px solid rgba(41,171,226,.3)" }}
          onClick={() => {
            setReportDone(true);
            haptic(tg, "medium");
            setTimeout(() => setReportDone(false), 2600);
          }}
        >
          <Icon name="plus" size={15} /> {t("map.report")}
        </button>
      </div>

      {view === "map" ? (
        <MapView layers={layers} onPick={onPick} />
      ) : (
        <div className="space-y-2">
          {layers.institutions &&
            INSTITUTIONS.map((i) => (
              <button
                key={i.id}
                className="card w-full p-4 text-left"
                onClick={() =>
                  setPick({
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

      {/* Kartochka */}
      {pick && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40"
          onClick={() => setPick(null)}
        >
          <div
            className="safe-bottom w-full max-w-lg rounded-t-3xl bg-white p-5 pb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-brand-100" />
            <div className="mb-1 flex items-start justify-between gap-3">
              <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-[#1c1c1e]">{pick.title}</h2>
              <span className="chip shrink-0 bg-brand-50 text-brand-700">{pick.status}</span>
            </div>
            <p className="whitespace-pre-line text-[14px] leading-relaxed text-[#3c3c43]/75">
              {pick.body}
            </p>
            <div className="mt-4 flex gap-2">
              <button className="btn-ghost flex-1" onClick={() => setPick(null)}>
                {t("common.close")}
              </button>
              <button
                className="btn-primary flex-1"
                onClick={() => {
                  setPick(null);
                  setReportDone(true);
                  setTimeout(() => setReportDone(false), 2600);
                }}
              >
                <span className="inline-flex items-center gap-1.5"><Icon name="warning" size={16} /> {t("map.report")}</span>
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

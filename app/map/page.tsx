"use client";

import dynamic from "next/dynamic";
import React, { useCallback, useState } from "react";
import { Shell } from "@/components/Shell";
import { useI18n, bi } from "@/lib/i18n";
import { BARRIERS, INSTITUTIONS, NEIGHBOR_REQUESTS, type Layer } from "@/lib/data";
import { haptic, useTelegram } from "@/lib/telegram";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[55vh] w-full items-center justify-center rounded-2xl bg-brand-50 text-sm text-brand-500">
      🗺️ Xarita yuklanmoqda…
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
    requests: false,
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
    { id: "institutions", icon: "🏢" },
    { id: "barriers", icon: "🚧" },
    { id: "requests", icon: "🤝" },
  ];

  return (
    <Shell>
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-ink">{t("nav.map")}</h1>
        <div className="flex rounded-full bg-white p-0.5 text-xs font-bold shadow-sm ring-1 ring-brand-100">
          <button
            className={`rounded-full px-3 py-1.5 ${view === "map" ? "bg-brand-600 text-white" : "text-slate-500"}`}
            onClick={() => setView("map")}
          >
            🗺 {t("common.map")}
          </button>
          <button
            className={`rounded-full px-3 py-1.5 ${view === "list" ? "bg-brand-600 text-white" : "text-slate-500"}`}
            onClick={() => setView("list")}
          >
            ☰ {t("common.list")}
          </button>
        </div>
      </div>

      {/* Qatlamlar */}
      <div className="mb-3 flex flex-wrap gap-2">
        {chips.map((c) => (
          <button
            key={c.id}
            onClick={() => toggle(c.id)}
            className={`chip border ${
              layers[c.id]
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-brand-200 bg-white text-slate-600"
            }`}
          >
            <span aria-hidden>{c.icon}</span>
            {c.id === "institutions"
              ? t("map.institutions")
              : c.id === "barriers"
                ? t("map.barriers")
                : t("map.requests")}
          </button>
        ))}
        <button
          className="chip border border-aqua-600 bg-aqua-50 text-aqua-800"
          onClick={() => {
            setReportDone(true);
            haptic(tg, "medium");
            setTimeout(() => setReportDone(false), 2600);
          }}
        >
          ＋ {t("map.report")}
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
                <p className="mt-0.5 text-xs text-slate-500">{bi(i.hours, lang)}</p>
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
                <p className="mt-0.5 text-xs text-slate-500">{bi(b.note, lang)}</p>
              </button>
            ))}
          {layers.requests &&
            NEIGHBOR_REQUESTS.map((r) => (
              <div key={r.id} className="card border-aqua-200 p-4">
                <span className="text-sm font-bold text-ink">{bi(r.kind, lang)}</span>
                <p className="mt-0.5 text-xs text-slate-500">
                  {bi(r.zone, lang)} · {bi(r.time, lang)}
                </p>
                {r.detourMin && (
                  <p className="mt-1 text-xs font-semibold text-aqua-700">
                    ⏱ {t("help.baseRoute")} {r.baseMin}′ → {t("help.withPoint")} {r.viaMin}′ · {t("help.extra")}
                  </p>
                )}
              </div>
            ))}
          {!layers.institutions && !layers.barriers && !layers.requests && (
            <p className="card p-4 text-center text-sm text-slate-500">
              {t("map.emptyList")}
            </p>
          )}
        </div>
      )}

      <p className="mt-3 text-center text-[11px] text-slate-400">{t("map.detour")}</p>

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
              <h2 className="text-base font-extrabold text-ink">{pick.title}</h2>
              <span className="chip shrink-0 bg-brand-50 text-brand-700">{pick.status}</span>
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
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
                ⚠️ {t("map.report")}
              </button>
            </div>
          </div>
        </div>
      )}

      {reportDone && (
        <div className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full bg-aqua-700 px-4 py-2 text-sm font-semibold text-white shadow-lg">
          ✓ {t("map.reportDone")}
        </div>
      )}
    </Shell>
  );
}

function StatusDot({ status }: { status: "confirmed" | "resident" | "none" }) {
  const color =
    status === "confirmed" ? "bg-aqua-500" : status === "resident" ? "bg-gold-500" : "bg-slate-300";
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} aria-hidden />;
}

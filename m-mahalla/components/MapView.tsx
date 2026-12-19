"use client";

import React, { useEffect, useRef, useState } from "react";
import { useI18n, bi } from "@/lib/i18n";
import {
  BARRIERS,
  INSTITUTIONS,
  NEIGHBOR_REQUESTS,
  type Layer,
} from "@/lib/data";
import { iconSvg } from "./Icon";
import { LAYER_COLOR, initials } from "@/lib/theme";

/* Leaflet faqat brauzerda — SSR yo'q */
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const KIND_ICON: Record<string, string> = {
  school: "school",
  kindergarten: "child",
  pharmacy: "pill",
  clinic: "clinic",
  inson: "hand-heart",
  mahalla: "mosque",
  employment: "briefcase",
};

const BARRIER_ICON: Record<string, string> = {
  steps: "ladder",
  curb: "brick",
  sidewalk: "construction",
  crossing: "crossing",
  repair: "wrench",
};

/* 3-rasm uslubidagi bubble belgi — rangli doira + oq ikonka + oq halqa */
function bubble(html: string, bg: string): string {
  return `<div style="width:30px;height:30px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px rgba(255,255,255,.92),0 3px 8px rgba(0,0,0,.28)">${html}</div>`;
}

/* Tanlangan belgi yonida oq pill yorlig'i (3-rasm narx yorliqlari kabi) */
function withLabel(badgeHtml: string, label: string): string {
  const safe = label.replace(/</g, "&lt;");
  return `<div style="position:relative;display:inline-block">${badgeHtml}<div style="position:absolute;top:100%;left:50%;transform:translate(-50%,7px);white-space:nowrap;background:#fff;color:#1c1c1e;font-family:-apple-system,BlinkMacSystemFont,sans-serif;font-size:11px;font-weight:700;letter-spacing:-.01em;padding:3px 9px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.22)">${safe}</div></div>`;
}

export type PickInfo = {
  id: string;
  layer: Layer;
  icon?: string;
  initials?: string;
  title: string;
  body: string;
  status: string;
};

type Props = {
  layers: Record<Layer, boolean>;
  selectedId?: string;
  onPick?: (info: PickInfo) => void;
};

export default function MapView({ layers, selectedId, onPick }: Props) {
  const { t, lang } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const groupRef = useRef<L.LayerGroup | null>(null);
  const [ready, setReady] = useState(false);
  /* Audit 1.3: CartoDB asosiy plitkalar, OSM fallback, yuklanishi/ xatolik holati */
  const [tileState, setTileState] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [41.318, 69.279],
      zoom: 14,
      zoomControl: true,
      attributionControl: true,
    });

    const ATTR_C = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';
    const carto = L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      { subdomains: "abcd", maxZoom: 20, attribution: ATTR_C },
    );
    const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    });

    let cartoErrors = 0;
    let osmErrors = 0;
    let fellBack = false;
    let done = false;
    const mark = (v: "ok" | "error") => {
      if (!done) {
        done = true;
        setTileState(v);
      }
    };

    carto.on("tileload", () => mark("ok"));
    carto.on("tileerror", () => {
      cartoErrors += 1;
      if (!fellBack && cartoErrors >= 4) {
        fellBack = true;
        map.removeLayer(carto);
        setTileState("loading");
        osm.addTo(map);
      }
    });
    osm.on("tileload", () => mark("ok"));
    osm.on("tileerror", () => {
      osmErrors += 1;
      if (osmErrors >= 4) mark("error");
    });
    /* 15 soniyada birorta plitka kelmagan bo'lsa — fallbackni sinab ko'ramiz */
    const timeout = window.setTimeout(() => {
      if (!done && !fellBack) {
        fellBack = true;
        map.removeLayer(carto);
        setTileState("loading");
        osm.addTo(map);
      } else if (!done) {
        mark("error");
      }
    }, 15000);

    carto.addTo(map);
    groupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    setReady(true);
    return () => {
      window.clearTimeout(timeout);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready || !groupRef.current) return;
    const g = groupRef.current;
    g.clearLayers();

    const statusLabel = (s: "confirmed" | "resident" | "none") =>
      s === "confirmed"
        ? t("map.confirmed")
        : s === "resident"
          ? t("map.resident")
          : t("map.noData");

    const addMarker = (
      id: string,
      layer: Layer,
      coords: [number, number],
      badgeHtml: string,
      info: Omit<PickInfo, "id" | "layer">,
    ) => {
      const isSelected = selectedId === id;
      const html = isSelected ? withLabel(badgeHtml, info.title) : badgeHtml;
      const m = L.marker(coords, {
        icon: L.divIcon({
          className: "",
          html,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        }),
        zIndexOffset: isSelected ? 1000 : 0,
      });
      m.on("click", () => onPick?.({ id, layer, ...info }));
      m.addTo(g);
    };

    if (layers.institutions) {
      INSTITUTIONS.forEach((i) => {
        addMarker(
          i.id,
          "institutions",
          i.coords,
          bubble(iconSvg(KIND_ICON[i.kind] ?? "building", 15, "#ffffff"), LAYER_COLOR.institutions),
          {
            icon: KIND_ICON[i.kind] ?? "building",
            title: bi(i.name, lang),
            body: `${bi(i.hours, lang)}\n${t("map.entrance")}: ${
              i.entrance === "ramp"
                ? "Pandus — " + (i.entranceNote ? bi(i.entranceNote, lang) : t("map.confirmed"))
                : i.entrance === "steps"
                  ? "Zinapoya — " + (i.entranceNote ? bi(i.entranceNote, lang) : "")
                  : i.entrance === "flat"
                    ? "Tekis — " + (i.entranceNote ? bi(i.entranceNote, lang) : "")
                    : t("map.noData")
            }\n${t("map.source")}: ${i.source} · ${i.checked}`,
            status: statusLabel(i.status),
          },
        );
      });
    }

    if (layers.barriers) {
      BARRIERS.forEach((b) => {
        addMarker(
          b.id,
          "barriers",
          b.coords,
          bubble(iconSvg(BARRIER_ICON[b.kind] ?? "construction", 14, "#ffffff"), LAYER_COLOR.barriers),
          {
            icon: BARRIER_ICON[b.kind] ?? "construction",
            title: bi(b.name, lang),
            body: `${bi(b.note, lang)}\n${t("map.source")}: ${b.source} · ${b.checked}`,
            status: statusLabel(b.status),
          },
        );
      });
    }

    if (layers.requests) {
      NEIGHBOR_REQUESTS.forEach((r) => {
        /* Avatar pin — 3-rasm uslubidagi rangli doira + ba'nd */
        addMarker(
          r.id,
          "requests",
          r.coords,
          bubble(
            `<span style="color:#fff;font-family:-apple-system,BlinkMacSystemFont,sans-serif;font-size:12px;font-weight:700;letter-spacing:.03em">${initials(r.author)}</span>`,
            LAYER_COLOR.requests,
          ),
          {
            initials: initials(r.author),
            title: bi(r.kind, lang),
            body: `${r.author}\n${bi(r.zone, lang)}\n${bi(r.time, lang)}${
              r.detourMin ? `\n${t("help.extra")}` : ""
            }`,
            status: t("help.title"),
          },
        );
      });
    }
  }, [layers, ready, selectedId, lang, t, onPick]);

  return (
    <div className="relative h-[55vh] w-full">
      <div ref={containerRef} className="h-full w-full overflow-hidden rounded-2xl" />
      {tileState !== "ok" && (
        <div
          className="pointer-events-none absolute inset-0 z-[500] grid place-items-center rounded-2xl"
          style={{ background: "rgba(242,242,247,.86)" }}
          role="status"
        >
          {tileState === "loading" ? (
            <div className="flex flex-col items-center gap-2.5 text-[13px] font-medium text-[#636366]">
              <span
                className="h-7 w-7 animate-spin rounded-full border-[3px] border-[#3c3c43]/20"
                style={{ borderTopColor: "var(--brand-primary)" }}
                aria-hidden
              />
              {t("map.loading")}
            </div>
          ) : (
            <div className="flex max-w-[16rem] flex-col items-center gap-1.5 px-6 text-center">
              <span className="text-[13px] font-semibold text-[#1c1c1e]">{t("map.tileError")}</span>
              <span className="text-[12px] text-[#636366]">{t("map.tileErrorSub")}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

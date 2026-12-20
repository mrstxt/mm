"use client";

import React from "react";

/* SF Symbols uslubidagi yagona ikonka tizimi.
   Barcha emoji o'rniga shu komponent ishlatiladi — stroke, currentColor.
   MapView uchun iconSvg() xom SVG qaytaradi. */

const PATHS: Record<string, string> = {
  /* — navigatsiya va umumiy — */
  apps: `<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>`,
  image: `<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="8.5" cy="9" r="1.4"/><path d="m4.5 17 4.5-4 3.2 2.6 3.2-3.7 4.1 5.1"/>`,
  menu: `<path d="M4 7h16M4 12h16M4 17h16"/>`,
  close: `<path d="M6 6l12 12M18 6 6 18"/>`,
  wallet: `<rect x="3.5" y="6" width="17" height="13" rx="3"/><path d="M3.5 9h17M15.5 14h2"/>`,
  receipt: `<path d="M6 3.5h12v17l-3-1.5-3 1.5L9 19l-3 1.5v-17ZM9 8h6M9 12h6M9 16h4"/>`,
  settings: `<circle cx="12" cy="12" r="3"/><path d="m19 13 .9 1.1-1.3 2.3-1.4-.2-1.1 1.1.2 1.4-2.3 1.3L13 19h-2l-1.1.9-2.3-1.3.2-1.4-1.1-1.1-1.4.2L4 14.1l.9-1.1v-2L4 9.9l1.3-2.3 1.4.2 1.1-1.1-.2-1.4L9.9 4l1.1.9h2l1.1-.9 2.3 1.3-.2 1.4 1.1 1.1 1.4-.2L20 9.9 19 11v2Z"/>`,
  logout: `<path d="M10 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H10M14 8l4 4-4 4M18 12H9"/>`,
  car: `<path d="m5 15 1.5-5a3 3 0 0 1 2.9-2h5.2a3 3 0 0 1 2.9 2l1.5 5"/><rect x="3.5" y="14" width="17" height="5" rx="2"/><path d="M7 19v1M17 19v1M7 16.5h.01M17 16.5h.01"/>`,
  home: `<path d="M4 10.8 12 4l8 6.8V19a1.5 1.5 0 0 1-1.5 1.5h-4.2V15h-4.6v5.5H5.5A1.5 1.5 0 0 1 4 19v-8.2Z"/>`,
  compass: `<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2.2 5-5 2.2 2.2-5 5-2.2Z"/>`,
  pin: `<path d="M12 21s6.5-5.5 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.5 12 21 12 21Z"/><circle cx="12" cy="10" r="2.4"/>`,
  map: `<path d="M9 5.5 3.8 7.5v12L9 17.5l6 2 5.2-2v-12L15 7.5 9 5.5Z"/><path d="M9 5.5v12M15 7.5v12"/>`,
  list: `<path d="M8.5 6.5h11M8.5 12h11M8.5 17.5h11"/><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>`,
  chat: `<path d="M20.5 11.8c0 3.8-3.6 6.9-8 6.9a9.6 9.6 0 0 1-2.8-.4L5 20l1.3-3.1A6.7 6.7 0 0 1 4 11.8c0-3.8 3.6-6.9 8-6.9s8.5 3.1 8.5 6.9Z"/>`,
  person: `<circle cx="12" cy="8" r="3.6"/><path d="M5.5 20c.9-3.6 3.4-5.5 6.5-5.5s5.6 1.9 6.5 5.5"/>`,
  group: `<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-3.1 2.7-4.9 5.5-4.9s4.9 1.8 5.5 4.9"/><path d="M16 6.2a3.2 3.2 0 0 1 0 6"/><path d="M17.2 14.9c1.9.5 3.1 1.9 3.5 4.1"/>`,
  search: `<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>`,
  globe: `<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5a13 13 0 0 1 3.6 8.5 13 13 0 0 1-3.6 8.5 13 13 0 0 1-3.6-8.5A13 13 0 0 1 12 3.5Z"/>`,
  mic: `<rect x="9" y="3.5" width="6" height="11.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/>`,
  info: `<circle cx="12" cy="12" r="8.5"/><path d="M12 11.5v5"/><path d="M12 8h.01"/>`,
  plus: `<path d="M12 5.5v13M5.5 12h13"/>`,
  check: `<path d="m5 12.5 4.5 4.5L19 7.5"/>`,
  warning: `<path d="M12 4 21 19.5H3L12 4Z"/><path d="M12 10v4.4"/><path d="M12 17h.01"/>`,
  lock: `<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v1.8"/>`,
  clock: `<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 1.9"/>`,
  link: `<path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.3 1.3"/><path d="M13.5 10.5a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3"/>`,
  calendar: `<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>`,
  paperplane: `<path d="M21.5 3.5 3 11l7 2.5 2.5 7 9-17Z"/><path d="M10 13.5 21.5 3.5"/>`,
  pencil: `<path d="M17 3.5a2.1 2.1 0 0 1 3 3L7.5 19 3 20.5 4.5 16 17 3.5Z"/><path d="m14.5 7.5 2.9 2.9"/>`,
  bell: `<path d="M12 4a5.5 5.5 0 0 0-5.5 5.5c0 4-1.5 5.5-1.5 5.5h14s-1.5-1.5-1.5-5.5A5.5 5.5 0 0 0 12 4Z"/><path d="M10 18.5a2 2 0 0 0 4 0"/>`,

  /* — qo'llar / yordam — */
  "hand-raised": `<path d="M8.5 12.5V6.2a1.6 1.6 0 0 1 3.2 0v5"/><path d="M11.7 11.2V5.4a1.6 1.6 0 0 1 3.2 0v6"/><path d="M14.9 12V7.5a1.6 1.6 0 0 1 3.2 0v6.7c0 3.6-2.5 6.3-6.1 6.3s-6.1-2.7-6.1-6.3v-2.4a1.6 1.6 0 0 1 3.2 0v1.4"/>`,
  "hand-heart": `<path d="M12 9.6s-2.4-1.5-2.4-3.2A1.7 1.7 0 0 1 12 5.4a1.7 1.7 0 0 1 2.4 1c0 1.7-2.4 3.2-2.4 3.2Z"/><path d="M4.5 13.5 7.5 12l4.5 2.5L16.5 12l3 1.5-2.5 5.5h-10L4.5 13.5Z"/>`,
  "person-cane": `<circle cx="10" cy="5.4" r="2.2"/><path d="M10 8.2v5.3"/><path d="M10 13.5 8 19"/><path d="M10 13.5 12.4 17"/><path d="M10 10h3.2c.9 0 1.6.7 1.6 1.6V17"/><path d="M17.4 17h-2.6"/>`,
  road: `<path d="M8.5 4 6 20"/><path d="M15.5 4 18 20"/><path d="M12 4.5v3M12 10.5v3M12 16.5v3"/>`,
  walk: `<circle cx="13" cy="4.8" r="2"/><path d="m10.5 21 2.3-5.7-2.4-2.5.9-4.5 3.4 1.7 2.7 1.1"/><path d="m11.4 13.6-2.9 2.1L7 21"/><path d="M14.3 11.6 17 13l1.8 3"/>`,

  /* — kategoriyalar — */
  family: `<circle cx="8" cy="7" r="2.5"/><circle cx="16.2" cy="7.6" r="2.1"/><path d="M3.5 19.5c.6-3.2 2.3-5 4.5-5s3.9 1.8 4.5 5"/><path d="M13.4 19.5c.4-2.4 1.6-3.8 3.3-3.8s2.9 1.4 3.3 3.8"/><circle cx="12" cy="11.6" r="1.8"/><path d="M9.9 19.5c.3-1.7 1.1-2.7 2.1-2.7s1.8 1 2.1 2.7"/>`,
  health: `<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8.5v7M8.5 12h7"/>`,
  accessibility: `<circle cx="13.2" cy="4.6" r="1.8"/><path d="M11 8.2 13 9.8l2.8-.7"/><path d="M13 9.8v3.7h3.6l1.7 4.6"/><path d="M17.6 18.6a5.2 5.2 0 1 0-6.8-6.6"/>`,
  house: `<path d="M4 11 12 4l8 7"/><path d="M6.5 9.3V20h11V9.3"/><path d="M10 20v-5h4v5"/>`,
  briefcase: `<rect x="3.5" y="7.5" width="17" height="12.5" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5"/><path d="M3.5 12.5h17"/>`,
  mosque: `<path d="M4.5 20.5v-6.8a7.5 7.5 0 0 1 15 0v6.8"/><path d="M3 20.5h18"/><path d="M12 4V2.5"/><path d="M9.5 20.5v-3.7a2.5 2.5 0 0 1 5 0v3.7"/><path d="M4.5 13.7h15"/>`,

  /* — yordam turlari — */
  pill: `<g transform="rotate(-45 12 12)"><rect x="2.8" y="9.2" width="18.4" height="5.6" rx="2.8"/><path d="M12 9.2v5.6"/></g>`,
  shirt: `<path d="M8.5 4 5 6l1.7 3.5L8.5 8.6V20h7V8.6l1.8.9L19 6l-3.5-2"/><path d="M8.5 4a3.5 3.5 0 0 0 7 0"/>`,
  cart: `<path d="M3.5 4.5h2.2l2.4 10.2h9.3l2.1-7.2H7"/><circle cx="10" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>`,
  landmark: `<path d="M3.5 20.5h17"/><path d="M5.5 20.5V10M9.8 20.5V10M14.2 20.5V10M18.5 20.5V10"/><path d="M3.5 10 12 4.5l8.5 5.5"/>`,

  /* — xarita belgilari — */
  school: `<path d="M4 20.5h16"/><path d="M6 20.5V10l6-4 6 4v10.5"/><path d="M10 20.5v-5h4v5"/><path d="M12 6V2.5"/>`,
  child: `<circle cx="12" cy="6.5" r="3.4"/><path d="M6.5 20.5c.8-3.6 3-5.5 5.5-5.5s4.7 1.9 5.5 5.5"/>`,
  clinic: `<rect x="4.5" y="4.5" width="15" height="16" rx="2"/><path d="M12 8.5v6M9 11.5h6"/><path d="M9 20.5v-3h6v3"/>`,
  building: `<rect x="4.5" y="4.5" width="10" height="15" rx="1.5"/><path d="M14.5 9.5H19a1.5 1.5 0 0 1 1.5 1.5v8.5"/><path d="M7.5 8h4M7.5 12h4M7.5 16h4"/>`,
  construction: `<path d="M10 4.5h4l4.5 15h-13L10 4.5Z"/><path d="M8.4 9.5h7.2"/><path d="M6.9 14.5h10.2"/>`,
  ladder: `<path d="M7.5 20.5V4.5M16.5 20.5V4.5"/><path d="M7.5 8h9M7.5 12h9M7.5 16h9"/>`,
  brick: `<rect x="3.5" y="5.5" width="17" height="5.5" rx="1"/><rect x="3.5" y="13" width="17" height="5.5" rx="1"/><path d="M9 5.5v5.5M15 13v5.5"/>`,
  crossing: `<rect x="4.5" y="3.5" width="15" height="13" rx="2"/><path d="M9 16.5v4M15 16.5v4"/><circle cx="12" cy="7.8" r="1.5"/><path d="M10.5 11.5 12 10l1.5 1.5M12 10v3.5"/>`,
  wrench: `<path d="M14.7 6.3a4.5 4.5 0 0 0-5.9 5.4L4 16.5 7.5 20l4.8-4.8a4.5 4.5 0 0 0 5.4-5.9l-2.8 2.8-2.6-.5-.5-2.6 2.8-2.7Z"/>`,

  /* — kabinet / hisobot — */
  flask: `<path d="M9.5 3.5h5"/><path d="M10 3.5v6L5.6 18.2A2 2 0 0 0 7.3 21h9.4a2 2 0 0 0 1.7-2.8L14 9.5v-6"/><path d="M7.7 14.5h8.6"/>`,
  chart: `<path d="M4 20.5h16"/><rect x="5.5" y="12" width="3.5" height="6" rx="1"/><rect x="10.5" y="8" width="3.5" height="10" rx="1"/><rect x="15.5" y="4.5" width="3.5" height="13.5" rx="1"/>`,
  medic: `<circle cx="10" cy="7" r="3"/><path d="M4.5 20c.7-3.4 2.9-5.3 5.5-5.3 1.2 0 2.3.4 3.2 1.2"/><path d="M17 13.5v5M14.5 16h5"/>`,
};

export type IconName = string;

export function Icon({
  name,
  size = 20,
  className = "",
  strokeWidth = 1.8,
  style,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}) {
  const markup = PATHS[name] ?? PATHS.info;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

/* Leaflet divIcon uchun xom SVG satr */
export function iconSvg(name: IconName, size = 18, color = "#0f4c45"): string {
  const markup = PATHS[name] ?? PATHS.info;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${markup}</svg>`;
}

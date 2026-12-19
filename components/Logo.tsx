"use client";

import React from "react";

/* Mening Mahallam logotipi — 4 ta barg shaklidagi belgi.
   Ranglar: #0071BC (ko'k) va #29ABE2 (aqua).
   viewBox: mark bbox — 539.75 407.25 269 265.5 */

const PETALS = [
  { fill: "#0071bc", d: "M768.68,538.67l-69.28-18.15-5.15-4.16-18.4-68.2c3.82-11.98,9.85-22.37,19.65-30.06,18.85-14.79,46-14.73,63.25,2.33l34.98,34.61c11.13,11.01,16.28,25.66,14.26,41.53-1.75,13.73-10,27.11-23.2,34.95l-16.11,7.15Z" },
  { fill: "#0071bc", d: "M651.82,662.47c-18.88,13.92-45.11,13.7-61.69-2.61l-34.46-33.89c-13.16-12.94-19.17-30.63-13.7-48.79,5.44-18.09,20.26-30.79,38.98-34.75l69.69,17.64c2.18.55,4.46,4.22,5.13,6.45l16.71,64.83c-3.17,12.47-9.76,23.08-20.66,31.12Z" },
  { fill: "#29abe2", d: "M647.97,520.83l-66.08,17.36c-17.47-2.18-31.49-14.1-38.02-28.57-6.47-16.87-5.67-37.19,7-49.9l39.89-40c16.62-16.67,43.17-15.85,61.55-1.73,9.77,7.51,17.31,18.66,19.95,30.85l-16.24,63.69c-1.03,4.03-3.66,6.89-8.06,8.3Z" },
  { fill: "#29abe2", d: "M692.38,659.47c-8.23-7.33-14.4-17.87-16.3-27.85l18.98-70.63c24.77-5.91,47.41-14.82,72.34-17.19,15.76-1.5,30.8,14.66,36.24,26.43,7.63,16.51,7,36.57-5.61,49.14l-41.16,41.05c-17.48,17.43-45.96,15.55-64.5-.95Z" },
];

export function Mark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={(size * 265.5) / 269}
      viewBox="539.75 407.25 269 265.5"
      className={className}
      role="img"
      aria-label="Mening Mahallam"
    >
      {PETALS.map((p, i) => (
        <path key={i} fill={p.fill} d={p.d} />
      ))}
    </svg>
  );
}

/** To'liq logotip: belgi + "Mening Mahallam" yozuvi (matn sifatida) */
export function Logo({
  height = 36,
  className = "",
  dark = false,
}: {
  height?: number;
  className?: string;
  dark?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark size={height} />
      <span
        className="font-semibold leading-[1.05] tracking-tight"
        style={{ fontSize: height * 0.46, color: dark ? "#ffffff" : "#383838" }}
      >
        Mening
        <br />
        Mahallam
      </span>
    </span>
  );
}

/** Yonma-yon yozuv varianti (keng joylar uchun) */
export function LogoInline({
  height = 32,
  className = "",
  dark = false,
}: {
  height?: number;
  className?: string;
  dark?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Mark size={height} />
      <span
        className="font-semibold tracking-tight"
        style={{ fontSize: height * 0.5, color: dark ? "#ffffff" : "#383838" }}
      >
        Mening Mahallam
      </span>
    </span>
  );
}

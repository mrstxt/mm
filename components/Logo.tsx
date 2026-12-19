"use client";

import React from "react";

/* Mening Mahallam logotipi — 4 ta yumshoq burchakli blok.
   Ranglar: #0071BC (ko'k) va #29ABE2 (aqua). */

export function Mark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="541.55 407.3 265.41 265.4"
      className={className}
      role="img"
      aria-label="Mening Mahallam"
    >
      <rect fill="#29abe2" x="541.55" y="407.3" width="132.7" height="132.7" rx="38.93" ry="38.93" />
      <rect fill="#0071bc" x="557.13" y="555.57" width="101.56" height="101.55" rx="23.36" ry="23.36" />
      <rect fill="#0071bc" x="689.83" y="422.88" width="101.55" height="101.55" rx="23.36" ry="23.36" />
      <rect fill="#29abe2" x="674.26" y="540" width="132.7" height="132.7" rx="38.93" ry="38.93" />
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

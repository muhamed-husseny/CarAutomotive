"use client";

import React from "react";
import type { Locale } from "@/types/api";

interface KarkitLogoProps {
  locale: Locale;
  size?: "nav" | "hero" | "footer";
  className?: string;
}

/**
 * Custom creative typographic wordmark for Karkit:
 * - English ("karkit"): Custom geometric SVG wordmark where the "i" is sculpted
 *   as a precision crimson open-end wrench cradling a glowing golden-yellow
 *   (#FFE529) hex nut, with an aerodynamic speed slash on the terminal "t".
 * - Arabic ("كاركيت"): Unbroken heavy geometric Cairo wordmark in crisp #FEFEFE
 *   paired with the matching crimson wrench + #FFE529 hex-nut emblem and twin
 *   speed-streak accent bars cleanly spaced below the baseline.
 */
export function KarkitLogo({
  locale,
  size = "nav",
  className = "",
}: KarkitLogoProps) {
  if (locale === "ar") {
    const textSize =
      size === "hero"
        ? "text-6xl sm:text-8xl lg:text-[104px]"
        : size === "footer"
          ? "text-2xl"
          : "text-[24px]";

    const emblemSize =
      size === "hero"
        ? "h-14 w-14 sm:h-20 sm:w-20 lg:h-24 lg:w-24"
        : size === "footer"
          ? "h-7 w-7"
          : "h-7 w-7";

    const accentHeight = size === "hero" ? "h-1.5 mt-3" : "h-[3px] mt-1";

    return (
      <span
        className={`inline-flex items-center gap-3 select-none leading-none ${className}`}
        aria-label="كاركيت"
      >
        {/* Custom Automotive Wrench + Warm Luminous Gold Hex-Bolt Brand Emblem */}
        <svg
          viewBox="0 0 40 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${emblemSize} shrink-0`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="karkit-gold-ar" x1="10" y1="2" x2="30" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="50%" stopColor="#F5B82E" />
              <stop offset="100%" stopColor="#D98E10" />
            </linearGradient>
          </defs>
          <polygon
            points="20,2 30,7.8 30,19.2 20,25 10,19.2 10,7.8"
            fill="url(#karkit-gold-ar)"
          />
          <circle cx="20" cy="13.5" r="3.6" fill="#0B0B0D" />
          <path
            d="M9 27.5C9 32.5 11.8 36 13 38V54H27V38C28.2 36 31 32.5 31 27.5V24.5L25 28V30.8C25 32.8 22.8 34.2 20 34.2C17.2 34.2 15 32.8 15 30.8V28L9 24.5V27.5Z"
            fill="#D91C24"
          />
        </svg>

        <span className="inline-flex flex-col">
          {/* Unbroken Arabic text so cursive ligatures connect 100% cleanly */}
          <span
            className={`font-black tracking-[-0.02em] text-[#FEFEFE] leading-[1.05] ${textSize}`}
          >
            كاركيت
          </span>
          {/* Twin angled speed-streak underline cleanly below the dots */}
          <span aria-hidden="true" className={`flex items-center gap-1.5 ${accentHeight}`}>
            <span
              className="block h-full w-3/5 -skew-x-18 rounded-xs"
              style={{ backgroundColor: "#D91C24" }}
            />
            <span
              className="block h-full w-1/4 -skew-x-18 rounded-xs"
              style={{
                backgroundImage: "linear-gradient(90deg, #FFE082 0%, #F5B82E 55%, #D98E10 100%)",
              }}
            />
          </span>
        </span>
      </span>
    );
  }

  const heightClass =
    size === "hero"
      ? "h-16 sm:h-24 lg:h-32 w-auto"
      : size === "footer"
        ? "h-7 w-auto"
        : "h-7 w-auto";

  return (
    <svg
      viewBox="0 0 286 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${heightClass} select-none ${className}`}
      role="img"
      aria-label="Karkit"
    >
      {/* k */}
      <path
        d="M6 10H19V35.5L36.5 18H52.5L33 37.5L54 62H37.5L23.5 45.2L19 49.5V62H6V10Z"
        fill="#FEFEFE"
      />
      {/* a — with precision circular hub cutout */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M78.5 17C92.5 17 101 24.4 101 37.5V62H88.5V56.8C85.2 60.5 80.2 63 73.5 63C62.2 63 55 56.5 55 47.4C55 38.2 62.6 33.4 76.2 33.4H88V32.4C88 28.1 84.5 25.8 78.2 25.8C73 25.8 69.2 27.6 67 30.8L57.2 24.8C61.6 19.6 68.8 17 78.5 17ZM88 42.5H77.5C70.6 42.5 67.6 44.3 67.6 47.6C67.6 51.1 70.8 53.3 76.2 53.3C83.1 53.3 88 49.4 88 43.8V42.5Z"
        fill="#FEFEFE"
      />
      {/* r — aerodynamic forward-cut terminal */}
      <path
        d="M110 18H122.5V25.5C125.6 20 131.2 17 138.8 17H141.5L137.5 29.5H135.2C127.4 29.5 123 33.8 123 42.2V62H110V18Z"
        fill="#FEFEFE"
      />
      {/* k */}
      <path
        d="M146 10H159V35.5L176.5 18H192.5L173 37.5L194 62H177.5L163.5 45.2L159 49.5V62H146V10Z"
        fill="#FEFEFE"
      />
      <defs>
        <linearGradient id="karkit-gold-en" x1="201" y1="4" x2="219" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE082" />
          <stop offset="50%" stopColor="#F5B82E" />
          <stop offset="100%" stopColor="#D98E10" />
        </linearGradient>
      </defs>
      {/* Creative "i" — crimson open-end wrench cradling warm gold hex nut */}
      <polygon
        points="210,4 218.5,8.8 218.5,18.2 210,23 201.5,18.2 201.5,8.8"
        fill="url(#karkit-gold-en)"
      />
      <circle cx="210" cy="13.5" r="3.1" fill="#0B0B0D" />
      <path
        d="M201 25.5C201 29.8 203.2 32.8 204.2 34.4V62H215.8V34.4C216.8 32.8 219 29.8 219 25.5V23.2L214 26.2V28.4C214 30 212.2 31.2 210 31.2C207.8 31.2 206 30 206 28.4V26.2L201 23.2V25.5Z"
        fill="#D91C24"
      />
      {/* t — sleek aerodynamic slanted crossbar */}
      <path
        d="M235 9H248V18H264L259.5 28H248V46.2C248 50.2 250.2 52 254.6 52H263V62H251.5C240.2 62 235 56.6 235 46.2V28H226V18H235V9Z"
        fill="#FEFEFE"
      />
      {/* Subtle racing gold speed accent bar beside the t */}
      <path d="M266 54H280L276 62H262L266 54Z" fill="url(#karkit-gold-en)" />
    </svg>
  );
}

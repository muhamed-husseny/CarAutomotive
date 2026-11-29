"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import type { UserRole } from "@/types/api";

function getPortalHrefForRole(role: UserRole): string {
  switch (role) {
    case "Mechanic":
      return "/mechanic";
    case "Merchant":
      return "/merchant";
    case "Admin":
      return "/admin";
    default:
      return "/garage";
  }
}

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { session, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const pathname = usePathname();

  if (!isAuthenticated || !session) {
    const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
    return (
      <div
        className="min-h-[calc(100vh-76px)] px-4 py-16"
        style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
      >
        <div
          className="mx-auto max-w-md rounded-[14px] border border-white/10 px-7 py-9 text-center space-y-5"
          style={{ backgroundColor: "#141418" }}
        >
          <div className="space-y-2">
            <h1 className="text-lg font-bold text-[#FEFEFE]">
              {t.portals.authRequiredTitle}
            </h1>
            <p className="text-sm leading-relaxed text-[#9E9EA8]">
              {t.portals.authRequiredSubtitle}
            </p>
          </div>
          <div className="flex flex-col justify-center gap-2.5 sm:flex-row pt-1">
            <Link
              href={`/login${nextParam}`}
              className="pressable inline-flex items-center justify-center rounded-[8px] px-6 py-2.5 text-sm font-bold text-[#FEFEFE] hover:brightness-110"
              style={{ backgroundColor: "#B51219" }}
            >
              {t.portals.signInCta}
            </Link>
            <Link
              href="/"
              className="pressable inline-flex items-center justify-center rounded-[8px] border border-white/15 px-6 py-2.5 text-sm font-semibold text-[#FEFEFE] hover:border-white/40"
            >
              {t.portals.backHome}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(session.role)) {
    const ownPortal = getPortalHrefForRole(session.role);
    return (
      <div
        className="min-h-[calc(100vh-76px)] px-4 py-16"
        style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
      >
        <div
          className="mx-auto max-w-md rounded-[14px] border border-white/10 px-7 py-9 text-center space-y-5"
          style={{ backgroundColor: "#141418" }}
        >
          <div className="space-y-2">
            <h1 className="text-lg font-bold text-[#FEFEFE]">
              {t.portals.accessRestrictedTitle}
            </h1>
            <p className="text-sm leading-relaxed text-[#9E9EA8]">
              {t.portals.accessRestrictedSubtitle}
            </p>
          </div>
          <div className="flex flex-col justify-center gap-2.5 sm:flex-row pt-1">
            <Link
              href={ownPortal}
              className="pressable inline-flex items-center justify-center rounded-[8px] px-6 py-2.5 text-sm font-bold text-[#FEFEFE] hover:brightness-110"
              style={{ backgroundColor: "#B51219" }}
            >
              {t.portals.goToMyPortal}
            </Link>
            <Link
              href="/"
              className="pressable inline-flex items-center justify-center rounded-[8px] border border-white/15 px-6 py-2.5 text-sm font-semibold text-[#FEFEFE] hover:border-white/40"
            >
              {t.portals.backHome}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

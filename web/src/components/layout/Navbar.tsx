"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Car,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Shield,
  ShoppingBag,
  Wrench,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { KarkitLogo } from "@/components/ui/KarkitLogo";
import type { UserRole } from "@/types/api";

export function Navbar() {
  const { locale, t, toggleLocale } = useLanguage();
  const { session, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleCartEvent(event: Event) {
      const custom = event as CustomEvent<{ count: number }>;
      if (typeof custom.detail?.count === "number") {
        setCartCount(custom.detail.count);
      }
    }
    function handleOutsideClick(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    }
    window.addEventListener("karkit-cart-updated", handleCartEvent);
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      window.removeEventListener("karkit-cart-updated", handleCartEvent);
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  function getRoleMeta(role: UserRole) {
    switch (role) {
      case "Mechanic":
        return {
          roleLabel: t.nav.roleMechanic,
          portalLabel: t.nav.workshopPortal,
          portalHref: "/mechanic",
          Icon: Wrench,
        };
      case "Merchant":
        return {
          roleLabel: t.nav.roleMerchant,
          portalLabel: t.nav.merchantPortal,
          portalHref: "/merchant",
          Icon: Package,
        };
      case "Admin":
        return {
          roleLabel: t.nav.roleAdmin,
          portalLabel: t.nav.adminPortal,
          portalHref: "/admin",
          Icon: Shield,
        };
      default:
        return {
          roleLabel: t.nav.roleUser,
          portalLabel: t.nav.garage,
          portalHref: "/garage",
          Icon: Car,
        };
    }
  }

  async function handleLogout() {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    router.push("/");
  }

  const roleMeta = session ? getRoleMeta(session.role) : null;
  const RoleIcon = roleMeta?.Icon ?? LayoutDashboard;

  return (
    <header
      className="sticky top-0 z-40 border-b border-white/10 backdrop-blur-md"
      style={{ backgroundColor: "rgba(11, 11, 13, 0.90)" }}
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="flex h-[76px] items-center justify-between gap-6">
          {/* Bespoke Creative Wordmark */}
          <Link href="/" className="pressable inline-flex items-center focus:outline-none">
            <KarkitLogo locale={locale} size="nav" />
          </Link>

          {/* Clean Premiere-Cinema Navigation Links */}
          <nav className="hidden items-center gap-8 md:flex">
            <Link
              href="/workshops"
              className="text-[14px] font-semibold text-[#9E9EA8] transition-colors hover:text-[#FEFEFE]"
            >
              {t.nav.workshops}
            </Link>
            <Link
              href="/parts"
              className="text-[14px] font-semibold text-[#9E9EA8] transition-colors hover:text-[#FEFEFE]"
            >
              {t.nav.parts}
            </Link>
            <Link
              href="/garage"
              className="text-[14px] font-semibold text-[#9E9EA8] transition-colors hover:text-[#FEFEFE]"
            >
              {t.nav.garage}
            </Link>
            {/* Role-specific Portal Link appears ONLY when signed in as Mechanic/Merchant/Admin */}
            {session && session.role !== "User" && roleMeta && (
              <Link
                href={roleMeta.portalHref}
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#FEFEFE] transition-colors hover:text-[#F5B82E]"
              >
                <RoleIcon className="h-4 w-4 text-[#F5B82E]" strokeWidth={1.75} />
                <span>{roleMeta.portalLabel}</span>
              </Link>
            )}
          </nav>

          {/* Right Utility & Role-Aware Auth Control */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleLocale}
              className="pressable inline-flex h-9 items-center justify-center rounded-[6px] border border-white/15 px-3.5 text-[13px] font-semibold text-[#FEFEFE]/90 hover:border-white/40 hover:text-[#FEFEFE] cursor-pointer"
              aria-label="Switch language"
            >
              {t.nav.switchLang}
            </button>

            <Link
              href="/parts"
              aria-label={t.nav.cart}
              className="pressable relative inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-[#FEFEFE] hover:bg-white/10"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.75} />
              {cartCount > 0 && (
                <span
                  className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-[4px] px-1 text-[10px] font-bold tabular-nums"
                  style={{ backgroundColor: "#FEFEFE", color: "#0B0B0D" }}
                >
                  {cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated && session && roleMeta ? (
              <div className="relative hidden sm:block" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="pressable inline-flex h-9 items-center gap-2 rounded-[6px] border border-white/15 px-3.5 text-[13px] font-semibold text-[#FEFEFE] hover:border-white/35 cursor-pointer"
                  style={{ backgroundColor: "#141418" }}
                  aria-expanded={accountMenuOpen}
                >
                  <span className="max-w-[130px] truncate">{session.displayName}</span>
                  <ChevronDown className="h-4 w-4 text-[#9E9EA8]" strokeWidth={1.75} />
                </button>

                {accountMenuOpen && (
                  <div
                    className="animate-toast-in absolute end-0 mt-2 w-60 rounded-[12px] border border-white/12 p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.65)]"
                    style={{ backgroundColor: "#141418" }}
                  >
                    <div className="border-b border-white/10 px-3 py-2.5">
                      <p className="text-xs font-bold text-[#FEFEFE] truncate">
                        {session.displayName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9E9EA8] truncate">
                        {roleMeta.roleLabel} · {session.email}
                      </p>
                    </div>

                    <div className="py-1 space-y-0.5">
                      <Link
                        href={roleMeta.portalHref}
                        onClick={() => setAccountMenuOpen(false)}
                        className="pressable flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-xs font-semibold text-[#FEFEFE] hover:bg-white/8"
                      >
                        <RoleIcon className="h-4 w-4 text-[#F5B82E]" strokeWidth={1.75} />
                        <span>{roleMeta.portalLabel}</span>
                      </Link>

                      {session.role !== "User" && (
                        <Link
                          href="/garage"
                          onClick={() => setAccountMenuOpen(false)}
                          className="pressable flex items-center gap-2.5 rounded-[8px] px-3 py-2 text-xs font-medium text-[#9E9EA8] hover:bg-white/8 hover:text-[#FEFEFE]"
                        >
                          <Car className="h-4 w-4" strokeWidth={1.75} />
                          <span>{t.nav.garage}</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="pressable flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-start text-xs font-semibold text-[#E57373] hover:bg-white/8 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" strokeWidth={1.75} />
                        <span>{t.nav.logout}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="pressable hidden rounded-[6px] px-5 py-2 text-[13px] font-bold text-[#FEFEFE] hover:brightness-110 sm:inline-flex"
                style={{ backgroundColor: "#B51219" }}
              >
                {t.nav.loginSignup}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="pressable inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-[#FEFEFE] hover:bg-white/10 md:hidden cursor-pointer"
              aria-label={t.nav.menu}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.75} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className="border-t border-white/10 px-4 py-4 space-y-1 md:hidden"
          style={{ backgroundColor: "#0B0B0D" }}
        >
          <Link
            href="/workshops"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-[6px] px-3 py-2.5 text-sm font-bold text-[#FEFEFE] hover:bg-white/5"
          >
            {t.nav.workshops}
          </Link>
          <Link
            href="/parts"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-[6px] px-3 py-2.5 text-sm font-bold text-[#FEFEFE] hover:bg-white/5"
          >
            {t.nav.parts}
          </Link>
          <Link
            href="/garage"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-[6px] px-3 py-2.5 text-sm font-bold text-[#FEFEFE] hover:bg-white/5"
          >
            {t.nav.garage}
          </Link>

          {isAuthenticated && session && roleMeta ? (
            <div className="pt-3 mt-2 border-t border-white/10 space-y-2">
              <div className="px-3 py-1">
                <p className="text-xs font-bold text-[#FEFEFE]">{session.displayName}</p>
                <p className="text-[11px] text-[#9E9EA8]">{roleMeta.roleLabel}</p>
              </div>
              {session.role !== "User" && (
                <Link
                  href={roleMeta.portalHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-[6px] px-3 py-2.5 text-sm font-bold text-[#F5B82E] hover:bg-white/5"
                >
                  <RoleIcon className="h-4 w-4" strokeWidth={1.75} />
                  <span>{roleMeta.portalLabel}</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="pressable flex w-full items-center justify-center gap-2 rounded-[6px] border border-white/15 px-4 py-2.5 text-sm font-bold text-[#FEFEFE] hover:bg-white/5 cursor-pointer"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          ) : (
            <div className="pt-3">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="pressable flex w-full items-center justify-center rounded-[6px] px-4 py-2.5 text-sm font-bold text-[#FEFEFE]"
                style={{ backgroundColor: "#B51219" }}
              >
                {t.nav.loginSignup}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

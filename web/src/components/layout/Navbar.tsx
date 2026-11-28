"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { KarkitLogo } from "@/components/ui/KarkitLogo";

export function Navbar() {
  const { locale, t, toggleLocale } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    function handleCartEvent(event: Event) {
      const custom = event as CustomEvent<{ count: number }>;
      if (typeof custom.detail?.count === "number") {
        setCartCount(custom.detail.count);
      }
    }
    window.addEventListener("karkit-cart-updated", handleCartEvent);
    return () => window.removeEventListener("karkit-cart-updated", handleCartEvent);
  }, []);

  return (
    <header
      className="sticky top-0 z-40 border-b border-white/10 backdrop-blur-md"
      style={{ backgroundColor: "rgba(11, 11, 13, 0.88)" }}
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
          </nav>

          {/* Right Utility & Crimson Auth CTA — Crisp Netflix/Cinema Rectangular Geometry */}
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

            <Link
              href="/login"
              className="pressable hidden rounded-[6px] px-5 py-2 text-[13px] font-bold text-[#FEFEFE] hover:brightness-110 sm:inline-flex"
              style={{ backgroundColor: "#B51219" }}
            >
              {t.nav.loginSignup}
            </Link>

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
        </div>
      )}
    </header>
  );
}

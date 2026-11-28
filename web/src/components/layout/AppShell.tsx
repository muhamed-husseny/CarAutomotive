"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { KarkitLogo } from "@/components/ui/KarkitLogo";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const AUTH_ROUTES = new Set([
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
]);

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, t, toggleLocale } = useLanguage();

  const isAuthPage = AUTH_ROUTES.has(pathname);

  if (isAuthPage) {
    return (
      <div
        className="flex min-h-screen flex-col"
        style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
      >
        <header className="mx-auto flex h-[72px] w-full max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Karkit Home">
            <KarkitLogo locale={locale} size="nav" />
          </Link>

          <button
            type="button"
            onClick={toggleLocale}
            className="pressable rounded-[6px] border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#9E9EA8] transition-colors hover:border-white/35 hover:text-[#FEFEFE] cursor-pointer"
          >
            {t.nav.switchLang}
          </button>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
          {children}
        </main>

        <footer className="py-5 text-center text-xs text-[#9E9EA8]/55">
          {t.footer.rights}
        </footer>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-screen flex-col"
          style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
        >
          <main className="flex-1">{children}</main>
        </div>
      }
    >
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}

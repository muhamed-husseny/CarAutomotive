"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { KarkitLogo } from "@/components/ui/KarkitLogo";

export function Footer() {
  const { locale, t } = useLanguage();
  const areaLabels = t.footer.coverage.split("·").map((s) => s.trim());

  return (
    <footer
      className="border-t border-white/10 text-[#FEFEFE]"
      style={{
        backgroundColor: "#0B0B0D",
        backgroundImage:
          "linear-gradient(180deg, rgba(181, 18, 25, 0.22) 0%, rgba(11, 11, 13, 1) 48%)",
      }}
    >
      <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4 md:col-span-2">
            <KarkitLogo locale={locale} size="footer" />
            <p className="max-w-md text-[14px] leading-relaxed text-[#9E9EA8]">
              {t.footer.tagline}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#9E9EA8]">
              {t.footer.explore}
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#9E9EA8]">
              <li>
                <Link href="/workshops" className="hover:text-[#FEFEFE] transition-colors">
                  {t.nav.workshops}
                </Link>
              </li>
              <li>
                <Link href="/parts" className="hover:text-[#FEFEFE] transition-colors">
                  {t.nav.parts}
                </Link>
              </li>
              <li>
                <Link href="/garage" className="hover:text-[#FEFEFE] transition-colors">
                  {t.nav.garage}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#9E9EA8]">
              {t.footer.areas}
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#9E9EA8]">
              <li>
                <Link
                  href="/workshops?city=6th+of+October"
                  className="hover:text-[#FEFEFE] transition-colors"
                >
                  {areaLabels[0]}
                </Link>
              </li>
              <li>
                <Link
                  href="/workshops?city=Sheikh+Zayed"
                  className="hover:text-[#FEFEFE] transition-colors"
                >
                  {areaLabels[1]}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-center border-t border-white/10 pt-6 text-center text-xs text-[#9E9EA8]">
          <p>
            © 2026 {t.brand.name}. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}

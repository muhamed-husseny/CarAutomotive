"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BatteryCharging,
  Check,
  Cpu,
  Disc,
  Droplets,
  Image as ImageIcon,
  LayoutGrid,
  MapPin,
  Search,
  Star,
  Wind,
  Wrench,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useGarage } from "@/context/GarageContext";
import { SERVICE_AREAS } from "@/lib/i18n/dictionaries";
import { Badge } from "@/components/ui/Badge";

interface WorkshopListing {
  id: string;
  areaId: "october" | "sheikh-zayed";
  nameEn: string;
  nameAr: string;
  areaEn: string;
  areaAr: string;
  rating: number;
  distanceKm: number;
  startingEgp: number;
  slotEn: string;
  slotAr: string;
  category: string;
  imagePath: string;
}

interface PartListing {
  id: string;
  titleEn: string;
  titleAr: string;
  fitmentEn: string;
  fitmentAr: string;
  priceEgp: number;
  category: string;
  imagePath: string;
}

const WORKSHOPS: WorkshopListing[] = [
  {
    id: "zayed-motorworks",
    areaId: "sheikh-zayed",
    nameEn: "Zayed Elite Motorworks",
    nameAr: "زايد إيليت لصيانة السيارات",
    areaEn: "Central Axis, Sheikh Zayed",
    areaAr: "المحور المركزي، الشيخ زايد",
    rating: 4.9,
    distanceKm: 2.1,
    startingEgp: 450,
    slotEn: "Today, 4:30 PM",
    slotAr: "اليوم، 4:30 م",
    category: "suspension",
    imagePath: "/images/workshops/october-masters.jpg",
  },
  {
    id: "october-precision",
    areaId: "october",
    nameEn: "October Precision Auto Center",
    nameAr: "أكتوبر بريسيجن لصيانة السيارات",
    areaEn: "Al Hosary, 6th of October",
    areaAr: "الحصري، مدينة 6 أكتوبر",
    rating: 4.8,
    distanceKm: 3.4,
    startingEgp: 300,
    slotEn: "Today, 5:30 PM",
    slotAr: "اليوم، 5:30 م",
    category: "brakes",
    imagePath: "/images/workshops/zayed-motorworks.jpg",
  },
  {
    id: "zayed-diagnostics",
    areaId: "sheikh-zayed",
    nameEn: "Beverly Rapid Diagnostics & Service",
    nameAr: "بيفرلي السريع لكشف الكمبيوتر والصيانة",
    areaEn: "Beverly Hills, Sheikh Zayed",
    areaAr: "بيفرلي هيلز، الشيخ زايد",
    rating: 4.8,
    distanceKm: 2.8,
    startingEgp: 250,
    slotEn: "Tomorrow, 10:00 AM",
    slotAr: "غداً، 10:00 ص",
    category: "diagnostics",
    imagePath: "/images/workshops/october-precision.jpg",
  },
  {
    id: "october-masters",
    areaId: "october",
    nameEn: "6th of October Japanese & Korean Masters",
    nameAr: "ماسترز الياباني والكوري - 6 أكتوبر",
    areaEn: "Industrial Zone, 6th of October",
    areaAr: "المنطقة الصناعية، مدينة 6 أكتوبر",
    rating: 4.7,
    distanceKm: 4.9,
    startingEgp: 350,
    slotEn: "Today, 6:00 PM",
    slotAr: "اليوم، 6:00 م",
    category: "oil",
    imagePath: "/images/workshops/zayed-diagnostics.jpg",
  },
];

const PARTS: PartListing[] = [
  {
    id: "brembo-ceramic-pads",
    titleEn: "Brembo Ceramic Front Brake Pads",
    titleAr: "تيل فرامل أمامي بريمبو سيراميك",
    fitmentEn: "Corolla 2021 · Elantra 2022",
    fitmentAr: "كورولا 2021 · إلنترا 2022",
    priceEgp: 1650,
    category: "brakes",
    imagePath: "/images/parts/brembo-pads.jpg",
  },
  {
    id: "mobil1-5w30",
    titleEn: "Mobil 1 Full Synthetic 5W-30 (4L)",
    titleAr: "زيت موبيل 1 تخليقي 5W-30 (4 لتر)",
    fitmentEn: "Corolla 2021 · Sunny · Elantra",
    fitmentAr: "كورولا 2021 · صني · إلنترا",
    priceEgp: 1350,
    category: "oil",
    imagePath: "/images/parts/mobil1-5w30.jpg",
  },
  {
    id: "ngk-iridium",
    titleEn: "NGK Laser Iridium Spark Plugs (4x)",
    titleAr: "بوجيهات NGK إيريديوم (4 قطع)",
    fitmentEn: "Corolla 2021 · Cerato · Elantra",
    fitmentAr: "كورولا 2021 · سيراتو · إلنترا",
    priceEgp: 980,
    category: "electrical",
    imagePath: "/images/parts/ngk-iridium.jpg",
  },
  {
    id: "bosch-shocks",
    titleEn: "Bosch Front Gas Shock Absorbers",
    titleAr: "مساعدين أمامي بوش غاز",
    fitmentEn: "Corolla 2021 · Elantra 2022 · Cerato",
    fitmentAr: "كورولا 2021 · إلنترا 2022 · سيراتو",
    priceEgp: 3100,
    category: "suspension",
    imagePath: "/images/parts/bosch-shocks.jpg",
  },
];

function MediaFrame({
  src,
  alt,
  fallbackLabel,
}: {
  src: string;
  alt: string;
  fallbackLabel: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        setLoaded(true);
      } else {
        setFailed(true);
      }
    }
  }, [src]);

  return (
    <div
      className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] border border-white/8"
      style={{ backgroundColor: "#141418" }}
    >
      {!loaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/22">
          <ImageIcon className="h-7 w-7" strokeWidth={1.5} />
          <span className="text-[11px] font-medium tracking-tight text-white/32">
            {fallbackLabel}
          </span>
        </div>
      )}
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-all duration-300 group-hover:scale-[1.03] ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}

export default function HomePage() {
  const { locale, t } = useLanguage();
  const { activeVehicle } = useGarage();
  const router = useRouter();

  const activeCarLabel = activeVehicle
    ? `${activeVehicle.make} ${activeVehicle.model} ${activeVehicle.year}`
    : null;

  const [queryInput, setQueryInput] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeArea, setActiveArea] = useState("all");
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  function triggerToast(message: string) {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2400);
  }

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (activeArea !== "all") {
      const areaObj = SERVICE_AREAS.find((a) => a.id === activeArea);
      if (areaObj) params.set("city", areaObj.en);
    }
    if (queryInput.trim()) params.set("q", queryInput.trim());
    const qs = params.toString();
    router.push(qs ? `/workshops?${qs}` : "/workshops");
  }

  function handleAddPart(part: PartListing) {
    const exists = addedIds.includes(part.id);
    const next = exists
      ? addedIds.filter((id) => id !== part.id)
      : [...addedIds, part.id];

    setAddedIds(next);
    window.dispatchEvent(
      new CustomEvent("karkit-cart-updated", { detail: { count: next.length } })
    );

    const name = locale === "ar" ? part.titleAr : part.titleEn;
    triggerToast(
      exists
        ? locale === "ar"
          ? `تمت إزالة ${name}`
          : `Removed ${name}`
        : locale === "ar"
          ? `تمت إضافة ${name} للسلة`
          : `Added ${name} to cart`
    );
  }

  const categories = [
    { key: "all", label: t.categories.all, icon: LayoutGrid },
    { key: "brakes", label: t.categories.brakes, icon: Disc },
    { key: "oil", label: t.categories.oil, icon: Droplets },
    { key: "diagnostics", label: t.categories.diagnostics, icon: Cpu },
    { key: "suspension", label: t.categories.suspension, icon: Wrench },
    { key: "electrical", label: t.categories.electrical, icon: BatteryCharging },
    { key: "ac", label: t.categories.ac, icon: Wind },
  ];

  const byAreaWorkshops =
    activeArea === "all"
      ? WORKSHOPS
      : WORKSHOPS.filter((w) => w.areaId === activeArea);

  const byAreaAndCat =
    activeCategory === "all"
      ? byAreaWorkshops
      : byAreaWorkshops.filter((w) => w.category === activeCategory);

  const visibleWorkshops = byAreaAndCat.length > 0 ? byAreaAndCat : byAreaWorkshops;

  const filteredParts =
    activeCategory === "all"
      ? PARTS
      : PARTS.filter((p) => p.category === activeCategory);
  const visibleParts = filteredParts.length > 0 ? filteredParts : PARTS;

  const filterKey = `${activeArea}-${activeCategory}`;

  return (
    <div style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}>
      {/* CALM, BREATHING CINEMATIC HERO — No duplicate logo, generous negative space around the coupe */}
      <section className="relative min-h-[540px] overflow-hidden lg:min-h-[600px]">
        <Image
          src="/images/hero-car.jpg"
          alt="Karkit performance sports car"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center rtl:-scale-x-100"
        />

        {/* Soft Cinematic Vignette seamlessly melting into Premiere Obsidian (#0B0B0D) */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,11,13,0.42) 0%, rgba(11,11,13,0.14) 48%, rgba(11,11,13,0.92) 90%, #0B0B0D 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#0B0B0D]/45 lg:bg-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 ltr:bg-gradient-to-r rtl:bg-gradient-to-l from-[#140304]/92 via-[#140304]/50 to-transparent"
        />

        {/* Vertically Centered Monumental Copy — Maximum Breathing Room */}
        <div className="relative z-10 mx-auto flex min-h-[500px] max-w-[1360px] flex-col justify-center px-4 py-14 sm:min-h-[540px] sm:px-6 lg:min-h-[600px] lg:px-10">
          <div className="max-w-lg space-y-5 sm:space-y-6">
            <h1 className="text-balance text-[42px] font-black tracking-[-0.03em] text-[#FEFEFE] sm:text-6xl lg:text-[68px] leading-[1.08]">
              {t.hero.headlineLine1}
              <br />
              {t.hero.headlineLine2}
            </h1>

            <p className="max-w-md text-[15px] font-normal leading-relaxed text-[#FEFEFE]/85 sm:text-[17px]">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <a
                href="#workshops"
                className="pressable inline-flex w-full items-center justify-center gap-2.5 rounded-[8px] bg-[#FEFEFE] px-7 py-3.5 text-sm font-bold text-[#0B0B0D] shadow-[0_12px_32px_rgba(0,0,0,0.45)] hover:bg-[#EBEBEB] sm:w-auto"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} />
              </a>

              <a
                href="#parts"
                className="pressable inline-flex w-full items-center justify-center gap-2 rounded-[8px] border border-white/30 bg-black/35 px-6 py-3.5 text-sm font-semibold text-[#FEFEFE]/95 backdrop-blur-xs hover:border-white/60 hover:text-[#FEFEFE] sm:w-auto"
              >
                <span>{t.hero.secondaryCta}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Single Ultra-Clean Cinema Search & Area Bar (6th of October & Sheikh Zayed ONLY) */}
      <section className="mx-auto max-w-[1360px] px-4 pt-2 pb-10 sm:px-6 lg:px-10">
        <form
          onSubmit={handleHeroSearch}
          className="flex flex-col gap-3 rounded-[12px] border border-white/10 p-2.5 sm:p-3 md:flex-row md:items-center"
          style={{ backgroundColor: "#141418" }}
        >
          {/* Calm Single-Line White-on-Obsidian Area Tabs (zero wrapping on 390px) */}
          <div className="no-scrollbar flex shrink-0 items-center gap-1 overflow-x-auto px-0.5">
            {SERVICE_AREAS.map((area) => {
              const isSelected = activeArea === area.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => setActiveArea(area.id)}
                  className="pressable shrink-0 whitespace-nowrap rounded-[6px] px-3 py-2 text-xs font-semibold cursor-pointer sm:px-4"
                  style={
                    isSelected
                      ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                      : { backgroundColor: "transparent", color: "#9E9EA8" }
                  }
                >
                  {locale === "ar" ? area.ar : area.en}
                </button>
              );
            })}
          </div>

          <div className="hidden h-6 w-px bg-white/10 md:block" aria-hidden="true" />

          {/* Single Unified Search Field */}
          <div className="flex flex-1 items-center gap-2.5 px-2.5 md:px-3">
            <Search className="h-4 w-4 shrink-0 text-[#9E9EA8]" strokeWidth={1.75} />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={t.hero.searchQueryPlaceholder}
              className="w-full min-w-0 bg-transparent py-2 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="pressable shrink-0 rounded-[6px] px-6 py-2.5 text-sm font-bold text-[#FEFEFE] hover:brightness-110 cursor-pointer"
            style={{ backgroundColor: "#B51219" }}
          >
            {t.hero.searchButton}
          </button>
        </form>
      </section>

      {/* Quiet Monochrome Category Tabs with Soft Trailing Edge Fade on Mobile/Tablet */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="relative">
          <div className="no-scrollbar flex items-center gap-6 overflow-x-auto border-b border-white/8 pe-8 sm:gap-7 lg:pe-0">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCategory(cat.key)}
                  className="pressable flex shrink-0 whitespace-nowrap items-center gap-2 border-b-2 pb-3.5 text-[13px] font-semibold cursor-pointer"
                  style={{
                    borderColor: isActive ? "#FEFEFE" : "transparent",
                    color: isActive ? "#FEFEFE" : "#9E9EA8",
                  }}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 end-0 w-10 ltr:bg-gradient-to-l rtl:bg-gradient-to-r from-[#0B0B0D] to-transparent lg:hidden"
          />
        </div>
      </section>

      {/* Section 1: Workshops in 6th of October & Sheikh Zayed */}
      <section
        id="workshops"
        className="mx-auto max-w-[1360px] scroll-mt-24 px-4 py-16 sm:px-6 lg:px-10"
      >
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="text-balance text-2xl font-bold tracking-[-0.02em] text-[#FEFEFE] sm:text-[26px]">
            {t.sections.workshopsTitle}
          </h2>
          <Link
            href="/workshops"
            className="pressable inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-[#9E9EA8] hover:text-[#FEFEFE]"
          >
            <MapPin className="h-4 w-4" strokeWidth={1.75} />
            <span>{t.sections.viewMap}</span>
          </Link>
        </div>

        <div
          key={`workshops-${filterKey}`}
          className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visibleWorkshops.map((w, idx) => (
            <Link
              key={w.id}
              href="/workshops"
              className="animate-glide-in group block"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              <MediaFrame
                src={w.imagePath}
                alt={locale === "ar" ? w.nameAr : w.nameEn}
                fallbackLabel={t.sections.photoSlotWorkshop}
              />

              <div className="mt-3.5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[15px] font-semibold text-[#FEFEFE] line-clamp-1 group-hover:text-white transition-colors">
                    {locale === "ar" ? w.nameAr : w.nameEn}
                  </h3>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-[#FEFEFE] tabular-nums">
                    <Star
                      className="h-3.5 w-3.5 fill-[#F5B82E] text-[#F5B82E]"
                      strokeWidth={1.75}
                    />
                    {w.rating.toFixed(1)}
                  </span>
                </div>

                <p className="mt-1 text-[13px] text-[#9E9EA8] line-clamp-1">
                  {locale === "ar" ? w.areaAr : w.areaEn} · {w.distanceKm}{" "}
                  {t.sections.kmAway}
                </p>

                <p className="mt-0.5 text-[13px] text-[#9E9EA8]">
                  {locale === "ar" ? w.slotAr : w.slotEn}
                </p>

                <p className="mt-2.5 text-[14px] text-[#FEFEFE] tabular-nums">
                  <span className="text-[13px] font-normal text-[#9E9EA8]">
                    {t.sections.fromPrice}
                  </span>{" "}
                  <span className="font-bold">
                    {w.startingEgp} {t.sections.egp}
                  </span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 2: Genuine Spare Parts */}
      <section
        id="parts"
        className="mx-auto max-w-[1360px] scroll-mt-24 border-t border-white/8 px-4 py-16 sm:px-6 lg:px-10"
      >
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="text-balance text-2xl font-bold tracking-[-0.02em] text-[#FEFEFE] sm:text-[26px]">
            {activeCarLabel
              ? `${t.sections.partsForCarPrefix} ${activeCarLabel}`
              : t.sections.partsTitle}
          </h2>
          <Link
            href="/parts"
            className="pressable inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-[#9E9EA8] hover:text-[#FEFEFE]"
          >
            <span>{t.sections.viewAllParts}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} />
          </Link>
        </div>

        <div
          key={`parts-${activeCategory}`}
          className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visibleParts.map((part, idx) => {
            const isAdded = addedIds.includes(part.id);
            return (
              <div
                key={part.id}
                className="animate-glide-in group"
                style={{ animationDelay: `${idx * 40}ms` }}
              >
                    <div className="relative">
                      <MediaFrame
                        src={part.imagePath}
                        alt={locale === "ar" ? part.titleAr : part.titleEn}
                        fallbackLabel={t.sections.photoSlotPart}
                      />
                      <div className="absolute start-3 top-3">
                        <Badge variant="fitment">
                          <Check className="h-3 w-3 text-[#F5B82E]" strokeWidth={2.25} />
                          <span>
                            {activeCarLabel
                              ? `${t.sections.fitsPrefix} ${activeVehicle?.model} ${activeVehicle?.year}`
                              : t.sections.fitsCar}
                          </span>
                        </Badge>
                      </div>
                    </div>

                    <div className="mt-3.5">
                      <Link
                        href="/parts"
                        className="block text-[15px] font-semibold text-[#FEFEFE] hover:text-white transition-colors line-clamp-1"
                      >
                        {locale === "ar" ? part.titleAr : part.titleEn}
                      </Link>
                      <p className="mt-0.5 text-[13px] text-[#9E9EA8] line-clamp-1">
                        {locale === "ar" ? part.fitmentAr : part.fitmentEn}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="text-[15px] font-bold text-[#FEFEFE] tabular-nums">
                          {part.priceEgp.toLocaleString()}{" "}
                          <span className="text-xs font-normal text-[#9E9EA8]">
                            {t.sections.egp}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddPart(part)}
                          className="pressable inline-flex items-center gap-1 rounded-[6px] px-4 py-1.5 text-xs font-semibold cursor-pointer"
                          style={
                            isAdded
                              ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                              : { backgroundColor: "#B51219", color: "#FEFEFE" }
                          }
                        >
                          {isAdded && <Check className="h-3.5 w-3.5" strokeWidth={2} />}
                          <span>{isAdded ? t.sections.added : t.sections.add}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>
      </section>

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-6 end-6 z-50 flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-[#FEFEFE] shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
          style={{ backgroundColor: "#141418" }}
        >
          <Check className="h-3.5 w-3.5 text-[#F5B82E]" strokeWidth={2.25} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

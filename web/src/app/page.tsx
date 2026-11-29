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
import { useCart } from "@/context/CartContext";
import { SERVICE_AREAS } from "@/lib/i18n/dictionaries";
import { apiClient } from "@/lib/apiClient";
import type {
  MechanicProfileDto,
  PaginationResponse,
  ProductDto,
} from "@/types/api";
import {
  isInsideServiceZone,
  mapApiMechanicToViewModel,
  type WorkshopViewModel,
} from "@/data/workshops";
import { resolveProductImage } from "@/data/parts";
import { Badge } from "@/components/ui/Badge";

interface PartViewModel {
  id: string;
  name: string;
  fitmentLabel: string;
  priceEgp: number;
  category: string;
  imagePath: string;
  isCompatible: boolean;
}

function mapProductCategory(categoryName: string): string {
  const lower = categoryName.toLowerCase();
  if (lower.includes("brake")) return "brakes";
  if (lower.includes("oil") || lower.includes("engine")) return "oil";
  if (lower.includes("susp")) return "suspension";
  if (lower.includes("ignit") || lower.includes("elect")) return "electrical";
  if (lower.includes("ac")) return "ac";
  return "all";
}

function mapApiProductToViewModel(p: ProductDto): PartViewModel {
  const fitment =
    p.compatibilities && p.compatibilities.length > 0
      ? p.compatibilities
          .slice(0, 3)
          .map((c) => `${c.model} ${c.year}`)
          .join(" · ")
      : p.brandName;

  return {
    id: p.id,
    name: p.name,
    fitmentLabel: fitment,
    priceEgp: p.price,
    category: mapProductCategory(p.categoryName || ""),
    imagePath: resolveProductImage(p),
    isCompatible: p.isCompatible,
  };
}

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
  const { items: cartItems, addItem, openDrawer } = useCart();
  const router = useRouter();

  const activeCarLabel = activeVehicle
    ? `${activeVehicle.make} ${activeVehicle.model} ${activeVehicle.year}`
    : null;

  const [queryInput, setQueryInput] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeArea, setActiveArea] = useState("all");
  const [liveWorkshops, setLiveWorkshops] = useState<WorkshopViewModel[]>(() => {
    const cached = apiClient.peekCache<MechanicProfileDto[]>("/mechanics", false);
    if (!Array.isArray(cached)) return [];
    return cached
      .filter((m) => isInsideServiceZone(m.latitude, m.longitude))
      .map((m, idx) => mapApiMechanicToViewModel(m, idx));
  });
  const [workshopsLoading, setWorkshopsLoading] = useState(
    () => !Array.isArray(apiClient.peekCache<MechanicProfileDto[]>("/mechanics", false))
  );
  const [liveParts, setLiveParts] = useState<PartViewModel[]>(() => {
    const cached = apiClient.peekCache<PaginationResponse<ProductDto>>(
      "/products?pageSize=8",
      true
    );
    return Array.isArray(cached?.data) ? cached.data.map(mapApiProductToViewModel) : [];
  });
  const [partsLoading, setPartsLoading] = useState(
    () => !apiClient.peekCache<PaginationResponse<ProductDto>>("/products?pageSize=8", true)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    apiClient
      .get<MechanicProfileDto[]>("/mechanics", { auth: false })
      .then((data) => {
        if (cancelled) return;
        const mapped = (Array.isArray(data) ? data : [])
          .filter((m) => isInsideServiceZone(m.latitude, m.longitude))
          .map((m, idx) => mapApiMechanicToViewModel(m, idx));
        setLiveWorkshops(mapped);
      })
      .catch(() => {
        if (!cancelled) setLiveWorkshops([]);
      })
      .finally(() => {
        if (!cancelled) setWorkshopsLoading(false);
      });

    apiClient
      .get<PaginationResponse<ProductDto>>("/products?pageSize=8", { auth: true })
      .then((res) => {
        if (cancelled) return;
        const items = Array.isArray(res?.data) ? res.data : [];
        setLiveParts(items.map(mapApiProductToViewModel));
      })
      .catch(() => {
        if (!cancelled) setLiveParts([]);
      })
      .finally(() => {
        if (!cancelled) setPartsLoading(false);
      });

    return () => {
      cancelled = true;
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
      params.set("area", activeArea);
    }
    if (queryInput.trim()) params.set("q", queryInput.trim());
    const qs = params.toString();
    router.push(qs ? `/workshops?${qs}` : "/workshops");
  }

  async function handleAddPart(part: PartViewModel) {
    const alreadyInCart = cartItems.some((item) => item.productId === part.id);
    if (alreadyInCart) {
      openDrawer();
      return;
    }
    try {
      await addItem(part.id, 1, {
        productName: part.name,
        price: part.priceEgp,
        imageUrl: part.imagePath,
        categoryName: part.category,
      });
      triggerToast(
        locale === "ar"
          ? `تمت إضافة ${part.name} للسلة`
          : `Added ${part.name} to cart`
      );
    } catch {
      triggerToast(
        locale === "ar"
          ? "تعذّر الإضافة للسلة. تأكد من تشغيل الباك إند."
          : "Could not add to cart. Check API connection."
      );
    }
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
      ? liveWorkshops
      : liveWorkshops.filter((w) => w.areaId === activeArea);

  const byAreaAndCat =
    activeCategory === "all"
      ? byAreaWorkshops
      : byAreaWorkshops.filter((w) => w.categories.includes(activeCategory));

  const visibleWorkshops = (byAreaAndCat.length > 0 ? byAreaAndCat : byAreaWorkshops).slice(0, 4);

  const filteredParts =
    activeCategory === "all"
      ? liveParts
      : liveParts.filter((p) => p.category === activeCategory);
  const candidateParts = filteredParts.length > 0 ? filteredParts : liveParts;
  const visibleParts = (() => {
    if (activeCategory !== "all") return candidateParts.slice(0, 4);
    const seenCategories = new Set<string>();
    const diverse: PartViewModel[] = [];
    for (const part of candidateParts) {
      if (!seenCategories.has(part.category)) {
        seenCategories.add(part.category);
        diverse.push(part);
      }
      if (diverse.length === 4) break;
    }
    for (const part of candidateParts) {
      if (diverse.length === 4) break;
      if (!diverse.some((d) => d.id === part.id)) diverse.push(part);
    }
    return diverse;
  })();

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

        {workshopsLoading ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-[4/3] w-full rounded-[16px] skeleton-shimmer" />
                <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                <div className="h-3 w-1/2 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : visibleWorkshops.length === 0 ? (
          <div
            className="rounded-[12px] border border-white/10 p-8 text-center space-y-2"
            style={{ backgroundColor: "#141418" }}
          >
            <p className="text-sm font-semibold text-[#FEFEFE]">{t.workshops.apiOfflineTitle}</p>
            <p className="text-xs text-[#9E9EA8]">{t.workshops.apiOfflineSubtitle}</p>
          </div>
        ) : (
          <div
            key={`workshops-${filterKey}`}
            className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
          >
            {visibleWorkshops.map((w, idx) => (
              <Link
                key={w.id}
                href={`/workshops/${encodeURIComponent(w.id)}`}
                className="animate-glide-in group block"
                style={{ animationDelay: `${idx * 40}ms` }}
              >
                <MediaFrame
                  src={w.imagePath}
                  alt={w.name}
                  fallbackLabel={t.sections.photoSlotWorkshop}
                />

                <div className="mt-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <h3
                      dir="auto"
                      className="text-[15px] font-semibold text-[#FEFEFE] line-clamp-1 group-hover:text-white transition-colors"
                    >
                      {w.name}
                    </h3>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-[#FEFEFE] tabular-nums">
                      <Star
                        className="h-3.5 w-3.5 fill-[#F5B82E] text-[#F5B82E]"
                        strokeWidth={1.75}
                      />
                      {w.averageRating.toFixed(1)}
                    </span>
                  </div>

                  <p dir="auto" className="mt-1 text-[13px] text-[#9E9EA8] line-clamp-1">
                    {w.address}
                  </p>

                  <p className="mt-0.5 text-[13px] text-[#9E9EA8] tabular-nums">
                    {w.isAvailable ? t.workshops.availableNow : t.workshops.busyNow} ·{" "}
                    {w.yearsOfExperience} {t.workshops.yearsExp}
                  </p>

                  <p className="mt-2.5 text-[14px] text-[#FEFEFE] tabular-nums">
                    <span className="text-[13px] font-normal text-[#9E9EA8]">
                      {t.sections.fromPrice}
                    </span>{" "}
                    <span className="font-bold">
                      {w.startingEgp.toLocaleString()} {t.sections.egp}
                    </span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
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

        {partsLoading ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-[4/3] w-full rounded-[16px] skeleton-shimmer" />
                <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                <div className="h-3 w-1/2 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : visibleParts.length === 0 ? (
          <div
            className="rounded-[12px] border border-white/10 p-8 text-center space-y-2"
            style={{ backgroundColor: "#141418" }}
          >
            <p className="text-sm font-semibold text-[#FEFEFE]">{t.workshops.apiOfflineTitle}</p>
            <p className="text-xs text-[#9E9EA8]">{t.workshops.apiOfflineSubtitle}</p>
          </div>
        ) : (
          <div
            key={`parts-${activeCategory}`}
            className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
          >
            {visibleParts.map((part, idx) => {
              const isAdded = cartItems.some((item) => item.productId === part.id);
              return (
                <div
                  key={part.id}
                  className="animate-glide-in group"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  <Link href={`/parts/${encodeURIComponent(part.id)}`} className="block relative">
                    <MediaFrame
                      src={part.imagePath}
                      alt={part.name}
                      fallbackLabel={t.sections.photoSlotPart}
                    />
                    {(part.isCompatible || activeCarLabel) && (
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
                    )}
                  </Link>

                  <div className="mt-3.5">
                    <Link
                      href={`/parts/${encodeURIComponent(part.id)}`}
                      dir="auto"
                      className="block text-[15px] font-semibold text-[#FEFEFE] hover:text-white transition-colors line-clamp-1"
                    >
                      {part.name}
                    </Link>
                    <p dir="auto" className="mt-0.5 text-[13px] text-[#9E9EA8] line-clamp-1">
                      {part.fitmentLabel}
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
        )}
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

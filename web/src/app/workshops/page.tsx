"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  List,
  Loader2,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
  Search,
  Star,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { SERVICE_AREAS } from "@/lib/i18n/dictionaries";
import { ApiError, apiClient } from "@/lib/apiClient";
import type { MechanicProfileDto, NearbyMechanicDto } from "@/types/api";
import {
  estimateDriveMinutes,
  isInsideServiceZone,
  mapApiMechanicToViewModel,
  type WorkshopViewModel,
} from "@/data/workshops";

const WorkshopsMap = dynamic(() => import("@/components/maps/WorkshopsMap"), {
  ssr: false,
  loading: () => (
    <div
      className="h-full w-full skeleton-shimmer"
      style={{ backgroundColor: "#141418" }}
    />
  ),
});

const DEFAULT_NEARBY_RADIUS_KM = 10;

function WorkshopsDirectoryContent() {
  const { locale, t } = useLanguage();
  const searchParams = useSearchParams();

  const initialArea = searchParams.get("area") ?? "all";
  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "all";

  const cachedWorkshops = useMemo(() => {
    const raw = apiClient.peekCache<MechanicProfileDto[]>("/mechanics", false);
    if (!Array.isArray(raw)) return null;
    return raw
      .filter((m) => isInsideServiceZone(m.latitude, m.longitude))
      .map((m, idx) => mapApiMechanicToViewModel(m, idx));
  }, []);

  const [workshops, setWorkshops] = useState<WorkshopViewModel[]>(() => cachedWorkshops ?? []);
  const [loading, setLoading] = useState(() => !cachedWorkshops);
  const [apiError, setApiError] = useState<string | null>(null);

  const [activeArea, setActiveArea] = useState<string>(
    initialArea === "october" || initialArea === "sheikh-zayed" ? initialArea : "all"
  );
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  // On-demand roadside breakdown state (100% live PostGIS search-nearby)
  const [locating, setLocating] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(DEFAULT_NEARBY_RADIUS_KM);
  const [zoneNotice, setZoneNotice] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const runLiveNearbyQuery = useCallback(
    async (lat: number, lng: number, radius: number) => {
      setLoading(true);
      setApiError(null);
      try {
        const nearby = await apiClient.get<NearbyMechanicDto[]>(
          `/mechanics/search-nearby?latitude=${lat}&longitude=${lng}&radiusInKilometers=${radius}`,
          { auth: false }
        );
        const mapped = (Array.isArray(nearby) ? nearby : [])
          .filter((m) => isInsideServiceZone(m.latitude, m.longitude))
          .map((m, idx) => mapApiMechanicToViewModel(m, idx));

        setWorkshops(mapped);
        setSelectedId(mapped[0]?.id ?? null);
      } catch (err) {
        setApiError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
        setWorkshops([]);
      } finally {
        setLoading(false);
      }
    },
    [t.workshops.apiOfflineSubtitle]
  );

  // Initial & manual reload of all live mechanics from GET /api/v1/mechanics
  useEffect(() => {
    if (userCoords) return;
    let cancelled = false;

    apiClient
      .get<MechanicProfileDto[]>("/mechanics", { auth: false })
      .then((apiData) => {
        if (cancelled) return;
        const mapped = (Array.isArray(apiData) ? apiData : [])
          .filter((m) => isInsideServiceZone(m.latitude, m.longitude))
          .map((m, idx) => mapApiMechanicToViewModel(m, idx));
        setWorkshops(mapped);
        setSelectedId(mapped[0]?.id ?? null);
        setApiError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setApiError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
        setWorkshops([]);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick, userCoords, t.workshops.apiOfflineSubtitle]);

  const handleLocateGps = () => {
    setZoneNotice(null);

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setZoneNotice(t.workshops.locationDeniedNotice);
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        if (!isInsideServiceZone(lat, lng)) {
          setUserCoords(null);
          setZoneNotice(t.workshops.outsideZoneNotice);
          setLocating(false);
          return;
        }

        setActiveArea("all");
        setUserCoords({ lat, lng });
        setLocating(false);
        await runLiveNearbyQuery(lat, lng, radiusKm);
      },
      () => {
        setZoneNotice(t.workshops.locationDeniedNotice);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleMapPinDrop = useCallback(
    (coords: { lat: number; lng: number }) => {
      setZoneNotice(null);
      if (!isInsideServiceZone(coords.lat, coords.lng)) {
        setZoneNotice(t.workshops.outsideZoneNotice);
        return;
      }
      setActiveArea("all");
      setUserCoords(coords);
      void runLiveNearbyQuery(coords.lat, coords.lng, radiusKm);
    },
    [radiusKm, runLiveNearbyQuery, t.workshops.outsideZoneNotice]
  );

  const handleRadiusChange = (nextRadius: number) => {
    setRadiusKm(nextRadius);
    if (userCoords) {
      void runLiveNearbyQuery(userCoords.lat, userCoords.lng, nextRadius);
    }
  };

  const handleClearBreakdownPin = () => {
    setUserCoords(null);
    setZoneNotice(null);
    setLoading(true);
    setReloadTick((prev) => prev + 1);
  };

  const handleRetry = () => {
    setApiError(null);
    if (userCoords) {
      void runLiveNearbyQuery(userCoords.lat, userCoords.lng, radiusKm);
    } else {
      setLoading(true);
      setReloadTick((prev) => prev + 1);
    }
  };

  const categoryTabs = useMemo(
    () => [
      { id: "all", label: t.categories.all },
      { id: "brakes", label: t.categories.brakes },
      { id: "oil", label: t.categories.oil },
      { id: "diagnostics", label: t.categories.diagnostics },
      { id: "suspension", label: t.categories.suspension },
      { id: "electrical", label: t.categories.electrical },
      { id: "ac", label: t.categories.ac },
    ],
    [t.categories]
  );

  const filteredWorkshops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workshops.filter((w) => {
      const areaMatch = activeArea === "all" || w.areaId === activeArea;
      const categoryMatch =
        activeCategory === "all" ||
        w.categories.includes(activeCategory) ||
        w.category === "all";
      const textMatch =
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.address.toLowerCase().includes(q) ||
        w.services.some((s) => s.serviceName.toLowerCase().includes(q));
      return areaMatch && categoryMatch && textMatch;
    });
  }, [workshops, activeArea, activeCategory, searchQuery]);

  const effectiveSelectedId = useMemo(() => {
    if (selectedId && filteredWorkshops.some((w) => w.id === selectedId)) {
      return selectedId;
    }
    return filteredWorkshops[0]?.id ?? null;
  }, [selectedId, filteredWorkshops]);

  const resetFilters = () => {
    setActiveArea("all");
    setActiveCategory("all");
    setSearchQuery("");
    if (userCoords) {
      handleClearBreakdownPin();
    }
  };

  return (
    <div
      className="min-h-[calc(100vh-76px)]"
      style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
    >
      {/* Top On-Demand Roadside & Filters Strip */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 space-y-4">
          {/* Header + Mobile View Switch */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-[-0.02em] text-[#FEFEFE]">
                {t.workshops.pageTitle}
              </h1>
              <p className="mt-1 text-sm text-[#9E9EA8]">
                {t.workshops.pageSubtitle} ·{" "}
                <span className="text-[#FEFEFE] font-semibold tabular-nums">
                  {filteredWorkshops.length}
                </span>{" "}
                {t.workshops.resultsCount}
              </p>
            </div>

            {/* Mobile List/Map Toggle */}
            <div
              className="inline-flex rounded-[8px] border border-white/12 p-1 lg:hidden"
              style={{ backgroundColor: "#141418" }}
            >
              <button
                type="button"
                onClick={() => setMobileView("list")}
                className="inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={
                  mobileView === "list"
                    ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                    : { color: "#9E9EA8" }
                }
              >
                <List className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{t.workshops.viewList}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileView("map")}
                className="inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={
                  mobileView === "map"
                    ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                    : { color: "#9E9EA8" }
                }
              >
                <MapIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{t.workshops.viewMap}</span>
              </button>
            </div>
          </div>

          {/* Area + Search + Compact Near Me */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div
              className="inline-flex shrink-0 items-center rounded-[8px] border border-white/12 p-1"
              style={{ backgroundColor: "#141418" }}
            >
              {SERVICE_AREAS.map((area) => {
                const selected = activeArea === area.id;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => setActiveArea(area.id)}
                    className="pressable rounded-[6px] px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    style={
                      selected
                        ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                        : { color: "#9E9EA8" }
                    }
                  >
                    {locale === "ar" ? area.ar : area.en}
                  </button>
                );
              })}
            </div>

            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#9E9EA8]"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.workshops.searchPlaceholder}
                className="w-full rounded-[8px] border border-white/12 pe-9 ps-10 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/60 focus:border-white/40 focus:outline-none"
                style={{ backgroundColor: "#141418" }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 end-3 -translate-y-1/2 text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={userCoords ? handleClearBreakdownPin : handleLocateGps}
                disabled={locating}
                className="pressable inline-flex items-center justify-center gap-2 rounded-[8px] border px-4 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
                style={
                  userCoords
                    ? {
                        backgroundColor: "#B51219",
                        borderColor: "#B51219",
                        color: "#FEFEFE",
                      }
                    : {
                        backgroundColor: "#141418",
                        borderColor: "rgba(255,255,255,0.14)",
                        color: "#FEFEFE",
                      }
                }
              >
                {locating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
                    <span>{t.workshops.locating}</span>
                  </>
                ) : userCoords ? (
                  <>
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{t.workshops.clearPinBtn}</span>
                  </>
                ) : (
                  <>
                    <Navigation className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{t.workshops.nearMeBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Service Category Strip */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pt-0.5">
            {categoryTabs.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className="pressable shrink-0 rounded-[6px] border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  style={
                    selected
                      ? {
                          backgroundColor: "rgba(255,255,255,0.12)",
                          borderColor: "rgba(255,255,255,0.35)",
                          color: "#FEFEFE",
                        }
                      : {
                          backgroundColor: "transparent",
                          borderColor: "rgba(255,255,255,0.09)",
                          color: "#9E9EA8",
                        }
                  }
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {zoneNotice && (
            <div
              role="status"
              className="animate-glide-in flex items-center justify-between gap-3 rounded-[8px] border border-white/15 px-4 py-2.5 text-xs font-medium text-[#FEFEFE]"
              style={{ backgroundColor: "#141418" }}
            >
              <span className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F5B82E]" strokeWidth={1.75} />
                <span>{zoneNotice}</span>
              </span>
              <button
                type="button"
                onClick={() => setZoneNotice(null)}
                aria-label="Dismiss notice"
                className="text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Split-Screen Content: Live Workshops List + Sticky PostGIS Map */}
      <section className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Workshops List Column */}
          <div
            className={`lg:col-span-6 xl:col-span-5 space-y-4 ${
              mobileView === "map" ? "hidden lg:block" : "block"
            }`}
          >
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-44 rounded-[12px] border border-white/10 skeleton-shimmer"
                  />
                ))}
              </div>
            ) : apiError ? (
              <div
                className="rounded-[12px] border border-[#D91C24]/35 p-8 text-center space-y-3"
                style={{ backgroundColor: "#141418" }}
              >
                <AlertCircle className="mx-auto h-7 w-7 text-[#FF6B6B]" strokeWidth={1.75} />
                <p className="text-base font-bold text-[#FEFEFE]">
                  {t.workshops.apiOfflineTitle}
                </p>
                <p className="text-xs leading-relaxed text-[#9E9EA8]">{apiError}</p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="pressable mt-2 inline-flex items-center gap-2 rounded-[8px] px-4 py-2 text-xs font-bold text-[#FEFEFE] cursor-pointer"
                  style={{ backgroundColor: "#B51219" }}
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t.workshops.retryLoad}</span>
                </button>
              </div>
            ) : filteredWorkshops.length === 0 ? (
              <div
                className="rounded-[12px] border border-white/10 p-8 text-center space-y-3"
                style={{ backgroundColor: "#141418" }}
              >
                <p className="text-base font-bold text-[#FEFEFE]">
                  {userCoords ? t.workshops.noNearbyInRadius : t.workshops.emptyTitle}
                </p>
                <p className="text-sm text-[#9E9EA8]">
                  {userCoords ? t.workshops.expandRadiusHint : t.workshops.emptySubtitle}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {userCoords && radiusKm < 20 && (
                    <button
                      type="button"
                      onClick={() => handleRadiusChange(20)}
                      className="pressable inline-flex items-center rounded-[8px] px-4 py-2 text-xs font-bold text-[#FEFEFE] cursor-pointer"
                      style={{ backgroundColor: "#B51219" }}
                    >
                      {t.workshops.withinKm} 20 {t.sections.kmAway}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="pressable inline-flex items-center rounded-[8px] border border-white/15 px-4 py-2 text-xs font-bold text-[#FEFEFE] hover:border-white/40 cursor-pointer"
                  >
                    {t.workshops.resetFilters}
                  </button>
                </div>
              </div>
            ) : (
              <div
                key={`${activeArea}-${activeCategory}-${userCoords ? `${userCoords.lat}-${radiusKm}` : "all"}`}
                className="space-y-4"
              >
                {filteredWorkshops.map((w, idx) => {
                  const isSelected = w.id === effectiveSelectedId;
                  const etaMins =
                    typeof w.distanceKm === "number"
                      ? estimateDriveMinutes(w.distanceKm)
                      : null;

                  return (
                    <article
                      key={w.id}
                      onClick={() => setSelectedId(w.id)}
                      onMouseEnter={() => setSelectedId(w.id)}
                      className="animate-glide-in group cursor-pointer rounded-[12px] border p-3.5 transition-colors"
                      style={{
                        animationDelay: `${idx * 40}ms`,
                        backgroundColor: "#141418",
                        borderColor: isSelected
                          ? "rgba(255,255,255,0.42)"
                          : "rgba(255,255,255,0.1)",
                      }}
                    >
                      <div className="flex flex-col gap-3.5 sm:flex-row">
                        <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-[8px] sm:h-32 sm:w-36">
                          <Image
                            src={w.imagePath}
                            alt={w.name}
                            fill
                            sizes="(max-width: 640px) 100vw, 144px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h2
                                dir="auto"
                                className="line-clamp-2 text-sm sm:text-base font-bold leading-snug text-[#FEFEFE]"
                              >
                                {w.name}
                              </h2>
                              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#FEFEFE] tabular-nums">
                                <Star
                                  className="h-3.5 w-3.5 fill-[#F5B82E] text-[#F5B82E]"
                                  strokeWidth={1.5}
                                />
                                {w.averageRating.toFixed(1)}
                                {w.totalReviews > 0 && (
                                  <span className="font-normal text-[#9E9EA8]">
                                    ({w.totalReviews})
                                  </span>
                                )}
                              </span>
                            </div>

                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#9E9EA8]">
                              <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                              <span dir="auto" className="truncate">
                                {w.address}
                              </span>
                            </p>

                            {/* Live PostGIS Distance + ETA Highlight */}
                            {typeof w.distanceKm === "number" && (
                              <div className="mt-2 inline-flex items-center gap-2 rounded-[6px] border border-white/12 bg-[#0B0B0D] px-2.5 py-1 text-[11px] font-semibold text-[#FEFEFE] tabular-nums">
                                <Navigation
                                  className="h-3 w-3 text-[#F5B82E]"
                                  strokeWidth={2}
                                />
                                <span>
                                  {w.distanceKm} {t.sections.kmAway}
                                </span>
                                {etaMins !== null && (
                                  <span className="text-[#9E9EA8]">
                                    · {t.workshops.etaApprox} {etaMins} {t.workshops.minsWord}
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#9E9EA8]">
                              <span className="inline-flex items-center gap-1">
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{
                                    backgroundColor: w.isAvailable ? "#22C55E" : "#9E9EA8",
                                  }}
                                />
                                {w.isAvailable ? t.workshops.availableNow : t.workshops.busyNow}
                              </span>
                              {w.yearsOfExperience > 0 && (
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Clock className="h-3 w-3" strokeWidth={1.75} />
                                  {w.yearsOfExperience} {t.workshops.yearsExp}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2.5">
                            <p className="text-xs text-[#9E9EA8] tabular-nums">
                              {t.sections.fromPrice}{" "}
                              <span className="font-bold text-[#FEFEFE]">
                                {w.startingEgp.toLocaleString()} {t.sections.egp}
                              </span>
                            </p>

                            <div className="flex items-center gap-2">
                              {w.phoneNumber && (
                                <a
                                  href={`tel:${w.phoneNumber.replace(/\s+/g, "")}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="pressable inline-flex items-center gap-1.5 rounded-[6px] border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-[#FEFEFE] hover:border-white/40"
                                >
                                  <Phone className="h-3 w-3" strokeWidth={1.75} />
                                  <span>{t.workshops.callNow}</span>
                                </a>
                              )}

                              <Link
                                href={`/workshops/${encodeURIComponent(w.id)}`}
                                onClick={(e) => e.stopPropagation()}
                                className="pressable inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-xs font-bold text-[#FEFEFE] hover:brightness-110"
                                style={{ backgroundColor: "#B51219" }}
                              >
                                <span>{t.workshops.viewDetails}</span>
                                <ArrowRight
                                  className="h-3.5 w-3.5 rtl:rotate-180"
                                  strokeWidth={1.75}
                                />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sticky Dark Map Column (Click anywhere to drop breakdown pin) */}
          <div
            className={`lg:col-span-6 xl:col-span-7 ${
              mobileView === "list" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="sticky top-[92px] h-[520px] lg:h-[calc(100vh-132px)] overflow-hidden rounded-[12px] border border-white/12">
              <WorkshopsMap
                workshops={filteredWorkshops}
                selectedId={effectiveSelectedId}
                onSelect={setSelectedId}
                locale={locale}
                userCoords={userCoords}
                searchRadiusKm={userCoords ? radiusKm : null}
                onMapClick={handleMapPinDrop}
                viewKey={mobileView}
                coverageLabel={t.workshops.coverageBadge}
                resetLabel={t.workshops.resetMapView}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function WorkshopsPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-[calc(100vh-76px)]"
          style={{ backgroundColor: "#0B0B0D" }}
        />
      }
    >
      <WorkshopsDirectoryContent />
    </Suspense>
  );
}

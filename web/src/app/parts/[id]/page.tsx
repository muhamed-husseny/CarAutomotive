"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useGarage } from "@/context/GarageContext";
import { useCart } from "@/context/CartContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type {
  FitmentCheckRequestDto,
  FitmentResultDto,
  ProductDto,
} from "@/types/api";
import { isValidGuid } from "@/data/workshops";
import { localizeCategoryName, resolveProductImage } from "@/data/parts";

function PartDetailContent() {
  const params = useParams<{ id: string }>();
  const productId = decodeURIComponent(params.id ?? "");

  const { locale, t } = useLanguage();
  const { activeVehicle } = useGarage();
  const { addItem, openDrawer } = useCart();

  const cachedProduct = (() => {
    const direct = apiClient.peekCache<ProductDto>(
      `/products/${encodeURIComponent(productId)}`,
      true
    );
    if (direct) return direct;
    const listCache =
      apiClient.peekCache<{ data?: ProductDto[] }>("/products?pageIndex=1&pageSize=100", true) ??
      apiClient.peekCache<{ data?: ProductDto[] }>("/products?pageIndex=1&pageSize=24", true) ??
      apiClient.peekCache<{ data?: ProductDto[] }>("/products?pageSize=8", true);
    return listCache?.data?.find((p) => p.id === productId) ?? null;
  })();

  const [product, setProduct] = useState<ProductDto | null>(() => cachedProduct);
  const [loading, setLoading] = useState<boolean>(() => !cachedProduct);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  const [quantity, setQuantity] = useState<number>(1);
  const [adding, setAdding] = useState<boolean>(false);

  // Live Fitment Check Engine State (POST /api/v1/products/fitment-check)
  const [fitMake, setFitMake] = useState<string>(activeVehicle?.make ?? "Toyota");
  const [fitModel, setFitModel] = useState<string>(activeVehicle?.model ?? "Corolla");
  const [fitYear, setFitYear] = useState<string>(
    activeVehicle ? String(activeVehicle.year) : "2021"
  );
  const [fitVin, setFitVin] = useState<string>(activeVehicle?.vin ?? "");
  const [fitChecking, setFitChecking] = useState<boolean>(false);
  const [fitResult, setFitResult] = useState<FitmentResultDto | null>(null);
  const [fitError, setFitError] = useState<string | null>(null);
  const [autoCheckedCar, setAutoCheckedCar] = useState<string | null>(null);

  // Load live Product by GUID
  useEffect(() => {
    let cancelled = false;
    if (!isValidGuid(productId)) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setProduct(null);
          setLoadError(null);
          setLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    apiClient
      .get<ProductDto>(`/products/${encodeURIComponent(productId)}`, { auth: true })
      .then((data) => {
        if (!cancelled) {
          setProduct(data);
          setLoadError(null);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.statusCode === 404) {
          setProduct(null);
          setLoadError(null);
        } else {
          setLoadError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId, reloadTick, t.workshops.apiOfflineSubtitle]);

  const runFitmentCheck = useCallback(
    async (
      targetProductId: string,
      make: string,
      model: string,
      year: number,
      vin?: string
    ) => {
      setFitChecking(true);
      setFitError(null);
      try {
        const payload: FitmentCheckRequestDto = {
          productId: targetProductId,
          vehicle: {
            make: make.trim(),
            model: model.trim(),
            year,
            vin: vin?.trim() || undefined,
          },
        };
        const res = await apiClient.post<FitmentResultDto>(
          "/products/fitment-check",
          payload,
          { auth: false }
        );
        setFitResult(res);
      } catch (err) {
        setFitError(
          err instanceof ApiError
            ? err.message
            : locale === "ar"
              ? "تعذّر فحص التوافق حالياً."
              : "Could not check vehicle fitment right now."
        );
      } finally {
        setFitChecking(false);
      }
    },
    [locale]
  );

  // Auto-run fitment check whenever active garage vehicle + product are ready
  useEffect(() => {
    if (!product || !activeVehicle) return;
    const carKey = `${activeVehicle.make} ${activeVehicle.model} ${activeVehicle.year}`;
    let cancelled = false;

    const payload: FitmentCheckRequestDto = {
      productId: product.id,
      vehicle: {
        make: activeVehicle.make,
        model: activeVehicle.model,
        year: activeVehicle.year,
        vin: activeVehicle.vin || undefined,
      },
    };

    apiClient
      .post<FitmentResultDto>("/products/fitment-check", payload, { auth: false })
      .then((res) => {
        if (cancelled) return;
        setFitMake(activeVehicle.make);
        setFitModel(activeVehicle.model);
        setFitYear(String(activeVehicle.year));
        setFitVin(activeVehicle.vin ?? "");
        setFitResult(res);
        setAutoCheckedCar(carKey);
      })
      .catch(() => {
        // Keep manual form usable if check fails
      });

    return () => {
      cancelled = true;
    };
  }, [product, activeVehicle]);

  async function handleFitmentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    setAutoCheckedCar(null);
    await runFitmentCheck(
      product.id,
      fitMake,
      fitModel,
      Number(fitYear) || new Date().getFullYear(),
      fitVin
    );
  }

  async function handleAddToCart() {
    if (!product) return;
    setAdding(true);
    try {
      await addItem(product.id, quantity);
      openDrawer();
    } finally {
      setAdding(false);
    }
  }

  if (loading) {
    return (
      <div
        className="min-h-[calc(100vh-76px)] mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 space-y-6"
        style={{ backgroundColor: "#0B0B0D" }}
      >
        <div className="h-5 w-32 rounded skeleton-shimmer" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 aspect-[4/3] rounded-[12px] skeleton-shimmer" />
          <div className="lg:col-span-6 h-96 rounded-[12px] skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        className="flex min-h-[calc(100vh-76px)] flex-col items-center justify-center px-4 text-center space-y-4"
        style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
      >
        <AlertCircle className="h-8 w-8 text-[#FF6B6B]" strokeWidth={1.75} />
        <h1 className="text-xl font-bold">{t.workshops.apiOfflineTitle}</h1>
        <p className="max-w-md text-sm text-[#9E9EA8]">{loadError}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setLoadError(null);
            setReloadTick((prev) => prev + 1);
          }}
          className="pressable inline-flex items-center gap-2 rounded-[8px] px-5 py-2.5 text-sm font-bold text-[#FEFEFE] cursor-pointer"
          style={{ backgroundColor: "#B51219" }}
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
          <span>{t.workshops.retryLoad}</span>
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="flex min-h-[calc(100vh-76px)] flex-col items-center justify-center px-4 text-center space-y-4"
        style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
      >
        <h1 className="text-2xl font-black">{t.parts.emptyTitle}</h1>
        <Link
          href="/parts"
          className="pressable inline-flex items-center gap-2 rounded-[8px] px-5 py-2.5 text-sm font-bold text-[#FEFEFE]"
          style={{ backgroundColor: "#B51219" }}
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} />
          <span>{t.parts.backToParts}</span>
        </Link>
      </div>
    );
  }

  const imagePath = resolveProductImage(product);
  const isOutOfStock = product.stockCount <= 0;

  return (
    <div
      className="min-h-[calc(100vh-76px)]"
      style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
    >
      <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 space-y-8">
        <Link
          href="/parts"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E9EA8] transition-colors hover:text-[#FEFEFE]"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} />
          <span>{t.parts.backToParts}</span>
        </Link>

        {/* Top 2-Column Product Overview */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-white/10">
              <Image
                src={imagePath}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span
                  className="rounded-[6px] border border-white/12 px-2.5 py-1 text-[#FEFEFE]"
                  style={{ backgroundColor: "#141418" }}
                >
                  {product.brandName}
                </span>
                <span
                  className="rounded-[6px] border border-white/12 px-2.5 py-1 text-[#9E9EA8]"
                  style={{ backgroundColor: "#141418" }}
                >
                  {localizeCategoryName(product.categoryName, locale)}
                </span>
                <span
                  className={`text-xs font-bold ${
                    isOutOfStock ? "text-[#FF6B6B]" : "text-[#22C55E]"
                  }`}
                >
                  {isOutOfStock
                    ? t.parts.outOfStock
                    : `${t.parts.inStock} (${product.stockCount})`}
                </span>
              </div>

              <h1
                dir="auto"
                className="text-2xl sm:text-3xl font-black tracking-[-0.02em] text-[#FEFEFE]"
              >
                {product.name}
              </h1>

              {product.description && (
                <p dir="auto" className="text-sm leading-relaxed text-[#9E9EA8]">
                  {product.description}
                </p>
              )}

              <p className="text-3xl font-black tabular-nums text-[#FEFEFE] pt-1">
                {product.price.toLocaleString()}{" "}
                <span className="text-sm font-normal text-[#9E9EA8]">{t.sections.egp}</span>
              </p>
            </div>

            {/* Quantity + Add to Cart */}
            <div className="space-y-4 border-t border-white/10 pt-5">
              <div className="flex flex-wrap items-center gap-3">
                <div
                  className="inline-flex items-center rounded-[8px] border border-white/12"
                  style={{ backgroundColor: "#141418" }}
                >
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3.5 py-3 text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" strokeWidth={2} />
                  </button>
                  <span className="min-w-[40px] text-center text-sm font-bold tabular-nums text-[#FEFEFE]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, product.stockCount), q + 1))
                    }
                    aria-label="Increase quantity"
                    className="px-3.5 py-3 text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock || adding}
                  onClick={() => void handleAddToCart()}
                  className="pressable inline-flex flex-1 items-center justify-center gap-2 rounded-[8px] px-6 py-3.5 text-sm font-bold text-[#FEFEFE] hover:brightness-110 disabled:opacity-50 cursor-pointer"
                  style={{ backgroundColor: "#B51219" }}
                >
                  {adding && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />}
                  <span>{t.parts.addToCart}</span>
                </button>
              </div>

              {/* Verified Compatible Vehicles Chips */}
              {product.compatibilities && product.compatibilities.length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-semibold text-[#9E9EA8]">
                    {t.parts.compatibleVehiclesTitle}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.compatibilities.map((c, idx) => (
                      <span
                        key={`${c.make}-${c.model}-${c.year}-${idx}`}
                        className="inline-flex items-center rounded-[6px] border border-white/12 px-2.5 py-1 text-xs font-medium text-[#FEFEFE] tabular-nums"
                        style={{ backgroundColor: "#141418" }}
                      >
                        {c.make} {c.model} {c.year}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Vehicle Fitment Check Engine (POST /api/v1/products/fitment-check) */}
        <section
          className="rounded-[12px] border border-white/12 p-6 sm:p-8 space-y-6"
          style={{ backgroundColor: "#141418" }}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#FEFEFE]">
                {t.parts.fitmentCheckerTitle}
              </h2>
              <p className="text-xs text-[#9E9EA8]">{t.parts.fitmentCheckerSubtitle}</p>
            </div>

            {autoCheckedCar && (
              <span
                className="inline-flex items-center gap-1.5 rounded-[6px] border border-white/12 px-3 py-1.5 text-xs font-semibold text-[#FEFEFE]"
                style={{ backgroundColor: "#0B0B0D" }}
              >
                <span className="text-[#9E9EA8]">{t.parts.fitmentActiveCarAuto}</span>
                <span>{autoCheckedCar}</span>
              </span>
            )}
          </div>

          <form
            onSubmit={handleFitmentSubmit}
            className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
          >
            <div className="space-y-1.5">
              <label htmlFor="fit-make" className="block text-xs font-medium text-[#9E9EA8]">
                {t.parts.fitmentMakeLabel}
              </label>
              <input
                id="fit-make"
                type="text"
                required
                value={fitMake}
                onChange={(e) => setFitMake(e.target.value)}
                placeholder="Toyota"
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#0B0B0D" }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="fit-model" className="block text-xs font-medium text-[#9E9EA8]">
                {t.parts.fitmentModelLabel}
              </label>
              <input
                id="fit-model"
                type="text"
                required
                value={fitModel}
                onChange={(e) => setFitModel(e.target.value)}
                placeholder="Corolla"
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#0B0B0D" }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="fit-year" className="block text-xs font-medium text-[#9E9EA8]">
                {t.parts.fitmentYearLabel}
              </label>
              <input
                id="fit-year"
                type="number"
                required
                min={1990}
                max={2027}
                value={fitYear}
                onChange={(e) => setFitYear(e.target.value)}
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none tabular-nums"
                style={{ backgroundColor: "#0B0B0D" }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="fit-vin" className="block text-xs font-medium text-[#9E9EA8]">
                {t.parts.fitmentVinLabel}
              </label>
              <input
                id="fit-vin"
                type="text"
                dir="ltr"
                value={fitVin}
                onChange={(e) => setFitVin(e.target.value)}
                placeholder="JTDBR32E..."
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 font-mono text-xs text-left text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#0B0B0D" }}
              />
            </div>

            <button
              type="submit"
              disabled={fitChecking}
              className="pressable inline-flex items-center justify-center gap-2 rounded-[8px] border border-white/20 px-4 py-2.5 text-sm font-bold text-[#FEFEFE] hover:border-white/50 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: "#0B0B0D" }}
            >
              {fitChecking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                  <span>{t.parts.fitmentChecking}</span>
                </>
              ) : (
                <span>{t.parts.fitmentCheckBtn}</span>
              )}
            </button>
          </form>

          {fitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[8px] border border-[#D91C24]/45 px-4 py-3 text-xs text-[#FEFEFE]"
              style={{ backgroundColor: "rgba(181, 18, 25, 0.16)" }}
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]" strokeWidth={1.75} />
              <span>{fitError}</span>
            </div>
          )}

          {fitResult && (
            <div
              className="animate-glide-in rounded-[10px] border p-4 sm:p-5 space-y-3"
              style={
                fitResult.isCompatible
                  ? {
                      backgroundColor: "rgba(34, 197, 94, 0.08)",
                      borderColor: "rgba(34, 197, 94, 0.35)",
                    }
                  : {
                      backgroundColor: "rgba(181, 18, 25, 0.14)",
                      borderColor: "rgba(217, 28, 36, 0.45)",
                    }
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {fitResult.isCompatible ? (
                    <CheckCircle2 className="h-5 w-5 text-[#22C55E]" strokeWidth={2} />
                  ) : (
                    <XCircle className="h-5 w-5 text-[#FF6B6B]" strokeWidth={2} />
                  )}
                  <span className="text-sm font-bold text-[#FEFEFE]">
                    {fitResult.isCompatible
                      ? t.parts.fitmentCompatibleBadge
                      : t.parts.fitmentIncompatibleBadge}
                  </span>
                </div>

                <span
                  className="rounded-[6px] border border-white/15 px-2.5 py-1 text-xs font-bold tabular-nums text-[#FEFEFE]"
                  style={{ backgroundColor: "#0B0B0D" }}
                >
                  {t.parts.fitmentConfidenceLabel}: {fitResult.confidenceScore}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#9E9EA8]">
                <span>
                  {t.parts.fitmentMatchedByLabel}:{" "}
                  <strong className="text-[#FEFEFE]">{fitResult.matchedBy}</strong>
                </span>
                {fitResult.details?.metricToleranceCheck && (
                  <span>
                    Tolerance:{" "}
                    <strong className="text-[#FEFEFE]">
                      {fitResult.details.metricToleranceCheck}
                    </strong>
                  </span>
                )}
                {fitResult.details?.reason && (
                  <span dir="auto" className="text-[#FEFEFE]/85">
                    {fitResult.details.reason}
                  </span>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function PartDetailPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-[calc(100vh-76px)]"
          style={{ backgroundColor: "#0B0B0D" }}
        />
      }
    >
      <PartDetailContent />
    </Suspense>
  );
}

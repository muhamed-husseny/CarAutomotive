"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useGarage } from "@/context/GarageContext";
import { useCart } from "@/context/CartContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type {
  BrandDto,
  CategoryDto,
  PaginationResponse,
  ProductDto,
} from "@/types/api";
import { formatFitmentSummary, resolveProductImage } from "@/data/parts";
import { Badge } from "@/components/ui/Badge";

function PartsCatalogContent() {
  const { locale, t } = useLanguage();
  const { activeVehicle } = useGarage();
  const { items: cartItems, addItem, openDrawer } = useCart();
  const searchParams = useSearchParams();

  const initialProductsCache = apiClient.peekCache<PaginationResponse<ProductDto>>(
    "/products?pageIndex=1&pageSize=24",
    true
  );
  const [products, setProducts] = useState<ProductDto[]>(
    () => (Array.isArray(initialProductsCache?.data) ? initialProductsCache.data : [])
  );
  const [totalCount, setTotalCount] = useState<number>(() =>
    typeof initialProductsCache?.count === "number"
      ? initialProductsCache.count
      : Array.isArray(initialProductsCache?.data)
        ? initialProductsCache.data.length
        : 0
  );
  const [categories, setCategories] = useState<CategoryDto[]>(() => {
    const cached = apiClient.peekCache<CategoryDto[]>("/categories", false);
    return Array.isArray(cached) ? cached : [];
  });
  const [brands, setBrands] = useState<BrandDto[]>(() => {
    const cached = apiClient.peekCache<BrandDto[]>("/brands", false);
    return Array.isArray(cached) ? cached : [];
  });

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [selectedBrandId, setSelectedBrandId] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get("q") ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState<string>(
    searchParams.get("q") ?? ""
  );

  const [loading, setLoading] = useState<boolean>(
    () => !Array.isArray(initialProductsCache?.data)
  );
  const [apiError, setApiError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 260);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Load Categories & Brands once from live API
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiClient.get<CategoryDto[]>("/categories", { auth: false }).catch(() => []),
      apiClient.get<BrandDto[]>("/brands", { auth: false }).catch(() => []),
    ]).then(([cats, brs]) => {
      if (cancelled) return;
      setCategories(Array.isArray(cats) ? cats : []);
      setBrands(Array.isArray(brs) ? brs : []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load live Products whenever filters change
  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    params.set("pageIndex", "1");
    params.set("pageSize", "24");
    if (selectedCategoryId) params.set("categoryId", selectedCategoryId);
    if (selectedBrandId) params.set("brandId", selectedBrandId);
    if (sortBy) params.set("sort", sortBy);
    if (debouncedSearch) params.set("search", debouncedSearch);

    apiClient
      .get<PaginationResponse<ProductDto>>(`/products?${params.toString()}`, {
        auth: true,
      })
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setProducts(list);
        setTotalCount(typeof res?.count === "number" ? res.count : list.length);
        setApiError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setApiError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
        setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    selectedCategoryId,
    selectedBrandId,
    sortBy,
    debouncedSearch,
    reloadTick,
    t.workshops.apiOfflineSubtitle,
  ]);

  function triggerToast(message: string) {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }

  async function handleAdd(product: ProductDto) {
    setAddingId(product.id);
    try {
      await addItem(product.id, 1, {
        productName: product.name,
        price: product.price,
        imageUrl: resolveProductImage(product),
        categoryName: product.categoryName,
      });
      triggerToast(
        locale === "ar"
          ? `تمت إضافة ${product.name} للسلة`
          : `${product.name} — ${t.parts.addedToCartToast}`
      );
    } catch {
      triggerToast(
        locale === "ar"
          ? "تعذّر الإضافة للسلة. حاول مرة أخرى."
          : "Could not add item to cart."
      );
    } finally {
      setAddingId(null);
    }
  }

  function resetFilters() {
    setSelectedCategoryId("");
    setSelectedBrandId("");
    setSortBy("");
    setSearchQuery("");
    setDebouncedSearch("");
    setLoading(true);
  }

  const activeCarLabel = useMemo(() => {
    if (!activeVehicle) return null;
    return `${activeVehicle.make} ${activeVehicle.model} ${activeVehicle.year}`;
  }, [activeVehicle]);

  function matchesActiveCar(product: ProductDto): boolean {
    if (!activeVehicle || !product.compatibilities || product.compatibilities.length === 0) {
      return false;
    }
    return product.compatibilities.some(
      (c) =>
        c.make.trim().toLowerCase() === activeVehicle.make.trim().toLowerCase() &&
        c.model.trim().toLowerCase() === activeVehicle.model.trim().toLowerCase() &&
        c.year === activeVehicle.year
    );
  }

  return (
    <div
      className="min-h-[calc(100vh-76px)]"
      style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
    >
      {/* Header & Filter Strip */}
      <section className="border-b border-white/10">
        <div className="mx-auto max-w-[1360px] px-4 py-7 sm:px-6 lg:px-10 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-black tracking-[-0.02em] text-[#FEFEFE]">
                {t.parts.pageTitle}
              </h1>
              <p className="text-sm text-[#9E9EA8]">
                {t.parts.pageSubtitle} ·{" "}
                <span className="font-semibold text-[#FEFEFE] tabular-nums">
                  {totalCount}
                </span>{" "}
                {t.parts.resultsCount}
              </p>
            </div>

            {activeCarLabel && (
              <Link
                href="/garage"
                className="inline-flex items-center gap-2 rounded-[8px] border border-white/15 px-3.5 py-2 text-xs font-semibold text-[#FEFEFE] hover:border-white/35"
                style={{ backgroundColor: "#141418" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#F5B82E]" />
                <span>{activeCarLabel}</span>
              </Link>
            )}
          </div>

          {/* Search + Brand + Sort */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#9E9EA8]"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setLoading(true);
                  setSearchQuery(e.target.value);
                }}
                placeholder={t.parts.searchPlaceholder}
                className="w-full rounded-[8px] border border-white/12 pe-9 ps-10 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/60 focus:border-white/40 focus:outline-none"
                style={{ backgroundColor: "#141418" }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    setSearchQuery("");
                    setDebouncedSearch("");
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 end-3 -translate-y-1/2 text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedBrandId}
                onChange={(e) => {
                  setLoading(true);
                  setSelectedBrandId(e.target.value);
                }}
                aria-label={t.parts.allBrands}
                className="rounded-[8px] border border-white/12 px-3.5 py-2.5 text-xs font-semibold text-[#FEFEFE] focus:border-white/40 focus:outline-none cursor-pointer"
                style={{ backgroundColor: "#141418" }}
              >
                <option value="">{t.parts.allBrands}</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={String(brand.id)}>
                    {brand.name}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => {
                  setLoading(true);
                  setSortBy(e.target.value);
                }}
                aria-label="Sort products"
                className="rounded-[8px] border border-white/12 px-3.5 py-2.5 text-xs font-semibold text-[#FEFEFE] focus:border-white/40 focus:outline-none cursor-pointer"
                style={{ backgroundColor: "#141418" }}
              >
                <option value="">{t.parts.sortNewest}</option>
                <option value="priceAsc">{t.parts.sortPriceAsc}</option>
                <option value="priceDesc">{t.parts.sortPriceDesc}</option>
              </select>
            </div>
          </div>

          {/* Live Category Filter Strip */}
          {categories.length > 0 && (
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setSelectedCategoryId("");
                }}
                className="pressable shrink-0 rounded-[6px] border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={
                  selectedCategoryId === ""
                    ? {
                        backgroundColor: "#FEFEFE",
                        borderColor: "#FEFEFE",
                        color: "#0B0B0D",
                      }
                    : {
                        backgroundColor: "transparent",
                        borderColor: "rgba(255,255,255,0.12)",
                        color: "#9E9EA8",
                      }
                }
              >
                {t.parts.allCategories}
              </button>

              {categories.map((cat) => {
                const selected = selectedCategoryId === String(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setLoading(true);
                      setSelectedCategoryId(String(cat.id));
                    }}
                    className="pressable shrink-0 rounded-[6px] border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    style={
                      selected
                        ? {
                            backgroundColor: "#FEFEFE",
                            borderColor: "#FEFEFE",
                            color: "#0B0B0D",
                          }
                        : {
                            backgroundColor: "transparent",
                            borderColor: "rgba(255,255,255,0.12)",
                            color: "#9E9EA8",
                          }
                    }
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Live Products Grid */}
      <section className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-96 rounded-[12px] border border-white/10 skeleton-shimmer"
              />
            ))}
          </div>
        ) : apiError ? (
          <div
            className="mx-auto max-w-lg rounded-[12px] border border-[#D91C24]/35 p-8 text-center space-y-3"
            style={{ backgroundColor: "#141418" }}
          >
            <AlertCircle className="mx-auto h-7 w-7 text-[#FF6B6B]" strokeWidth={1.75} />
            <p className="text-base font-bold text-[#FEFEFE]">{t.workshops.apiOfflineTitle}</p>
            <p className="text-xs text-[#9E9EA8]">{apiError}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setApiError(null);
                setReloadTick((prev) => prev + 1);
              }}
              className="pressable mt-2 inline-flex items-center gap-2 rounded-[8px] px-4 py-2 text-xs font-bold text-[#FEFEFE] cursor-pointer"
              style={{ backgroundColor: "#B51219" }}
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{t.workshops.retryLoad}</span>
            </button>
          </div>
        ) : products.length === 0 ? (
          <div
            className="mx-auto max-w-lg rounded-[12px] border border-white/10 p-8 text-center space-y-3"
            style={{ backgroundColor: "#141418" }}
          >
            <p className="text-base font-bold text-[#FEFEFE]">{t.parts.emptyTitle}</p>
            <p className="text-sm text-[#9E9EA8]">{t.parts.emptySubtitle}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="pressable mt-2 inline-flex items-center rounded-[8px] px-4 py-2 text-xs font-bold text-[#FEFEFE] cursor-pointer"
              style={{ backgroundColor: "#B51219" }}
            >
              {t.parts.resetFilters}
            </button>
          </div>
        ) : (
          <div
            key={`${selectedCategoryId}-${selectedBrandId}-${sortBy}-${debouncedSearch}`}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {products.map((product, idx) => {
              const imagePath = resolveProductImage(product);
              const fits = matchesActiveCar(product);
              const inCartItem = cartItems.find((i) => i.productId === product.id);
              const isAdding = addingId === product.id;
              const isOutOfStock = product.stockCount <= 0;

              return (
                <article
                  key={product.id}
                  className="animate-glide-in group flex flex-col overflow-hidden rounded-[12px] border border-white/10 transition-colors hover:border-white/25"
                  style={{
                    animationDelay: `${idx * 40}ms`,
                    backgroundColor: "#141418",
                  }}
                >
                  <Link
                    href={`/parts/${encodeURIComponent(product.id)}`}
                    className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/8"
                  >
                    <Image
                      src={imagePath}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    {fits && activeVehicle && (
                      <div className="absolute start-3 top-3">
                        <Badge variant="fitment">
                          <Check className="h-3 w-3 text-[#F5B82E]" strokeWidth={2.25} />
                          <span>
                            {t.sections.fitsPrefix} {activeVehicle.model} {activeVehicle.year}
                          </span>
                        </Badge>
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#9E9EA8]">
                        <span>
                          {product.brandName} · {product.categoryName}
                        </span>
                        <span
                          className={
                            isOutOfStock ? "text-[#FF6B6B]" : "text-[#22C55E]"
                          }
                        >
                          {isOutOfStock ? t.parts.outOfStock : t.parts.inStock}
                        </span>
                      </div>

                      <Link
                        href={`/parts/${encodeURIComponent(product.id)}`}
                        dir="auto"
                        className="line-clamp-2 text-base font-bold leading-snug text-[#FEFEFE] hover:underline"
                      >
                        {product.name}
                      </Link>

                      <p dir="auto" className="text-xs text-[#9E9EA8] line-clamp-1">
                        {formatFitmentSummary(product)}
                      </p>
                    </div>

                    <div className="space-y-3 border-t border-white/8 pt-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-lg font-black tabular-nums text-[#FEFEFE]">
                          {product.price.toLocaleString()}{" "}
                          <span className="text-xs font-normal text-[#9E9EA8]">
                            {t.sections.egp}
                          </span>
                        </span>

                        <Link
                          href={`/parts/${encodeURIComponent(product.id)}`}
                          className="text-xs font-semibold text-[#9E9EA8] transition-colors hover:text-[#FEFEFE]"
                        >
                          {t.parts.viewDetails}
                        </Link>
                      </div>

                      <button
                        type="button"
                        disabled={isOutOfStock || isAdding}
                        onClick={() =>
                          inCartItem ? openDrawer() : void handleAdd(product)
                        }
                        className="pressable inline-flex w-full items-center justify-center gap-2 rounded-[8px] px-4 py-2.5 text-xs font-bold disabled:opacity-50 cursor-pointer"
                        style={
                          inCartItem
                            ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                            : { backgroundColor: "#B51219", color: "#FEFEFE" }
                        }
                      >
                        {isAdding ? (
                          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                        ) : inCartItem ? (
                          <>
                            <Check className="h-3.5 w-3.5" strokeWidth={2} />
                            <span>
                              {t.sections.added} ({inCartItem.quantity})
                            </span>
                          </>
                        ) : (
                          <span>{t.parts.addToCart}</span>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {toast && (
        <div
          role="status"
          className="animate-toast-in fixed bottom-6 end-6 z-50 flex items-center gap-2 rounded-[8px] border border-white/15 px-4 py-3 text-xs font-semibold text-[#FEFEFE] shadow-xl"
          style={{ backgroundColor: "#141418" }}
        >
          <Check className="h-4 w-4 text-[#F5B82E]" strokeWidth={2.25} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default function PartsPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-[calc(100vh-76px)]"
          style={{ backgroundColor: "#0B0B0D" }}
        />
      }
    >
      <PartsCatalogContent />
    </Suspense>
  );
}

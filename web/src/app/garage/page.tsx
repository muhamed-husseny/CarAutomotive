"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  Car,
  Check,
  Fuel,
  Gauge,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useGarage } from "@/context/GarageContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type { AppointmentDto, OrderResponseDto } from "@/types/api";
import { Skeleton } from "@/components/ui/Skeleton";

const FUEL_TYPES = ["Petrol", "Hybrid", "Electric", "Diesel"] as const;

function GaragePageContent() {
  const { locale, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get("tab");
  const initialTab: "vehicles" | "bookings" | "orders" =
    urlTab === "bookings" ? "bookings" : urlTab === "orders" ? "orders" : "vehicles";
  const [activeTab, setActiveTab] = useState<"vehicles" | "bookings" | "orders">(initialTab);
  const [bookings, setBookings] = useState<AppointmentDto[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderResponseDto[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [ordersReloadKey, setOrdersReloadKey] = useState(0);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const {
    vehicles,
    activeVehicle,
    isLoading,
    error,
    setActiveVehicleId,
    addVehicle,
    refreshVehicles,
  } = useGarage();

  const [showAddForm, setShowAddForm] = useState(false);
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2022");
  const [mileage, setMileage] = useState("45000");
  const [plateCode, setPlateCode] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [fuelType, setFuelType] = useState<string>("Petrol");
  const [color, setColor] = useState("");
  const [vin, setVin] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const [bookingsReloadKey, setBookingsReloadKey] = useState(0);

  const loadBookings = useCallback(() => {
    setBookingsLoading(true);
    setBookingsError(null);
    setBookingsReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || activeTab !== "bookings") return;
    let cancelled = false;

    apiClient
      .get<AppointmentDto[]>("/appointments/my-appointments")
      .then((data) => {
        if (cancelled) return;
        setBookings(Array.isArray(data) ? data : []);
        setBookingsError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setBookingsError(
          err instanceof ApiError
            ? err.message
            : locale === "ar"
              ? "تعذّر تحميل الحجوزات حالياً."
              : "Could not load your bookings right now."
        );
      })
      .finally(() => {
        if (!cancelled) {
          setBookingsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, activeTab, bookingsReloadKey, locale]);

  function getStatusLabel(status: string): string {
    const normalized = status.toLowerCase();
    if (normalized.includes("confirm")) return t.garage.bookingStatusConfirmed;
    if (normalized.includes("complet")) return t.garage.bookingStatusCompleted;
    if (normalized.includes("cancel")) return t.garage.bookingStatusCancelled;
    return t.garage.bookingStatusPending;
  }

  const loadOrders = useCallback(() => {
    setOrdersLoading(true);
    setOrdersError(null);
    setOrdersReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || activeTab !== "orders") return;
    let cancelled = false;

    apiClient
      .get<OrderResponseDto[]>("/orders")
      .then((data) => {
        if (cancelled) return;
        setOrders(Array.isArray(data) ? data : []);
        setOrdersError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setOrdersError(
          err instanceof ApiError
            ? err.message
            : locale === "ar"
              ? "تعذّر تحميل الطلبات حالياً."
              : "Could not load your orders right now."
        );
      })
      .finally(() => {
        if (!cancelled) setOrdersLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, activeTab, ordersReloadKey, locale]);

  async function handleCancelOrder(orderId: string) {
    setCancellingOrderId(orderId);
    try {
      await apiClient.put(`/orders/${encodeURIComponent(orderId)}/cancel`);
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId ? { ...o, fulfillmentStatus: "CANCELLED" } : o
        )
      );
      showToast(t.garage.orderCancelledToast);
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.message
          : locale === "ar"
            ? "لا يمكن إلغاء الطلب في حالته الحالية."
            : "Order cannot be cancelled in its current status."
      );
    } finally {
      setCancellingOrderId(null);
    }
  }

  function getOrderStatusLabel(status: string): string {
    const upper = status.toUpperCase();
    if (upper.includes("PROCESS")) return t.garage.orderStatusProcessing;
    if (upper.includes("DELIVER") || upper.includes("COMPLET")) return t.garage.orderStatusDelivered;
    if (upper.includes("CANCEL")) return t.garage.orderStatusCancelled;
    return t.garage.orderStatusPending;
  }

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }

  async function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setSubmitting(true);

    try {
      await addVehicle({
        make: make.trim(),
        model: model.trim(),
        year: Number(year) || new Date().getFullYear(),
        mileage: Number(mileage) || 0,
        plateCode: plateCode.trim() || undefined,
        plateNumber: plateNumber.trim() || undefined,
        fuelType: fuelType || undefined,
        color: color.trim() || undefined,
        vin: vin.trim() || undefined,
        images: [],
      });

      setMake("");
      setModel("");
      setYear("2022");
      setMileage("45000");
      setPlateCode("");
      setPlateNumber("");
      setColor("");
      setVin("");
      setShowAddForm(false);
      showToast(t.garage.vehicleAddedToast);
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : locale === "ar"
            ? "تعذّر حفظ السيارة. تأكد من البيانات وحاول مرة أخرى."
            : "Could not save vehicle. Please verify your inputs."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleSelectActive(id: string) {
    setActiveVehicleId(id);
    showToast(t.garage.activeChangedToast);
  }

  return (
    <div
      className="min-h-[calc(100vh-76px)]"
      style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
    >
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-10">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <h1 className="text-balance text-3xl font-black tracking-[-0.02em] text-[#FEFEFE] sm:text-4xl">
              {t.garage.title}
            </h1>
            <p className="max-w-xl text-sm text-[#9E9EA8]">{t.garage.subtitle}</p>
          </div>

          {isAuthenticated && activeTab === "vehicles" && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="pressable inline-flex items-center justify-center gap-2 rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110 cursor-pointer self-start sm:self-auto"
              style={{ backgroundColor: showAddForm ? "#1E1E25" : "#B51219" }}
            >
              {showAddForm ? (
                <>
                  <X className="h-4 w-4" strokeWidth={1.75} />
                  <span>{t.garage.cancelBtn}</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" strokeWidth={2} />
                  <span>{t.garage.addVehicleBtn}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Guest State */}
        {!isAuthenticated ? (
          <div
            className="mx-auto mt-14 max-w-md rounded-[14px] border border-white/10 px-7 py-9 text-center space-y-5"
            style={{ backgroundColor: "#141418" }}
          >
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[#FEFEFE]">{t.garage.guestTitle}</h2>
              <p className="text-sm leading-relaxed text-[#9E9EA8]">
                {t.garage.guestSubtitle}
              </p>
            </div>
            <div className="flex flex-col justify-center gap-2.5 sm:flex-row pt-1">
              <Link
                href="/login"
                className="pressable inline-flex items-center justify-center rounded-[8px] px-6 py-2.5 text-sm font-bold text-[#FEFEFE] hover:brightness-110"
                style={{ backgroundColor: "#B51219" }}
              >
                {t.garage.guestLoginCta}
              </Link>
              <Link
                href="/signup"
                className="pressable inline-flex items-center justify-center rounded-[8px] border border-white/15 px-6 py-2.5 text-sm font-semibold text-[#FEFEFE] hover:border-white/40"
              >
                {t.garage.guestSignupCta}
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* Vehicles / Bookings Tab Switcher */}
            <div
              className="inline-flex rounded-[8px] border border-white/12 p-1"
              style={{ backgroundColor: "#141418" }}
            >
              <button
                type="button"
                onClick={() => setActiveTab("vehicles")}
                className="pressable inline-flex items-center gap-2 rounded-[6px] px-4 py-2 text-xs font-bold cursor-pointer"
                style={
                  activeTab === "vehicles"
                    ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                    : { color: "#9E9EA8" }
                }
              >
                <Car className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{t.garage.tabVehicles}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("bookings");
                  setShowAddForm(false);
                  setBookingsLoading(true);
                  setBookingsError(null);
                }}
                className="pressable inline-flex items-center gap-2 rounded-[6px] px-4 py-2 text-xs font-bold cursor-pointer"
                style={
                  activeTab === "bookings"
                    ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                    : { color: "#9E9EA8" }
                }
              >
                <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{t.garage.tabBookings}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("orders");
                  setShowAddForm(false);
                  setOrdersLoading(true);
                  setOrdersError(null);
                }}
                className="pressable inline-flex items-center gap-2 rounded-[6px] px-4 py-2 text-xs font-bold cursor-pointer"
                style={
                  activeTab === "orders"
                    ? { backgroundColor: "#FEFEFE", color: "#0B0B0D" }
                    : { color: "#9E9EA8" }
                }
              >
                <Package className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{t.garage.tabOrders}</span>
              </button>
            </div>

            {activeTab === "orders" ? (
              ordersLoading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-44 rounded-[12px]" />
                  ))}
                </div>
              ) : ordersError ? (
                <div
                  className="flex flex-col items-center justify-center rounded-[12px] border border-white/10 p-8 text-center space-y-3"
                  style={{ backgroundColor: "#141418" }}
                >
                  <AlertCircle className="h-6 w-6 text-[#FF6B6B]" strokeWidth={1.75} />
                  <p className="text-sm text-[#FEFEFE]">{ordersError}</p>
                  <button
                    type="button"
                    onClick={loadOrders}
                    className="pressable inline-flex items-center gap-1.5 rounded-[8px] border border-white/15 px-4 py-2 text-xs font-semibold text-[#FEFEFE] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{t.garage.retryBtn}</span>
                  </button>
                </div>
              ) : orders.length === 0 ? (
                <div
                  className="mx-auto max-w-lg rounded-[16px] border border-white/10 p-8 text-center space-y-3"
                  style={{ backgroundColor: "#141418" }}
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] border border-white/12 bg-white/5 text-[#FEFEFE]">
                    <Package className="h-6 w-6" strokeWidth={1.75} />
                  </div>
                  <h2 className="text-lg font-bold text-[#FEFEFE]">
                    {t.garage.ordersEmptyTitle}
                  </h2>
                  <p className="text-sm text-[#9E9EA8]">{t.garage.ordersEmptySubtitle}</p>
                  <Link
                    href="/parts"
                    className="pressable mt-2 inline-flex items-center justify-center rounded-[8px] px-5 py-2.5 text-xs font-bold text-[#FEFEFE]"
                    style={{ backgroundColor: "#B51219" }}
                  >
                    {t.garage.browsePartsCta}
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {orders.map((order) => {
                    const statusUpper = order.fulfillmentStatus.toUpperCase();
                    const canCancel =
                      !statusUpper.includes("CANCEL") &&
                      !statusUpper.includes("DELIVER") &&
                      !statusUpper.includes("SHIP") &&
                      !statusUpper.includes("DISPATCH") &&
                      !statusUpper.includes("WORKSHOP");
                    const isCancelling = cancellingOrderId === order.orderId;

                    return (
                      <div
                        key={order.orderId}
                        className="flex flex-col justify-between rounded-[12px] border border-white/10 p-5 space-y-4"
                        style={{ backgroundColor: "#141418" }}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-mono text-sm font-bold text-[#FEFEFE]">
                                {order.orderNumber}
                              </p>
                              <p className="mt-0.5 text-xs text-[#9E9EA8] tabular-nums">
                                {new Date(order.createdAt).toLocaleString(
                                  locale === "ar" ? "ar-EG" : "en-US",
                                  { dateStyle: "medium", timeStyle: "short" }
                                )}
                              </p>
                            </div>
                            <span
                              className="rounded-[6px] border px-2.5 py-1 text-[11px] font-semibold"
                              style={
                                statusUpper.includes("PROCESS") || statusUpper.includes("DELIVER")
                                  ? {
                                      backgroundColor: "rgba(34, 197, 94, 0.12)",
                                      borderColor: "rgba(34, 197, 94, 0.35)",
                                      color: "#22C55E",
                                    }
                                  : statusUpper.includes("CANCEL")
                                    ? {
                                        backgroundColor: "rgba(255, 107, 107, 0.1)",
                                        borderColor: "rgba(255, 107, 107, 0.3)",
                                        color: "#FF6B6B",
                                      }
                                    : {
                                        backgroundColor: "rgba(255,255,255,0.06)",
                                        borderColor: "rgba(255,255,255,0.15)",
                                        color: "#FEFEFE",
                                      }
                              }
                            >
                              {getOrderStatusLabel(order.fulfillmentStatus)}
                            </span>
                          </div>

                          <div className="space-y-1.5 border-t border-white/8 pt-3 text-xs">
                            {order.items.map((item) => (
                              <div
                                key={`${order.orderId}-${item.productId}`}
                                className="flex items-center justify-between gap-2 text-[#9E9EA8]"
                              >
                                <span dir="auto" className="truncate text-[#FEFEFE]/90">
                                  {item.quantity}× {item.productName}
                                </span>
                                <span className="shrink-0 tabular-nums">
                                  {item.totalPriceEGP.toLocaleString()} {t.sections.egp}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-white/8 pt-3">
                          <span className="text-sm font-black tabular-nums text-[#FEFEFE]">
                            {order.totalAmountEGP.toLocaleString()} {t.sections.egp}
                          </span>

                          {canCancel && (
                            <button
                              type="button"
                              disabled={isCancelling}
                              onClick={() => void handleCancelOrder(order.orderId)}
                              className="pressable rounded-[6px] border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#9E9EA8] hover:border-[#FF6B6B]/50 hover:text-[#FF6B6B] disabled:opacity-50 cursor-pointer"
                            >
                              {isCancelling ? t.garage.cancellingOrder : t.garage.cancelOrderBtn}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : activeTab === "bookings" ? (
              bookingsLoading ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-36 rounded-[12px]" />
                  ))}
                </div>
              ) : bookingsError ? (
                <div
                  className="flex flex-col items-center justify-center rounded-[12px] border border-white/10 p-8 text-center space-y-3"
                  style={{ backgroundColor: "#141418" }}
                >
                  <AlertCircle className="h-6 w-6 text-[#FF6B6B]" strokeWidth={1.75} />
                  <p className="text-sm text-[#FEFEFE]">{bookingsError}</p>
                  <button
                    type="button"
                    onClick={loadBookings}
                    className="pressable inline-flex items-center gap-1.5 rounded-[8px] border border-white/15 px-4 py-2 text-xs font-semibold text-[#FEFEFE] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{t.garage.retryBtn}</span>
                  </button>
                </div>
              ) : bookings.length === 0 ? (
                <div
                  className="mx-auto max-w-lg rounded-[16px] border border-white/10 p-8 text-center space-y-3"
                  style={{ backgroundColor: "#141418" }}
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] border border-white/12 bg-white/5 text-[#FEFEFE]">
                    <Calendar className="h-6 w-6" strokeWidth={1.75} />
                  </div>
                  <h2 className="text-lg font-bold text-[#FEFEFE]">
                    {t.garage.bookingsEmptyTitle}
                  </h2>
                  <p className="text-sm text-[#9E9EA8]">{t.garage.bookingsEmptySubtitle}</p>
                  <Link
                    href="/workshops"
                    className="pressable mt-2 inline-flex items-center justify-center rounded-[8px] px-5 py-2.5 text-xs font-bold text-[#FEFEFE]"
                    style={{ backgroundColor: "#B51219" }}
                  >
                    {t.garage.exploreWorkshopsCta}
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-[12px] border border-white/10 p-5 space-y-3"
                      style={{ backgroundColor: "#141418" }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-bold text-[#FEFEFE]">
                            {b.mechanicName}
                          </h3>
                          <p className="mt-1 text-xs text-[#9E9EA8] tabular-nums">
                            {new Date(b.appointmentDate).toLocaleString(
                              locale === "ar" ? "ar-EG" : "en-US",
                              { dateStyle: "medium", timeStyle: "short" }
                            )}
                          </p>
                        </div>
                        <span className="rounded-[6px] border border-white/15 bg-white/6 px-2.5 py-1 text-[11px] font-semibold text-[#FEFEFE]">
                          {getStatusLabel(b.status)}
                        </span>
                      </div>

                      {b.notes && (
                        <p className="text-xs leading-relaxed text-[#9E9EA8]">{b.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              )
            ) : (
              <>
            {/* Add Vehicle Drawer Form */}
            {showAddForm && (
              <form
                onSubmit={handleAddSubmit}
                className="animate-glide-in rounded-[16px] border border-white/12 p-6 sm:p-8 space-y-6"
                style={{ backgroundColor: "#141418" }}
              >
                <h2 className="text-lg font-bold text-[#FEFEFE]">{t.garage.formTitle}</h2>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-[8px] border border-[#D91C24]/45 px-4 py-3 text-xs font-medium text-[#FEFEFE]"
                    style={{ backgroundColor: "rgba(181, 18, 25, 0.16)" }}
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]"
                      strokeWidth={1.75}
                    />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-1.5">
                    <label htmlFor="v-make" className="block text-xs font-semibold text-[#FEFEFE]/90">
                      {t.garage.makeLabel}
                    </label>
                    <input
                      id="v-make"
                      type="text"
                      required
                      value={make}
                      onChange={(e) => setMake(e.target.value)}
                      placeholder="Toyota"
                      className="w-full rounded-[8px] border border-white/12 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="v-model" className="block text-xs font-semibold text-[#FEFEFE]/90">
                      {t.garage.modelLabel}
                    </label>
                    <input
                      id="v-model"
                      type="text"
                      required
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      placeholder="Corolla"
                      className="w-full rounded-[8px] border border-white/12 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="v-year" className="block text-xs font-semibold text-[#FEFEFE]/90">
                      {t.garage.yearLabel}
                    </label>
                    <input
                      id="v-year"
                      type="number"
                      required
                      min={1980}
                      max={2027}
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-[8px] border border-white/12 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#FEFEFE] tabular-nums focus:border-white/50 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="v-mileage"
                      className="block text-xs font-semibold text-[#FEFEFE]/90"
                    >
                      {t.garage.mileageLabel}
                    </label>
                    <input
                      id="v-mileage"
                      type="number"
                      required
                      min={0}
                      value={mileage}
                      onChange={(e) => setMileage(e.target.value)}
                      className="w-full rounded-[8px] border border-white/12 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#FEFEFE] tabular-nums focus:border-white/50 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="v-plate-code"
                      className="block text-xs font-semibold text-[#FEFEFE]/90"
                    >
                      {t.garage.plateCodeLabel}
                    </label>
                    <input
                      id="v-plate-code"
                      type="text"
                      value={plateCode}
                      onChange={(e) => setPlateCode(e.target.value)}
                      placeholder="س ص ع"
                      className="w-full rounded-[8px] border border-white/12 bg-[#0B0B0D] px-3.5 py-2.5 font-mono text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="v-plate-num"
                      className="block text-xs font-semibold text-[#FEFEFE]/90"
                    >
                      {t.garage.plateNumberLabel}
                    </label>
                    <input
                      id="v-plate-num"
                      type="text"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      placeholder="4821"
                      className="w-full rounded-[8px] border border-white/12 bg-[#0B0B0D] px-3.5 py-2.5 font-mono text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="v-fuel" className="block text-xs font-semibold text-[#FEFEFE]/90">
                      {t.garage.fuelTypeLabel}
                    </label>
                    <select
                      id="v-fuel"
                      value={fuelType}
                      onChange={(e) => setFuelType(e.target.value)}
                      className="w-full rounded-[8px] border border-white/12 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                    >
                      {FUEL_TYPES.map((ft) => (
                        <option key={ft} value={ft}>
                          {ft}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="v-color"
                      className="block text-xs font-semibold text-[#FEFEFE]/90"
                    >
                      {t.garage.colorLabel}
                    </label>
                    <input
                      id="v-color"
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder={locale === "ar" ? "فضي" : "Silver"}
                      className="w-full rounded-[8px] border border-white/12 bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 max-w-md">
                  <label htmlFor="v-vin" className="block text-xs font-semibold text-[#FEFEFE]/90">
                    {t.garage.vinLabel}
                  </label>
                  <input
                    id="v-vin"
                    type="text"
                    value={vin}
                    onChange={(e) => setVin(e.target.value)}
                    placeholder="JTDBR32E720054321"
                    className="w-full rounded-[8px] border border-white/12 bg-[#0B0B0D] px-3.5 py-2.5 font-mono text-sm uppercase text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="pressable rounded-[8px] border border-white/15 px-5 py-2.5 text-xs font-semibold text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
                  >
                    {t.garage.cancelBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="pressable inline-flex items-center gap-2 rounded-[8px] px-6 py-2.5 text-xs font-bold text-[#FEFEFE] hover:brightness-110 disabled:opacity-60 cursor-pointer"
                    style={{ backgroundColor: "#B51219" }}
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />}
                    <span>{submitting ? t.garage.savingVehicle : t.garage.saveVehicleBtn}</span>
                  </button>
                </div>
              </form>
            )}

            {/* API Error State */}
            {error && (
              <div
                className="flex flex-col items-start justify-between gap-4 rounded-[12px] border border-[#D91C24]/40 p-5 sm:flex-row sm:items-center"
                style={{ backgroundColor: "rgba(181, 18, 25, 0.14)" }}
              >
                <div className="flex items-center gap-3 text-sm text-[#FEFEFE]">
                  <AlertCircle className="h-5 w-5 shrink-0 text-[#FF6B6B]" strokeWidth={1.75} />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshVehicles()}
                  className="pressable inline-flex items-center gap-1.5 rounded-[6px] border border-white/20 px-4 py-2 text-xs font-semibold text-[#FEFEFE] hover:bg-white/10 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{t.garage.retryBtn}</span>
                </button>
              </div>
            )}

            {/* Loading Skeletons */}
            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-[16px] border border-white/8 p-6 space-y-4"
                    style={{ backgroundColor: "#141418" }}
                  >
                    <Skeleton className="h-5 w-1/2 rounded-md" />
                    <Skeleton className="h-4 w-1/3 rounded-md" />
                    <Skeleton className="h-10 w-full rounded-[8px]" />
                  </div>
                ))}
              </div>
            ) : vehicles.length === 0 ? (
              <div
                className="rounded-[16px] border border-white/10 p-12 text-center"
                style={{ backgroundColor: "#141418" }}
              >
                <Car className="mx-auto h-8 w-8 text-[#9E9EA8]" strokeWidth={1.5} />
                <h2 className="mt-4 text-lg font-bold text-[#FEFEFE]">{t.garage.emptyTitle}</h2>
                <p className="mt-1.5 text-sm text-[#9E9EA8]">{t.garage.emptySubtitle}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {vehicles.map((v) => {
                  const isActive = activeVehicle?.id === v.id;
                  const plateText = [v.plateCode, v.plateNumber].filter(Boolean).join(" ");
                  return (
                    <div
                      key={v.id}
                      className="animate-glide-in flex flex-col justify-between rounded-[16px] border p-6 transition-colors"
                      style={{
                        backgroundColor: "#141418",
                        borderColor: isActive ? "rgba(254, 254, 254, 0.4)" : "rgba(255, 255, 255, 0.09)",
                      }}
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-bold text-[#FEFEFE]">
                              {v.make} {v.model}
                            </h3>
                            <p className="mt-0.5 text-xs font-semibold text-[#9E9EA8] tabular-nums">
                              {v.year}
                              {v.color ? ` · ${v.color}` : ""}
                            </p>
                          </div>

                          {isActive && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-[#FEFEFE]">
                              <Check className="h-3 w-3 text-[#F5B82E]" strokeWidth={2.25} />
                              <span>{t.garage.activeBadge}</span>
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#9E9EA8]">
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Gauge className="h-3.5 w-3.5" strokeWidth={1.75} />
                            {v.mileage.toLocaleString()} {t.garage.kmUnit}
                          </span>
                          {v.fuelType && (
                            <span className="inline-flex items-center gap-1.5">
                              <Fuel className="h-3.5 w-3.5" strokeWidth={1.75} />
                              {v.fuelType}
                            </span>
                          )}
                        </div>

                        {(plateText || v.vin) && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {plateText && (
                              <span className="rounded-[6px] border border-white/12 bg-[#0B0B0D] px-2.5 py-1 font-mono text-xs text-[#FEFEFE]">
                                {plateText}
                              </span>
                            )}
                            {v.vin && (
                              <span className="rounded-[6px] border border-white/8 bg-[#0B0B0D] px-2.5 py-1 font-mono text-[11px] text-[#9E9EA8]">
                                {v.vin}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-6 border-t border-white/8 pt-4">
                        {isActive ? (
                          <Link
                            href="/parts"
                            className="pressable flex w-full items-center justify-center rounded-[6px] bg-[#FEFEFE] px-4 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#EBEBEB]"
                          >
                            {locale === "ar"
                              ? `تصفح قطع غيار ${v.make} ${v.model}`
                              : `Browse ${v.make} ${v.model} parts`}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSelectActive(v.id)}
                            className="pressable flex w-full items-center justify-center rounded-[6px] border border-white/15 px-4 py-2 text-xs font-semibold text-[#FEFEFE] hover:border-white/40 cursor-pointer"
                          >
                            {t.garage.setActiveBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
              </>
            )}
          </div>
        )}
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-6 end-6 z-50 flex items-center gap-2 rounded-[8px] border border-white/15 px-4 py-2.5 text-xs font-semibold text-[#FEFEFE] shadow-[0_12px_32px_rgba(0,0,0,0.6)]"
          style={{ backgroundColor: "#141418" }}
        >
          <Check className="h-3.5 w-3.5 text-[#F5B82E]" strokeWidth={2.25} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default function GaragePage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-[calc(100vh-76px)]"
          style={{ backgroundColor: "#0B0B0D" }}
        />
      }
    >
      <GaragePageContent />
    </Suspense>
  );
}

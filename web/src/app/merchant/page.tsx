"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type {
  MechanicProfileDto,
  MerchantOrderDto,
  UpdateFulfillmentStatusDto,
} from "@/types/api";

const FULFILLMENT_STATUSES = [
  "PENDING",
  "PROCESSING",
  "DISPATCHED",
  "AT_WORKSHOP",
  "DELIVERED",
  "CANCELLED",
] as const;

function getFulfillmentMeta(status: string, locale: "en" | "ar") {
  const s = status.toUpperCase();
  const map: Record<string, { en: string; ar: string; tone: string }> = {
    PENDING: {
      en: "Pending",
      ar: "بانتظار الدفع",
      tone: "border-white/20 bg-white/8 text-[#9E9EA8]",
    },
    PROCESSING: {
      en: "Processing",
      ar: "قيد التجهيز",
      tone: "border-[#F5B82E]/35 bg-[#F5B82E]/10 text-[#F5B82E]",
    },
    DISPATCHED: {
      en: "Dispatched",
      ar: "تم الشحن",
      tone: "border-white/25 bg-white/10 text-[#FEFEFE]",
    },
    AT_WORKSHOP: {
      en: "At partner workshop",
      ar: "وصل الورشة للتركيب",
      tone: "border-[#F5B82E]/40 bg-[#F5B82E]/15 text-[#F5B82E]",
    },
    DELIVERED: {
      en: "Delivered",
      ar: "تم التسليم",
      tone: "border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]",
    },
    CANCELLED: {
      en: "Cancelled",
      ar: "ملغي",
      tone: "border-[#D91C24]/35 bg-[#D91C24]/10 text-[#FF6B6B]",
    },
  };
  const found = map[s] ?? {
    en: status,
    ar: status,
    tone: "border-white/15 bg-white/5 text-[#FEFEFE]",
  };
  return { label: locale === "ar" ? found.ar : found.en, tone: found.tone };
}

function MerchantPortalContent() {
  const { locale, t } = useLanguage();
  const { session } = useAuth();

  const [orders, setOrders] = useState<MerchantOrderDto[]>([]);
  const [workshopNames, setWorkshopNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ordersData, mechanicsData] = await Promise.all([
        apiClient.get<MerchantOrderDto[]>("/merchant/orders", {
          auth: true,
          forceRefresh: true,
        }),
        apiClient.get<MechanicProfileDto[]>("/mechanics", { auth: false }).catch(() => []),
      ]);

      setOrders(Array.isArray(ordersData) ? ordersData : []);
      if (Array.isArray(mechanicsData)) {
        const lookup: Record<string, string> = {};
        for (const m of mechanicsData) {
          lookup[m.id] = `${m.name} — ${m.address}`;
        }
        setWorkshopNames(lookup);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    } finally {
      setLoading(false);
    }
  }, [t.workshops.apiOfflineSubtitle]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadOrders();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadOrders]);

  async function handleStatusChange(orderId: string, nextStatus: string) {
    const previous = orders;
    setUpdatingId(orderId);
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, fulfillmentStatus: nextStatus } : o))
    );
    try {
      const payload: UpdateFulfillmentStatusDto = { fulfillmentStatus: nextStatus };
      await apiClient.put(
        `/merchant/orders/${encodeURIComponent(orderId)}/fulfillment-status`,
        payload,
        { auth: true }
      );
      showToast(t.portals.merchant.statusUpdatedToast);
    } catch (err) {
      setOrders(previous);
      setError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    } finally {
      setUpdatingId(null);
    }
  }

  const kpis = useMemo(() => {
    const total = orders.length;
    const processing = orders.filter((o) =>
      ["PROCESSING", "DISPATCHED", "AT_WORKSHOP"].includes(o.fulfillmentStatus.toUpperCase())
    ).length;
    const delivered = orders.filter(
      (o) => o.fulfillmentStatus.toUpperCase() === "DELIVERED"
    ).length;
    const netPayout = orders
      .filter((o) => o.fulfillmentStatus.toUpperCase() !== "CANCELLED")
      .reduce((sum, o) => sum + o.merchantPayoutEGP, 0);
    return { total, processing, delivered, netPayout };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "ALL") return orders;
    return orders.filter((o) => o.fulfillmentStatus.toUpperCase() === statusFilter);
  }, [orders, statusFilter]);

  return (
    <div
      className="min-h-[calc(100vh-76px)]"
      style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
    >
      <div className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-[-0.02em] text-[#FEFEFE]">
              {t.portals.merchant.title}
            </h1>
            <p className="text-sm text-[#9E9EA8]">
              {session?.displayName ? `${session.displayName} · ` : ""}
              {t.portals.merchant.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadOrders()}
            disabled={loading}
            className="pressable inline-flex items-center gap-2 self-start rounded-[8px] border border-white/15 px-4 py-2 text-xs font-semibold text-[#FEFEFE] hover:border-white/40 cursor-pointer sm:self-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} strokeWidth={1.75} />
            <span>{t.portals.refreshBtn}</span>
          </button>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {[
            { label: t.portals.merchant.kpiTotal, value: String(kpis.total) },
            { label: t.portals.merchant.kpiProcessing, value: String(kpis.processing) },
            { label: t.portals.merchant.kpiDelivered, value: String(kpis.delivered) },
            {
              label: t.portals.merchant.kpiNetPayout,
              value: `${kpis.netPayout.toLocaleString()} ${t.sections.egp}`,
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-[12px] border border-white/10 p-5 space-y-1.5"
              style={{ backgroundColor: "#141418" }}
            >
              <p className="text-xs text-[#9E9EA8]">{kpi.label}</p>
              <p className="text-xl sm:text-2xl font-black tabular-nums text-[#FEFEFE]">
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        <p className="text-xs text-[#9E9EA8]">{t.portals.merchant.payoutNote}</p>

        {/* Status Filter */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className="pressable shrink-0 rounded-[6px] border px-3 py-1.5 text-xs font-semibold cursor-pointer"
            style={
              statusFilter === "ALL"
                ? { backgroundColor: "#FEFEFE", borderColor: "#FEFEFE", color: "#0B0B0D" }
                : { borderColor: "rgba(255,255,255,0.12)", color: "#9E9EA8" }
            }
          >
            {t.portals.merchant.filterAll} ({orders.length})
          </button>
          {FULFILLMENT_STATUSES.map((st) => {
            const count = orders.filter((o) => o.fulfillmentStatus.toUpperCase() === st).length;
            const meta = getFulfillmentMeta(st, locale);
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className="pressable shrink-0 rounded-[6px] border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={
                  active
                    ? { backgroundColor: "#FEFEFE", borderColor: "#FEFEFE", color: "#0B0B0D" }
                    : { borderColor: "rgba(255,255,255,0.12)", color: "#9E9EA8" }
                }
              >
                {meta.label} ({count})
              </button>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-[10px] border border-[#D91C24]/40 px-4 py-3 text-xs text-[#FEFEFE]"
            style={{ backgroundColor: "rgba(181, 18, 25, 0.14)" }}
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[#FF6B6B]" strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        )}

        {/* Orders List */}
        {loading ? (
          <div className="space-y-3.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 rounded-[12px] border border-white/10 skeleton-shimmer" />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div
            className="rounded-[14px] border border-white/10 px-6 py-12 text-center space-y-2"
            style={{ backgroundColor: "#141418" }}
          >
            <h2 className="text-base font-bold text-[#FEFEFE]">{t.portals.merchant.emptyTitle}</h2>
            <p className="text-sm text-[#9E9EA8]">{t.portals.merchant.emptySubtitle}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const statusMeta = getFulfillmentMeta(order.fulfillmentStatus, locale);
              const isWorkshop = order.deliveryType.toUpperCase() === "WORKSHOP_INSTALLATION";
              const workshopLabel =
                order.partnerWorkshopId && workshopNames[order.partnerWorkshopId]
                  ? workshopNames[order.partnerWorkshopId]
                  : order.partnerWorkshopId ?? "—";

              return (
                <article
                  key={order.orderId}
                  className="rounded-[12px] border border-white/10 p-5 space-y-4"
                  style={{ backgroundColor: "#141418" }}
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-[#FEFEFE]">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`rounded-[6px] border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.tone}`}
                        >
                          {statusMeta.label}
                        </span>
                        <span className="rounded-[6px] border border-white/12 px-2 py-0.5 text-[11px] text-[#9E9EA8]">
                          {isWorkshop
                            ? t.portals.merchant.deliveryWorkshop
                            : t.portals.merchant.deliveryDirect}
                        </span>
                      </div>

                      <p className="text-xs text-[#9E9EA8] tabular-nums">
                        {new Date(order.createdAt).toLocaleString(
                          locale === "ar" ? "ar-EG" : "en-US",
                          { dateStyle: "medium", timeStyle: "short" }
                        )}
                      </p>

                      {isWorkshop ? (
                        <p className="text-xs text-[#9E9EA8]">
                          {t.portals.merchant.installAtLabel}:{" "}
                          <span className="text-[#FEFEFE] font-medium">{workshopLabel}</span>
                          {order.scheduledInstallationTime && (
                            <span className="tabular-nums">
                              {" · "}
                              {new Date(order.scheduledInstallationTime).toLocaleString(
                                locale === "ar" ? "ar-EG" : "en-US",
                                { dateStyle: "medium", timeStyle: "short" }
                              )}
                            </span>
                          )}
                        </p>
                      ) : order.shippingAddress ? (
                        <p className="text-xs text-[#9E9EA8]">
                          {t.portals.merchant.shipToLabel}:{" "}
                          <span className="text-[#FEFEFE]">
                            {[
                              order.shippingAddress.fullName,
                              order.shippingAddress.street,
                              order.shippingAddress.city,
                              order.shippingAddress.phoneNumber,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="text-end">
                        <span className="block text-[11px] text-[#9E9EA8]">
                          {t.portals.merchant.netPayoutLabel}
                        </span>
                        <span className="text-base font-black tabular-nums text-[#22C55E]">
                          {order.merchantPayoutEGP.toLocaleString()} {t.sections.egp}
                        </span>
                      </div>

                      <select
                        aria-label={t.portals.merchant.updateStatusLabel}
                        value={order.fulfillmentStatus.toUpperCase()}
                        disabled={updatingId === order.orderId}
                        onChange={(e) => void handleStatusChange(order.orderId, e.target.value)}
                        className="rounded-[8px] border border-white/15 px-3 py-2 text-xs font-semibold text-[#FEFEFE] focus:border-white/50 focus:outline-none cursor-pointer"
                        style={{ backgroundColor: "#0B0B0D" }}
                      >
                        {FULFILLMENT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {getFulfillmentMeta(st, locale).label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Line Items */}
                  <div
                    className="divide-y divide-white/8 rounded-[8px] border border-white/8 px-4 py-1 text-xs"
                    style={{ backgroundColor: "#0B0B0D" }}
                  >
                    {order.items.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <span dir="auto" className="font-semibold text-[#FEFEFE]">
                            {item.productName}
                          </span>
                          <span className="ms-2 text-[#9E9EA8] tabular-nums">× {item.quantity}</span>
                        </div>
                        <span className="shrink-0 font-bold tabular-nums text-[#FEFEFE]">
                          {item.totalPriceEGP.toLocaleString()} {t.sections.egp}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className="animate-toast-in fixed bottom-6 end-6 z-50 flex items-center gap-2 rounded-[10px] border border-white/15 px-4 py-3 text-xs font-semibold text-[#FEFEFE] shadow-2xl"
          style={{ backgroundColor: "#141418" }}
        >
          <CheckCircle2 className="h-4 w-4 text-[#22C55E]" strokeWidth={2} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default function MerchantPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-76px)]" style={{ backgroundColor: "#0B0B0D" }} />
      }
    >
      <RoleGuard allowedRoles={["Merchant"]}>
        <MerchantPortalContent />
      </RoleGuard>
    </Suspense>
  );
}

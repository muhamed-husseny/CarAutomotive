"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type {
  CreateInvoiceDto,
  InvoicePartDto,
  MechanicBookingDto,
  UpdateBookingStatusDto,
} from "@/types/api";

const BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "WAITING_FOR_REPAIR",
  "UNDER_REPAIR",
  "READY_FOR_PICKUP",
  "COMPLETED",
  "CANCELLED",
] as const;

interface InvoiceDraftPart {
  name: string;
  price: string;
}

function getStatusMeta(status: string, locale: "en" | "ar") {
  const s = status.toUpperCase();
  const labels: Record<string, { en: string; ar: string; tone: string }> = {
    PENDING: {
      en: "Pending",
      ar: "قيد التأكيد",
      tone: "border-[#F5B82E]/35 bg-[#F5B82E]/10 text-[#F5B82E]",
    },
    CONFIRMED: {
      en: "Confirmed",
      ar: "مؤكد",
      tone: "border-white/25 bg-white/10 text-[#FEFEFE]",
    },
    WAITING_FOR_REPAIR: {
      en: "Waiting for repair",
      ar: "بانتظار الدخول",
      tone: "border-white/20 bg-white/8 text-[#FEFEFE]",
    },
    UNDER_REPAIR: {
      en: "Under repair",
      ar: "قيد الإصلاح",
      tone: "border-[#F5B82E]/40 bg-[#F5B82E]/15 text-[#F5B82E]",
    },
    READY_FOR_PICKUP: {
      en: "Ready for pickup",
      ar: "جاهز للاستلام",
      tone: "border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]",
    },
    COMPLETED: {
      en: "Completed",
      ar: "مكتمل",
      tone: "border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]",
    },
    CANCELLED: {
      en: "Cancelled",
      ar: "ملغي",
      tone: "border-[#D91C24]/35 bg-[#D91C24]/10 text-[#FF6B6B]",
    },
  };
  const found = labels[s] ?? {
    en: status,
    ar: status,
    tone: "border-white/15 bg-white/5 text-[#FEFEFE]",
  };
  return { label: locale === "ar" ? found.ar : found.en, tone: found.tone };
}

function MechanicPortalContent() {
  const { locale, t } = useLanguage();
  const { session } = useAuth();

  const [bookings, setBookings] = useState<MechanicBookingDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Digital Invoice Modal State
  const [invoiceBooking, setInvoiceBooking] = useState<MechanicBookingDto | null>(null);
  const [laborInput, setLaborInput] = useState<string>("350");
  const [partsDraft, setPartsDraft] = useState<InvoiceDraftPart[]>([]);
  const [isPaidDraft, setIsPaidDraft] = useState<boolean>(false);
  const [savingInvoice, setSavingInvoice] = useState<boolean>(false);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);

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

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.get<MechanicBookingDto[]>("/mechanic/bookings", {
        auth: true,
        forceRefresh: true,
      });
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    } finally {
      setLoading(false);
    }
  }, [t.workshops.apiOfflineSubtitle]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadBookings();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadBookings]);

  async function handleStatusChange(bookingId: string, nextStatus: string) {
    const previous = bookings;
    setUpdatingId(bookingId);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: nextStatus } : b))
    );
    try {
      const payload: UpdateBookingStatusDto = { status: nextStatus };
      await apiClient.put(`/mechanic/bookings/${encodeURIComponent(bookingId)}/status`, payload, {
        auth: true,
      });
      showToast(t.portals.mechanic.updateStatusToast);
    } catch (err) {
      setBookings(previous);
      setError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    } finally {
      setUpdatingId(null);
    }
  }

  function openInvoiceEditor(booking: MechanicBookingDto) {
    setInvoiceBooking(booking);
    setInvoiceError(null);
    if (booking.invoice) {
      setLaborInput(String(booking.invoice.laborTotalEgp));
      setPartsDraft(
        booking.invoice.parts.map((p) => ({ name: p.name, price: String(p.price) }))
      );
      setIsPaidDraft(booking.invoice.isPaid);
    } else {
      setLaborInput("350");
      setPartsDraft([]);
      setIsPaidDraft(false);
    }
  }

  async function handleSaveInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!invoiceBooking || savingInvoice) return;

    const labor = Number(laborInput);
    if (!Number.isFinite(labor) || labor < 0) {
      setInvoiceError(
        locale === "ar" ? "أدخل قيمة صحيحة للمصنعية." : "Enter a valid labor amount."
      );
      return;
    }

    const cleanedParts: InvoicePartDto[] = partsDraft
      .map((p) => ({ name: p.name.trim(), price: Number(p.price) }))
      .filter((p) => p.name.length > 0 && Number.isFinite(p.price) && p.price >= 0);

    setSavingInvoice(true);
    setInvoiceError(null);
    try {
      const payload: CreateInvoiceDto = {
        laborTotal: labor,
        parts: cleanedParts,
        isPaid: isPaidDraft,
      };
      await apiClient.post(
        `/mechanic/bookings/${encodeURIComponent(invoiceBooking.id)}/invoice`,
        payload,
        { auth: true }
      );
      setInvoiceBooking(null);
      showToast(t.portals.mechanic.invoiceSavedToast);
      await loadBookings();
    } catch (err) {
      setInvoiceError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
    } finally {
      setSavingInvoice(false);
    }
  }

  const kpis = useMemo(() => {
    const total = bookings.length;
    const pending = bookings.filter((b) => b.status.toUpperCase() === "PENDING").length;
    const inProgress = bookings.filter((b) =>
      ["CONFIRMED", "WAITING_FOR_REPAIR", "UNDER_REPAIR", "READY_FOR_PICKUP"].includes(
        b.status.toUpperCase()
      )
    ).length;
    const invoicedEgp = bookings.reduce((sum, b) => sum + (b.invoice?.totalAmountEgp ?? 0), 0);
    return { total, pending, inProgress, invoicedEgp };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === "ALL") return bookings;
    return bookings.filter((b) => b.status.toUpperCase() === statusFilter);
  }, [bookings, statusFilter]);

  const draftPartsTotal = partsDraft.reduce((sum, p) => {
    const n = Number(p.price);
    return sum + (Number.isFinite(n) && n > 0 ? n : 0);
  }, 0);
  const draftLabor = Number(laborInput);
  const draftTotal = (Number.isFinite(draftLabor) && draftLabor > 0 ? draftLabor : 0) + draftPartsTotal;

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
              {t.portals.mechanic.title}
            </h1>
            <p className="text-sm text-[#9E9EA8]">
              {session?.displayName ? `${session.displayName} · ` : ""}
              {t.portals.mechanic.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadBookings()}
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
            { label: t.portals.mechanic.kpiTotal, value: String(kpis.total) },
            { label: t.portals.mechanic.kpiPending, value: String(kpis.pending) },
            { label: t.portals.mechanic.kpiInProgress, value: String(kpis.inProgress) },
            {
              label: t.portals.mechanic.kpiInvoiced,
              value: `${kpis.invoicedEgp.toLocaleString()} ${t.sections.egp}`,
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

        {/* Filter Pills */}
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
            {t.portals.mechanic.filterAll} ({bookings.length})
          </button>
          {BOOKING_STATUSES.map((st) => {
            const count = bookings.filter((b) => b.status.toUpperCase() === st).length;
            const meta = getStatusMeta(st, locale);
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

        {/* Bookings List */}
        {loading ? (
          <div className="space-y-3.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 rounded-[12px] border border-white/10 skeleton-shimmer" />
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div
            className="rounded-[14px] border border-white/10 px-6 py-12 text-center space-y-2"
            style={{ backgroundColor: "#141418" }}
          >
            <h2 className="text-base font-bold text-[#FEFEFE]">{t.portals.mechanic.emptyTitle}</h2>
            <p className="text-sm text-[#9E9EA8]">{t.portals.mechanic.emptySubtitle}</p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredBookings.map((booking) => {
              const statusMeta = getStatusMeta(booking.status, locale);
              return (
                <article
                  key={booking.id}
                  className="rounded-[12px] border border-white/10 p-5 space-y-4"
                  style={{ backgroundColor: "#141418" }}
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-base font-bold text-[#FEFEFE]">
                          {booking.clientName}
                        </h2>
                        <span
                          className={`rounded-[6px] border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.tone}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="text-xs text-[#9E9EA8]">
                        <span className="text-[#FEFEFE] font-medium">{booking.vehicle}</span>
                        {" · "}
                        {booking.serviceType}
                      </p>
                      <p className="text-xs text-[#9E9EA8] tabular-nums">
                        {new Date(booking.scheduledAt).toLocaleString(
                          locale === "ar" ? "ar-EG" : "en-US",
                          { dateStyle: "medium", timeStyle: "short" }
                        )}
                      </p>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        aria-label={t.portals.mechanic.statusLabel}
                        value={booking.status.toUpperCase()}
                        disabled={updatingId === booking.id}
                        onChange={(e) => void handleStatusChange(booking.id, e.target.value)}
                        className="rounded-[8px] border border-white/15 px-3 py-2 text-xs font-semibold text-[#FEFEFE] focus:border-white/50 focus:outline-none cursor-pointer"
                        style={{ backgroundColor: "#0B0B0D" }}
                      >
                        {BOOKING_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {getStatusMeta(st, locale).label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => openInvoiceEditor(booking)}
                        className="pressable rounded-[8px] px-4 py-2 text-xs font-bold text-[#FEFEFE] hover:brightness-110 cursor-pointer"
                        style={{
                          backgroundColor: booking.invoice ? "#1E1E26" : "#B51219",
                          border: booking.invoice ? "1px solid rgba(255,255,255,0.16)" : "none",
                        }}
                      >
                        {booking.invoice
                          ? t.portals.mechanic.editInvoiceBtn
                          : t.portals.mechanic.invoiceBtn}
                      </button>
                    </div>
                  </div>

                  {/* Invoice Summary Strip */}
                  {booking.invoice && (
                    <div
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-white/8 px-4 py-3 text-xs"
                      style={{ backgroundColor: "#0B0B0D" }}
                    >
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#9E9EA8] tabular-nums">
                        <span>
                          {t.portals.mechanic.laborLabel}:{" "}
                          <strong className="text-[#FEFEFE]">
                            {booking.invoice.laborTotalEgp.toLocaleString()} {t.sections.egp}
                          </strong>
                        </span>
                        <span>
                          {t.portals.mechanic.partsSectionLabel}:{" "}
                          <strong className="text-[#FEFEFE]">
                            {booking.invoice.partsTotalEgp.toLocaleString()} {t.sections.egp}
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="font-bold text-[#FEFEFE]">
                          {booking.invoice.totalAmountEgp.toLocaleString()} {t.sections.egp}
                        </span>
                        <span
                          className={`rounded-[5px] border px-2 py-0.5 text-[11px] font-semibold ${
                            booking.invoice.isPaid
                              ? "border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]"
                              : "border-white/15 text-[#9E9EA8]"
                          }`}
                        >
                          {booking.invoice.isPaid
                            ? t.portals.mechanic.paidBadge
                            : t.portals.mechanic.unpaidBadge}
                        </span>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Digital Repair Invoice Modal */}
      {invoiceBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={t.portals.mechanic.invoiceModalTitle}
        >
          <form
            onSubmit={handleSaveInvoice}
            className="w-full max-w-lg rounded-[14px] border border-white/15 p-6 space-y-5 shadow-2xl"
            style={{ backgroundColor: "#141418" }}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-base font-bold text-[#FEFEFE]">
                  {t.portals.mechanic.invoiceModalTitle}
                </h2>
                <p className="mt-0.5 text-xs text-[#9E9EA8]">
                  {invoiceBooking.clientName} · {invoiceBooking.vehicle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceBooking(null)}
                aria-label="Close"
                className="rounded p-1 text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            {invoiceError && (
              <p className="rounded-[8px] border border-[#D91C24]/40 bg-[#B51219]/15 px-3 py-2 text-xs text-[#FF6B6B]">
                {invoiceError}
              </p>
            )}

            <div className="space-y-1.5">
              <label htmlFor="inv-labor" className="block text-xs font-medium text-[#9E9EA8]">
                {t.portals.mechanic.laborLabel}
              </label>
              <input
                id="inv-labor"
                type="number"
                min={0}
                step="10"
                required
                value={laborInput}
                onChange={(e) => setLaborInput(e.target.value)}
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] tabular-nums focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#0B0B0D" }}
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#9E9EA8]">
                  {t.portals.mechanic.partsSectionLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setPartsDraft((prev) => [...prev, { name: "", price: "" }])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#FEFEFE] hover:text-[#F5B82E] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{t.portals.mechanic.addPartRowBtn}</span>
                </button>
              </div>

              {partsDraft.length > 0 && (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {partsDraft.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) =>
                          setPartsDraft((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                          )
                        }
                        placeholder={t.portals.mechanic.partNamePlaceholder}
                        className="flex-1 rounded-[8px] border border-white/12 px-3 py-2 text-xs text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                        style={{ backgroundColor: "#0B0B0D" }}
                      />
                      <input
                        type="number"
                        min={0}
                        value={row.price}
                        onChange={(e) =>
                          setPartsDraft((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, price: e.target.value } : item))
                          )
                        }
                        placeholder={t.portals.mechanic.partPricePlaceholder}
                        className="w-28 rounded-[8px] border border-white/12 px-3 py-2 text-xs text-[#FEFEFE] tabular-nums placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                        style={{ backgroundColor: "#0B0B0D" }}
                      />
                      <button
                        type="button"
                        onClick={() => setPartsDraft((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove part"
                        className="p-1.5 text-[#9E9EA8] hover:text-[#FF6B6B] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#FEFEFE] cursor-pointer">
              <input
                type="checkbox"
                checked={isPaidDraft}
                onChange={(e) => setIsPaidDraft(e.target.checked)}
                className="h-4 w-4 accent-[#B51219]"
              />
              <span>{t.portals.mechanic.markPaidLabel}</span>
            </label>

            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <div>
                <span className="text-xs text-[#9E9EA8]">{t.portals.mechanic.invoiceTotalLabel}</span>
                <p className="text-lg font-black tabular-nums text-[#FEFEFE]">
                  {draftTotal.toLocaleString()} {t.sections.egp}
                </p>
              </div>
              <button
                type="submit"
                disabled={savingInvoice}
                className="pressable inline-flex items-center gap-2 rounded-[8px] px-5 py-2.5 text-sm font-bold text-[#FEFEFE] hover:brightness-110 disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: "#B51219" }}
              >
                {savingInvoice && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />}
                <span>
                  {savingInvoice ? t.portals.mechanic.savingInvoice : t.portals.mechanic.saveInvoiceBtn}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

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

export default function MechanicPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100vh-76px)]" style={{ backgroundColor: "#0B0B0D" }} />
      }
    >
      <RoleGuard allowedRoles={["Mechanic"]}>
        <MechanicPortalContent />
      </RoleGuard>
    </Suspense>
  );
}

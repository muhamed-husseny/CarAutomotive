"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  ShoppingBag,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type {
  ConfirmTestPaymentResponse,
  CreateOrderDto,
  MechanicProfileDto,
  OrderDeliveryType,
  OrderResponseDto,
  PaymentIntentResponseDto,
} from "@/types/api";
import { isInsideServiceZone } from "@/data/workshops";
import { resolveProductImageByName } from "@/data/parts";

const INSTALL_SLOTS = ["10:00", "12:00", "14:00", "16:00", "18:00"] as const;

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export default function CheckoutPage() {
  const { locale, t } = useLanguage();
  const { isAuthenticated, session } = useAuth();
  const { items, totalPrice, clearCart } = useCart();

  const [deliveryType, setDeliveryType] = useState<OrderDeliveryType>("DIRECT_DELIVERY");

  // Direct delivery address (strictly 6th of October / Sheikh Zayed)
  const [fullName, setFullName] = useState<string>(session?.displayName ?? "");
  const [phoneNumber, setPhoneNumber] = useState<string>("01012345678");
  const [street, setStreet] = useState<string>("");
  const [cityArea, setCityArea] = useState<string>("Sheikh Zayed");

  // Partner workshop installation
  const [workshops, setWorkshops] = useState<MechanicProfileDto[]>([]);
  const [selectedWorkshopId, setSelectedWorkshopId] = useState<string>("");
  const [installDate, setInstallDate] = useState<string>("");
  const [installTime, setInstallTime] = useState<string>("14:00");
  const [minDate, setMinDate] = useState<string>("");

  // Card payment state
  const [cardHolder, setCardHolder] = useState<string>(session?.displayName ?? "");
  const [cardNumber, setCardNumber] = useState<string>("");
  const [cardExpiry, setCardExpiry] = useState<string>("");
  const [cardCvc, setCardCvc] = useState<string>("");

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderResponseDto | null>(null);
  const [paymentReceiptId, setPaymentReceiptId] = useState<string | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = getTomorrowIsoDate();
    Promise.resolve().then(() => {
      setMinDate(today);
      setInstallDate((prev) => prev || tomorrow);
    });
  }, []);

  // Load live certified workshops for WORKSHOP_INSTALLATION mode
  useEffect(() => {
    let cancelled = false;
    apiClient
      .get<MechanicProfileDto[]>("/mechanics", { auth: false })
      .then((list) => {
        if (cancelled) return;
        const zoneList = (Array.isArray(list) ? list : []).filter((m) =>
          isInsideServiceZone(m.latitude, m.longitude)
        );
        setWorkshops(zoneList);
        if (zoneList.length > 0) {
          setSelectedWorkshopId((prev) => prev || zoneList[0].id);
        }
      })
      .catch(() => {
        if (!cancelled) setWorkshops([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const estimatedDeliveryFee = deliveryType === "DIRECT_DELIVERY" ? 60 : 0;
  const estimatedTotal = totalPrice + estimatedDeliveryFee;

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    setError(null);

    const rawCardDigits = cardNumber.replace(/\D/g, "");
    if (rawCardDigits.length < 16) {
      setError(
        locale === "ar"
          ? "أدخل رقم كارت صحيح مكون من 16 رقمًا."
          : "Please enter a valid 16-digit card number."
      );
      return;
    }

    if (cardCvc.replace(/\D/g, "").length < 3) {
      setError(
        locale === "ar" ? "أدخل رمز الأمان CVC (3 أرقام)." : "Please enter a valid 3-digit CVC."
      );
      return;
    }

    if (deliveryType === "WORKSHOP_INSTALLATION" && !selectedWorkshopId) {
      setError(
        locale === "ar"
          ? "اختر الورشة المعتمدة للتركيب أولاً."
          : "Please select a certified partner workshop."
      );
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload: CreateOrderDto = {
        deliveryType,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        ...(deliveryType === "DIRECT_DELIVERY"
          ? {
              shippingAddress: {
                street: street.trim(),
                city: cityArea,
                governorate: "Giza",
                fullName: (fullName || session?.displayName || "").trim() || undefined,
                phoneNumber: phoneNumber.trim() || undefined,
              },
            }
          : {
              partnerWorkshopId: selectedWorkshopId,
              scheduledInstallationTime: new Date(
                `${installDate}T${installTime}:00`
              ).toISOString(),
            }),
      };

      // 1. Create real Order in PostgreSQL
      const createdOrder = await apiClient.post<OrderResponseDto>("/orders", orderPayload);

      // 2. Create real PaymentIntent record for the Order
      const intent = await apiClient.post<PaymentIntentResponseDto>(
        `/payments/${encodeURIComponent(createdOrder.orderId)}`
      );

      // 3. Confirm Test Visa Payment -> updates Order to PROCESSING & writes WalletLedger splits
      const confirmed = await apiClient.post<ConfirmTestPaymentResponse>(
        `/payments/${encodeURIComponent(createdOrder.orderId)}/confirm-test`
      );

      // 4. Clear live Cart
      await clearCart();

      setPaymentReceiptId(confirmed.paymentIntentId || intent.paymentIntentId);
      setCompletedOrder({
        ...createdOrder,
        fulfillmentStatus: confirmed.fulfillmentStatus || "PROCESSING",
      });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : locale === "ar"
            ? "تعذّر إتمام الطلب والدفع. راجع البيانات وحاول مرة أخرى."
            : "Could not complete checkout. Please review your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="min-h-[calc(100vh-76px)]"
      style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
    >
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-10 space-y-8">
        <div className="space-y-1.5 border-b border-white/10 pb-6">
          <h1 className="text-2xl sm:text-3xl font-black tracking-[-0.02em] text-[#FEFEFE]">
            {t.checkout.pageTitle}
          </h1>
          <p className="text-sm text-[#9E9EA8]">{t.checkout.pageSubtitle}</p>
        </div>

        {/* Paid Order Confirmation Receipt */}
        {completedOrder ? (
          <div
            className="animate-glide-in mx-auto max-w-2xl rounded-[14px] border border-white/12 p-7 sm:p-9 space-y-6"
            style={{ backgroundColor: "#141418" }}
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]">
                <CheckCircle2 className="h-6 w-6" strokeWidth={2} />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-black text-[#FEFEFE]">
                  {t.checkout.successTitle}
                </h2>
                <p className="text-sm text-[#9E9EA8]">{t.checkout.successSubtitle}</p>
              </div>
            </div>

            <div
              className="grid grid-cols-1 gap-3 rounded-[10px] border border-white/10 p-4 sm:grid-cols-3 text-xs"
              style={{ backgroundColor: "#0B0B0D" }}
            >
              <div>
                <span className="text-[#9E9EA8]">{t.checkout.orderNumberLabel}</span>
                <p className="mt-1 font-mono font-bold text-[#FEFEFE]">
                  {completedOrder.orderNumber}
                </p>
              </div>
              <div>
                <span className="text-[#9E9EA8]">{locale === "ar" ? "الحالة" : "Status"}</span>
                <p className="mt-1 font-bold text-[#22C55E]">
                  {t.checkout.paymentStatusPaid}
                </p>
              </div>
              <div>
                <span className="text-[#9E9EA8]">{t.checkout.totalLabel}</span>
                <p className="mt-1 font-bold tabular-nums text-[#FEFEFE]">
                  {completedOrder.totalAmountEGP.toLocaleString()} {t.sections.egp}
                </p>
              </div>
            </div>

            {paymentReceiptId && (
              <p className="font-mono text-[11px] text-[#9E9EA8]">
                PaymentIntent: {paymentReceiptId}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/garage?tab=orders"
                className="pressable inline-flex items-center justify-center rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110"
                style={{ backgroundColor: "#B51219" }}
              >
                {t.checkout.viewMyOrdersBtn}
              </Link>
              <Link
                href="/parts"
                className="pressable inline-flex items-center justify-center rounded-[8px] border border-white/15 px-5 py-3 text-sm font-semibold text-[#FEFEFE] hover:border-white/40"
              >
                {t.checkout.continueShoppingBtn}
              </Link>
            </div>
          </div>
        ) : !isAuthenticated ? (
          <div
            className="mx-auto max-w-md rounded-[14px] border border-white/10 px-7 py-9 text-center space-y-4"
            style={{ backgroundColor: "#141418" }}
          >
            <h2 className="text-lg font-bold text-[#FEFEFE]">{t.checkout.guestTitle}</h2>
            <p className="text-sm text-[#9E9EA8]">{t.checkout.guestSubtitle}</p>
            <Link
              href="/login?next=/checkout"
              className="pressable inline-flex items-center justify-center rounded-[8px] px-6 py-2.5 text-sm font-bold text-[#FEFEFE] hover:brightness-110"
              style={{ backgroundColor: "#B51219" }}
            >
              {t.checkout.guestLoginCta}
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div
            className="mx-auto max-w-lg rounded-[14px] border border-white/10 p-8 text-center space-y-4"
            style={{ backgroundColor: "#141418" }}
          >
            <ShoppingBag className="mx-auto h-7 w-7 text-[#9E9EA8]" strokeWidth={1.75} />
            <h2 className="text-xl font-bold text-[#FEFEFE]">
              {t.checkout.emptyCartTitle}
            </h2>
            <Link
              href="/parts"
              className="pressable inline-flex items-center justify-center rounded-[8px] px-6 py-3 text-sm font-bold text-[#FEFEFE]"
              style={{ backgroundColor: "#B51219" }}
            >
              {t.checkout.emptyCartCta}
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleCheckoutSubmit}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            {/* Left Checkout Steps */}
            <div className="lg:col-span-7 space-y-6">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[8px] border border-[#D91C24]/45 px-4 py-3 text-xs font-medium text-[#FEFEFE]"
                  style={{ backgroundColor: "rgba(181, 18, 25, 0.16)" }}
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]"
                    strokeWidth={1.75}
                  />
                  <span>{error}</span>
                </div>
              )}

              {/* Step 1: Delivery Type (DIRECT_DELIVERY vs WORKSHOP_INSTALLATION) */}
              <section
                className="rounded-[12px] border border-white/10 p-6 space-y-5"
                style={{ backgroundColor: "#141418" }}
              >
                <h2 className="text-base font-bold text-[#FEFEFE]">
                  {t.checkout.deliveryMethodTitle}
                </h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryType("DIRECT_DELIVERY")}
                    className="pressable rounded-[10px] border p-4 text-start cursor-pointer"
                    style={
                      deliveryType === "DIRECT_DELIVERY"
                        ? {
                            backgroundColor: "#0B0B0D",
                            borderColor: "#FEFEFE",
                          }
                        : {
                            backgroundColor: "#0B0B0D",
                            borderColor: "rgba(255,255,255,0.1)",
                          }
                    }
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#FEFEFE]">
                        {t.checkout.directDeliveryTitle}
                      </p>
                      <p className="text-[11px] leading-relaxed text-[#9E9EA8]">
                        {t.checkout.directDeliveryDesc}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryType("WORKSHOP_INSTALLATION")}
                    className="pressable rounded-[10px] border p-4 text-start cursor-pointer"
                    style={
                      deliveryType === "WORKSHOP_INSTALLATION"
                        ? {
                            backgroundColor: "#0B0B0D",
                            borderColor: "#FEFEFE",
                          }
                        : {
                            backgroundColor: "#0B0B0D",
                            borderColor: "rgba(255,255,255,0.1)",
                          }
                    }
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#FEFEFE]">
                        {t.checkout.workshopInstallTitle}
                      </p>
                      <p className="text-[11px] leading-relaxed text-[#9E9EA8]">
                        {t.checkout.workshopInstallDesc}
                      </p>
                    </div>
                  </button>
                </div>

                {deliveryType === "DIRECT_DELIVERY" ? (
                  <div className="space-y-4 pt-2">
                    <h3 className="text-xs font-semibold text-[#9E9EA8]">
                      {t.checkout.shippingAddressTitle}
                    </h3>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="chk-name"
                          className="block text-xs font-medium text-[#9E9EA8]"
                        >
                          {t.checkout.fullNameLabel}
                        </label>
                        <input
                          id="chk-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                          style={{ backgroundColor: "#0B0B0D" }}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="chk-phone"
                          className="block text-xs font-medium text-[#9E9EA8]"
                        >
                          {t.checkout.phoneLabel}
                        </label>
                        <input
                          id="chk-phone"
                          type="tel"
                          dir="ltr"
                          required
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-left text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none tabular-nums"
                          style={{ backgroundColor: "#0B0B0D" }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                      <div className="space-y-1.5 sm:col-span-2">
                        <label
                          htmlFor="chk-street"
                          className="block text-xs font-medium text-[#9E9EA8]"
                        >
                          {t.checkout.streetLabel}
                        </label>
                        <input
                          id="chk-street"
                          type="text"
                          required
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          placeholder={
                            locale === "ar"
                              ? "الحي السابع، عمارة 14، شقة 6"
                              : "District 7, Building 14, Apt 6"
                          }
                          className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                          style={{ backgroundColor: "#0B0B0D" }}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="chk-area"
                          className="block text-xs font-medium text-[#9E9EA8]"
                        >
                          {t.checkout.areaLabel}
                        </label>
                        <select
                          id="chk-area"
                          value={cityArea}
                          onChange={(e) => setCityArea(e.target.value)}
                          className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                          style={{ backgroundColor: "#0B0B0D" }}
                        >
                          <option value="Sheikh Zayed">
                            {locale === "ar" ? "الشيخ زايد" : "Sheikh Zayed"}
                          </option>
                          <option value="6th of October">
                            {locale === "ar" ? "مدينة 6 أكتوبر" : "6th of October"}
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="chk-workshop"
                        className="block text-xs font-medium text-[#9E9EA8]"
                      >
                        {t.checkout.workshopSelectLabel}
                      </label>
                      <select
                        id="chk-workshop"
                        required
                        value={selectedWorkshopId}
                        onChange={(e) => setSelectedWorkshopId(e.target.value)}
                        className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                        style={{ backgroundColor: "#0B0B0D" }}
                      >
                        {workshops.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.name} — {w.address}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="chk-date"
                          className="block text-xs font-medium text-[#9E9EA8]"
                        >
                          {t.checkout.installDateLabel}
                        </label>
                        <input
                          id="chk-date"
                          type="date"
                          required
                          min={minDate}
                          value={installDate}
                          onChange={(e) => setInstallDate(e.target.value)}
                          className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none tabular-nums"
                          style={{ backgroundColor: "#0B0B0D" }}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="chk-time"
                          className="block text-xs font-medium text-[#9E9EA8]"
                        >
                          {t.checkout.installTimeLabel}
                        </label>
                        <select
                          id="chk-time"
                          value={installTime}
                          onChange={(e) => setInstallTime(e.target.value)}
                          className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none tabular-nums"
                          style={{ backgroundColor: "#0B0B0D" }}
                        >
                          {INSTALL_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* Step 2: Card Payment */}
              <section
                className="rounded-[12px] border border-white/10 p-6 space-y-5"
                style={{ backgroundColor: "#141418" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#FEFEFE]">
                    {t.checkout.paymentTitle}
                  </h2>
                  <span className="text-xs font-black italic tracking-tight text-[#FEFEFE]/80">
                    VISA
                  </span>
                </div>

                {/* Live Sleek Dark Visa Preview */}
                <div
                  className="rounded-[12px] border border-white/15 p-5 space-y-5"
                  style={{
                    background:
                      "linear-gradient(135deg, #1A1A22 0%, #101015 60%, #24070A 100%)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-[#9E9EA8]">
                      KARKIT PAY
                    </span>
                    <span className="text-lg font-black italic tracking-tight text-[#FEFEFE]">
                      VISA
                    </span>
                  </div>
                  <p
                    dir="ltr"
                    className="font-mono text-lg sm:text-xl tracking-[0.14em] text-[#FEFEFE]"
                  >
                    {cardNumber || "•••• •••• •••• ••••"}
                  </p>
                  <div className="flex items-center justify-between text-xs text-[#9E9EA8]">
                    <span className="truncate uppercase">
                      {cardHolder || session?.displayName || "CARDHOLDER"}
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums text-[#FEFEFE]">
                      {cardExpiry || "MM/YY"}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#9E9EA8]">{t.checkout.testCardNotice}</p>

                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="card-holder"
                      className="block text-xs font-medium text-[#9E9EA8]"
                    >
                      {t.checkout.cardHolderLabel}
                    </label>
                    <input
                      id="card-holder"
                      type="text"
                      required
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Youssef Hassan"
                      className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                      style={{ backgroundColor: "#0B0B0D" }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="card-number"
                      className="block text-xs font-medium text-[#9E9EA8]"
                    >
                      {t.checkout.cardNumberLabel}
                    </label>
                    <input
                      id="card-number"
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4242 4242 4242 4242"
                      className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 font-mono text-left text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                      style={{ backgroundColor: "#0B0B0D" }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="card-expiry"
                        className="block text-xs font-medium text-[#9E9EA8]"
                      >
                        {t.checkout.expiryLabel}
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        dir="ltr"
                        inputMode="numeric"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        placeholder="12/28"
                        className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 font-mono text-left text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                        style={{ backgroundColor: "#0B0B0D" }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="card-cvc"
                        className="block text-xs font-medium text-[#9E9EA8]"
                      >
                        {t.checkout.cvcLabel}
                      </label>
                      <input
                        id="card-cvc"
                        type="text"
                        dir="ltr"
                        inputMode="numeric"
                        required
                        maxLength={4}
                        value={cardCvc}
                        onChange={(e) =>
                          setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))
                        }
                        placeholder="424"
                        className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 font-mono text-left text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                        style={{ backgroundColor: "#0B0B0D" }}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Right Sticky Order Summary */}
            <aside className="lg:col-span-5">
              <div
                className="sticky top-[92px] rounded-[12px] border border-white/12 p-6 space-y-5"
                style={{ backgroundColor: "#141418" }}
              >
                <h2 className="text-base font-bold text-[#FEFEFE]">
                  {t.checkout.orderSummaryTitle}
                </h2>

                <div className="space-y-3 max-h-72 overflow-y-auto pe-1">
                  {items.map((item) => {
                    const img =
                      item.imageUrl ||
                      resolveProductImageByName(item.productName, item.categoryName);
                    return (
                      <div key={item.productId} className="flex items-center gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[8px] border border-white/10">
                          <Image
                            src={img}
                            alt={item.productName}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p dir="auto" className="truncate text-xs font-bold text-[#FEFEFE]">
                            {item.productName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#9E9EA8] tabular-nums">
                            {item.quantity} × {item.price.toLocaleString()} {t.sections.egp}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-bold tabular-nums text-[#FEFEFE]">
                          {(item.price * item.quantity).toLocaleString()} {t.sections.egp}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2 border-t border-white/10 pt-4 text-xs">
                  <div className="flex justify-between text-[#9E9EA8]">
                    <span>{t.checkout.subtotalLabel}</span>
                    <span className="tabular-nums text-[#FEFEFE]">
                      {totalPrice.toLocaleString()} {t.sections.egp}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#9E9EA8]">
                    <span>{t.checkout.deliveryFeeLabel}</span>
                    <span className="tabular-nums text-[#FEFEFE]">
                      {estimatedDeliveryFee === 0
                        ? locale === "ar"
                          ? "مجاني"
                          : "Free"
                        : `${estimatedDeliveryFee} ${t.sections.egp}`}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-3 text-base font-black text-[#FEFEFE]">
                    <span>{t.checkout.totalLabel}</span>
                    <span className="tabular-nums">
                      {estimatedTotal.toLocaleString()} {t.sections.egp}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="pressable inline-flex w-full items-center justify-center gap-2 rounded-[8px] px-5 py-3.5 text-sm font-bold text-[#FEFEFE] hover:brightness-110 disabled:opacity-60 cursor-pointer"
                  style={{ backgroundColor: "#B51219" }}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                      <span>{t.checkout.processingPayment}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" strokeWidth={1.75} />
                      <span>{t.checkout.payNowBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

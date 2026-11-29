"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Star,
  Wrench,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useGarage } from "@/context/GarageContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type {
  AppointmentDto,
  CreateAppointmentDto,
  CreateReviewDto,
  MechanicProfileDto,
  ReviewDto,
} from "@/types/api";
import {
  isValidGuid,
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

const TIME_SLOTS = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30", "19:00"] as const;

function getDefaultBookingDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
}

function WorkshopDetailContent() {
  const params = useParams<{ id: string }>();
  const workshopId = decodeURIComponent(params.id ?? "");

  const { locale, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { activeVehicle } = useGarage();

  const cachedWorkshop = (() => {
    const direct = apiClient.peekCache<MechanicProfileDto>(`/mechanics/${workshopId}`, false);
    if (direct) return mapApiMechanicToViewModel(direct, 0);
    const list = apiClient.peekCache<MechanicProfileDto[]>("/mechanics", false);
    if (Array.isArray(list)) {
      const idx = list.findIndex((m) => m.id === workshopId);
      if (idx >= 0) return mapApiMechanicToViewModel(list[idx], idx);
    }
    return null;
  })();

  const [workshop, setWorkshop] = useState<WorkshopViewModel | null>(() => cachedWorkshop);
  const [reviews, setReviews] = useState<ReviewDto[]>(() => {
    const cached = apiClient.peekCache<ReviewDto[]>(`/reviews/mechanic/${workshopId}`, false);
    return Array.isArray(cached) ? cached : [];
  });
  const [loading, setLoading] = useState(() => !cachedWorkshop);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Booking form state
  const [bookingDate, setBookingDate] = useState<string>(getDefaultBookingDate);
  const [bookingTime, setBookingTime] = useState<string>("14:30");
  const [selectedService, setSelectedService] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] = useState<AppointmentDto | null>(null);

  // Review form state
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewToast, setReviewToast] = useState<string | null>(null);

  const minDate = useMemo(() => new Date().toISOString().split("T")[0], []);

  useEffect(() => {
    let cancelled = false;

    if (!isValidGuid(workshopId)) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setWorkshop(null);
          setLoadError(null);
          setLoading(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    Promise.all([
      apiClient.get<MechanicProfileDto>(`/mechanics/${workshopId}`, { auth: false }),
      apiClient
        .get<ReviewDto[]>(`/reviews/mechanic/${workshopId}`, { auth: false })
        .catch(() => [] as ReviewDto[]),
    ])
      .then(([mechanicRes, reviewsRes]) => {
        if (cancelled) return;
        setWorkshop(mapApiMechanicToViewModel(mechanicRes, 0));
        setReviews(Array.isArray(reviewsRes) ? reviewsRes : []);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.statusCode === 404) {
          setWorkshop(null);
          setLoadError(null);
        } else {
          setLoadError(err instanceof ApiError ? err.message : t.workshops.apiOfflineSubtitle);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [workshopId, reloadTick, t.workshops.apiOfflineSubtitle]);

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!workshop) return;

    setBookingError(null);
    setBookingSubmitting(true);
    try {
      const carNote = activeVehicle
        ? `[${activeVehicle.make} ${activeVehicle.model} ${activeVehicle.year}] `
        : "";
      const serviceNote = selectedService ? `${selectedService} — ` : "";
      const combinedNotes = `${carNote}${serviceNote}${notes.trim()}`.trim();

      const isoDateTime = new Date(`${bookingDate}T${bookingTime}:00`).toISOString();

      const payload: CreateAppointmentDto = {
        mechanicId: workshop.id,
        appointmentDate: isoDateTime,
        notes: combinedNotes || (locale === "ar" ? "فحص وصيانة عامة" : "General inspection"),
      };

      const created = await apiClient.post<AppointmentDto>("/appointments", payload);
      setConfirmedAppointment(created);
      setNotes("");
    } catch (err) {
      setBookingError(
        err instanceof ApiError
          ? err.message
          : locale === "ar"
            ? "تعذّر تأكيد الحجز. حاول اختيار موعد آخر."
            : "Could not complete booking. Please try another time slot."
      );
    } finally {
      setBookingSubmitting(false);
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!workshop || !reviewComment.trim()) return;

    setReviewError(null);
    setReviewSubmitting(true);
    try {
      const payload: CreateReviewDto = {
        mechanicId: workshop.id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      };
      await apiClient.post("/reviews", payload);

      const updatedReviews = await apiClient
        .get<ReviewDto[]>(`/reviews/mechanic/${workshop.id}`, { auth: false })
        .catch(() => reviews);

      setReviews(updatedReviews);
      setReviewComment("");
      setReviewToast(t.workshops.reviewSuccessToast);
      window.setTimeout(() => setReviewToast(null), 3200);
    } catch (err) {
      setReviewError(
        err instanceof ApiError
          ? err.message
          : locale === "ar"
            ? "تعذّر نشر التقييم حالياً."
            : "Could not post review right now."
      );
    } finally {
      setReviewSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div
        className="min-h-[calc(100vh-76px)] mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-6"
        style={{ backgroundColor: "#0B0B0D" }}
      >
        <div className="h-6 w-36 rounded skeleton-shimmer" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-5">
            <div className="aspect-[16/9] rounded-[12px] skeleton-shimmer" />
            <div className="h-44 rounded-[12px] skeleton-shimmer" />
          </div>
          <div className="lg:col-span-4">
            <div className="h-96 rounded-[12px] skeleton-shimmer" />
          </div>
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

  if (!workshop) {
    return (
      <div
        className="flex min-h-[calc(100vh-76px)] flex-col items-center justify-center px-4 text-center space-y-4"
        style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
      >
        <h1 className="text-2xl font-black">{t.workshops.emptyTitle}</h1>
        <Link
          href="/workshops"
          className="pressable inline-flex items-center gap-2 rounded-[8px] px-5 py-2.5 text-sm font-bold text-[#FEFEFE]"
          style={{ backgroundColor: "#B51219" }}
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} />
          <span>{t.workshops.backToWorkshops}</span>
        </Link>
      </div>
    );
  }

  const singleWorkshopList = [workshop];

  return (
    <div
      className="min-h-[calc(100vh-76px)]"
      style={{ backgroundColor: "#0B0B0D", color: "#FEFEFE" }}
    >
      <div className="mx-auto max-w-[1360px] px-4 py-7 sm:px-6 lg:px-8 space-y-6">
        <Link
          href="/workshops"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E9EA8] transition-colors hover:text-[#FEFEFE]"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} />
          <span>{t.workshops.backToWorkshops}</span>
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Column */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-7">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[12px] border border-white/10">
              <Image
                src={workshop.imagePath}
                alt={workshop.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
            </div>

            {/* Header Metadata + Direct Roadside Call */}
            <div className="space-y-4 border-b border-white/10 pb-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h1
                  dir="auto"
                  className="text-2xl sm:text-3xl font-black tracking-[-0.02em] text-[#FEFEFE]"
                >
                  {workshop.name}
                </h1>
                <div className="flex items-center gap-2">
                  <div
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-white/12 px-3 py-1.5 text-sm font-bold tabular-nums"
                    style={{ backgroundColor: "#141418" }}
                  >
                    <Star
                      className="h-4 w-4 fill-[#F5B82E] text-[#F5B82E]"
                      strokeWidth={1.5}
                    />
                    <span>{workshop.averageRating.toFixed(1)}</span>
                    <span className="text-xs font-normal text-[#9E9EA8]">
                      ({workshop.totalReviews || reviews.length} {t.workshops.reviewsWord})
                    </span>
                  </div>

                  {workshop.phoneNumber && (
                    <a
                      href={`tel:${workshop.phoneNumber.replace(/\s+/g, "")}`}
                      className="pressable inline-flex items-center gap-1.5 rounded-[6px] border border-white/20 px-3 py-1.5 text-xs font-bold text-[#FEFEFE] hover:border-white/45"
                      style={{ backgroundColor: "#141418" }}
                    >
                      <Phone className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>{t.workshops.callNow}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#9E9EA8]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#FEFEFE]/75" strokeWidth={1.75} />
                  <span dir="auto">{workshop.address}</span>
                </span>
                {workshop.yearsOfExperience > 0 && (
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock className="h-4 w-4 text-[#FEFEFE]/75" strokeWidth={1.75} />
                    {workshop.yearsOfExperience} {t.workshops.yearsExp}
                  </span>
                )}
                {workshop.phoneNumber && (
                  <span className="inline-flex items-center gap-1.5 tabular-nums" dir="ltr">
                    <Phone className="h-4 w-4 text-[#FEFEFE]/75" strokeWidth={1.75} />
                    {workshop.phoneNumber}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: workshop.isAvailable ? "#22C55E" : "#9E9EA8",
                    }}
                  />
                  <span className="text-[#FEFEFE]">
                    {workshop.isAvailable ? t.workshops.availableNow : t.workshops.busyNow}
                  </span>
                </span>
              </div>
            </div>

            {/* Services & Estimated Pricing */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[#FEFEFE] flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[#9E9EA8]" strokeWidth={1.75} />
                <span>{t.workshops.servicesTitle}</span>
              </h2>

              {workshop.services.length === 0 ? (
                <p className="text-sm text-[#9E9EA8]">{t.workshops.noServices}</p>
              ) : (
                <div className="space-y-2.5">
                  {workshop.services.map((svc) => {
                    const isPicked = selectedService === svc.serviceName;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() =>
                          setSelectedService(isPicked ? "" : svc.serviceName)
                        }
                        className="pressable flex w-full items-center justify-between gap-4 rounded-[10px] border p-4 text-start cursor-pointer"
                        style={{
                          backgroundColor: "#141418",
                          borderColor: isPicked
                            ? "rgba(255,255,255,0.45)"
                            : "rgba(255,255,255,0.09)",
                        }}
                      >
                        <div className="space-y-1">
                          <p dir="auto" className="text-sm font-bold text-[#FEFEFE]">
                            {svc.serviceName}
                          </p>
                          {svc.description && (
                            <p dir="auto" className="text-xs text-[#9E9EA8]">
                              {svc.description}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 text-sm font-bold text-[#FEFEFE] tabular-nums">
                          {svc.estimatedPrice.toLocaleString()} {t.sections.egp}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Mini Location Map */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#FEFEFE]">{t.workshops.locationTitle}</h2>
              <div className="h-[260px] overflow-hidden rounded-[12px] border border-white/12">
                <WorkshopsMap
                  workshops={singleWorkshopList}
                  selectedId={workshop.id}
                  onSelect={() => {}}
                  locale={locale}
                  zoom={14}
                  interactive={false}
                />
              </div>
            </section>

            {/* Live Customer Reviews */}
            <section className="space-y-5 border-t border-white/10 pt-6">
              <h2 className="text-lg font-bold text-[#FEFEFE]">
                {t.workshops.reviewsTitle} ({reviews.length})
              </h2>

              {reviews.length === 0 ? (
                <p className="text-sm text-[#9E9EA8]">{t.workshops.noReviewsYet}</p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-[10px] border border-white/10 p-4 space-y-2"
                      style={{ backgroundColor: "#141418" }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#FEFEFE]">
                          {rev.clientName}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3.5 w-3.5 ${
                                star <= rev.rating
                                  ? "fill-[#F5B82E] text-[#F5B82E]"
                                  : "text-white/20"
                              }`}
                              strokeWidth={1.5}
                            />
                          ))}
                        </div>
                      </div>
                      <p dir="auto" className="text-sm leading-relaxed text-[#FEFEFE]/85">
                        {rev.comment}
                      </p>
                      <p className="text-[11px] text-[#9E9EA8] tabular-nums">
                        {new Date(rev.createdAt).toLocaleDateString(
                          locale === "ar" ? "ar-EG" : "en-US",
                          { year: "numeric", month: "short", day: "numeric" }
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Review Form */}
              <div
                className="rounded-[12px] border border-white/10 p-5 space-y-4"
                style={{ backgroundColor: "#141418" }}
              >
                <h3 className="text-sm font-bold text-[#FEFEFE]">
                  {t.workshops.addReviewTitle}
                </h3>

                {!isAuthenticated ? (
                  <p className="text-xs text-[#9E9EA8]">
                    <Link
                      href={`/login?next=${encodeURIComponent(`/workshops/${workshop.id}`)}`}
                      className="font-semibold text-[#FEFEFE] underline"
                    >
                      {t.workshops.loginToReview}
                    </Link>
                  </p>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                    {reviewError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-[8px] border border-[#D91C24]/45 px-3 py-2 text-xs text-[#FEFEFE]"
                        style={{ backgroundColor: "rgba(181, 18, 25, 0.16)" }}
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]"
                          strokeWidth={1.75}
                        />
                        <span>{reviewError}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#9E9EA8]">
                        {t.workshops.ratingLabel}:
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            aria-label={`${star} stars`}
                            className="p-0.5 cursor-pointer"
                          >
                            <Star
                              className={`h-5 w-5 transition-colors ${
                                star <= reviewRating
                                  ? "fill-[#F5B82E] text-[#F5B82E]"
                                  : "text-white/20 hover:text-white/40"
                              }`}
                              strokeWidth={1.5}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="review-comment"
                        className="block text-xs font-medium text-[#9E9EA8]"
                      >
                        {t.workshops.commentLabel}
                      </label>
                      <textarea
                        id="review-comment"
                        required
                        maxLength={500}
                        rows={3}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder={t.workshops.commentPlaceholder}
                        className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                        style={{ backgroundColor: "#0B0B0D" }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="pressable inline-flex items-center gap-2 rounded-[8px] border border-white/20 px-4 py-2 text-xs font-bold text-[#FEFEFE] hover:border-white/45 disabled:opacity-60 cursor-pointer"
                    >
                      {reviewSubmitting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
                          <span>{t.workshops.submittingReview}</span>
                        </>
                      ) : (
                        <span>{t.workshops.submitReview}</span>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </section>
          </div>

          {/* Right Sticky Booking Sidebar */}
          <aside className="lg:col-span-5 xl:col-span-4">
            <div
              className="sticky top-[92px] rounded-[12px] border border-white/12 p-6 space-y-5"
              style={{ backgroundColor: "#141418" }}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#FEFEFE]">
                  {t.workshops.bookingTitle}
                </h2>
                <Calendar className="h-4 w-4 text-[#9E9EA8]" strokeWidth={1.75} />
              </div>

              {!isAuthenticated ? (
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-[#FEFEFE]">
                    {t.workshops.loginToBookTitle}
                  </p>
                  <p className="text-xs leading-relaxed text-[#9E9EA8]">
                    {t.workshops.loginToBookSubtitle}
                  </p>
                  <Link
                    href={`/login?next=${encodeURIComponent(`/workshops/${workshop.id}`)}`}
                    className="pressable inline-flex w-full items-center justify-center rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110"
                    style={{ backgroundColor: "#B51219" }}
                  >
                    {t.workshops.loginToBookCta}
                  </Link>
                </div>
              ) : confirmedAppointment ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 rounded-[10px] border border-white/15 bg-white/5 p-4">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#F5B82E]"
                      strokeWidth={1.75}
                    />
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#FEFEFE]">
                        {t.workshops.bookingSuccessTitle}
                      </p>
                      <p className="text-xs text-[#9E9EA8]">
                        {t.workshops.bookingSuccessSubtitle}
                      </p>
                      <p className="pt-1 text-xs font-medium text-[#FEFEFE] tabular-nums">
                        {new Date(confirmedAppointment.appointmentDate).toLocaleString(
                          locale === "ar" ? "ar-EG" : "en-US",
                          { dateStyle: "medium", timeStyle: "short" }
                        )}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/garage?tab=bookings"
                    className="pressable inline-flex w-full items-center justify-center rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110"
                    style={{ backgroundColor: "#B51219" }}
                  >
                    {t.workshops.viewMyBookings}
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  {activeVehicle && (
                    <div
                      className="flex items-center gap-2.5 rounded-[8px] border border-white/10 px-3.5 py-2.5 text-xs"
                      style={{ backgroundColor: "#0B0B0D" }}
                    >
                      <Car className="h-4 w-4 shrink-0 text-[#F5B82E]" strokeWidth={1.75} />
                      <span className="text-[#9E9EA8]">{t.workshops.bookingActiveCarHint}</span>
                      <span className="font-bold text-[#FEFEFE] truncate">
                        {activeVehicle.make} {activeVehicle.model} {activeVehicle.year}
                      </span>
                    </div>
                  )}

                  {bookingError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-[8px] border border-[#D91C24]/45 px-3.5 py-2.5 text-xs font-medium text-[#FEFEFE]"
                      style={{ backgroundColor: "rgba(181, 18, 25, 0.16)" }}
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]"
                        strokeWidth={1.75}
                      />
                      <span>{bookingError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-date"
                      className="block text-xs font-medium text-[#9E9EA8]"
                    >
                      {t.workshops.bookingDateLabel}
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      required
                      min={minDate}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none tabular-nums"
                      style={{ backgroundColor: "#0B0B0D" }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-[#9E9EA8]">
                      {t.workshops.bookingTimeLabel}
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {TIME_SLOTS.map((slot) => {
                        const selected = bookingTime === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setBookingTime(slot)}
                            className="pressable rounded-[6px] border py-2 text-xs font-semibold tabular-nums cursor-pointer"
                            style={
                              selected
                                ? {
                                    backgroundColor: "#FEFEFE",
                                    color: "#0B0B0D",
                                    borderColor: "#FEFEFE",
                                  }
                                : {
                                    backgroundColor: "#0B0B0D",
                                    color: "#9E9EA8",
                                    borderColor: "rgba(255,255,255,0.12)",
                                  }
                            }
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {workshop.services.length > 0 && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-service"
                        className="block text-xs font-medium text-[#9E9EA8]"
                      >
                        {t.workshops.bookingServiceLabel}
                      </label>
                      <select
                        id="booking-service"
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] focus:border-white/50 focus:outline-none"
                        style={{ backgroundColor: "#0B0B0D" }}
                      >
                        <option value="">{t.workshops.bookingServicePlaceholder}</option>
                        {workshop.services.map((svc) => (
                          <option key={svc.id} value={svc.serviceName}>
                            {svc.serviceName} ({svc.estimatedPrice.toLocaleString()}{" "}
                            {t.sections.egp})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-notes"
                      className="block text-xs font-medium text-[#9E9EA8]"
                    >
                      {t.workshops.bookingNotesLabel}
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.workshops.bookingNotesPlaceholder}
                      className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                      style={{ backgroundColor: "#0B0B0D" }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={bookingSubmitting}
                    className="pressable inline-flex w-full items-center justify-center gap-2 rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110 disabled:opacity-60 cursor-pointer"
                    style={{ backgroundColor: "#B51219" }}
                  >
                    {bookingSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                        <span>{t.workshops.bookingSubmitting}</span>
                      </>
                    ) : (
                      <span>{t.workshops.bookingSubmit}</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>

      {reviewToast && (
        <div
          role="status"
          className="animate-toast-in fixed bottom-6 end-6 z-50 flex items-center gap-2 rounded-[8px] border border-white/15 px-4 py-3 text-xs font-semibold text-[#FEFEFE] shadow-xl"
          style={{ backgroundColor: "#141418" }}
        >
          <CheckCircle2 className="h-4 w-4 text-[#F5B82E]" strokeWidth={2} />
          <span>{reviewToast}</span>
        </div>
      )}
    </div>
  );
}

export default function WorkshopDetailPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-[calc(100vh-76px)]"
          style={{ backgroundColor: "#0B0B0D" }}
        />
      }
    >
      <WorkshopDetailContent />
    </Suspense>
  );
}

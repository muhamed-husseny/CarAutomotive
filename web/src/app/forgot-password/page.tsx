"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type { ForgotPasswordDto, ForgotPasswordResponse } from "@/types/api";

function ForgotPasswordContent() {
  const { locale, t } = useLanguage();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [resetLinkHref, setResetLinkHref] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const payload: ForgotPasswordDto = { email: email.trim() };
      const res = await apiClient.post<ForgotPasswordResponse>(
        "/account/forgot-password",
        payload,
        { auth: false }
      );

      if (res && typeof res === "object" && "token" in res && res.token) {
        const targetEmail = res.email || email.trim();
        setResetLinkHref(
          `/reset-password?email=${encodeURIComponent(targetEmail)}&token=${encodeURIComponent(res.token)}`
        );
      } else {
        setResetLinkHref(null);
      }

      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : locale === "ar"
            ? "تعذّر إرسال الطلب. تأكد من اتصالك وحاول مرة أخرى."
            : "Could not process your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[360px] space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-black tracking-[-0.02em] text-[#FEFEFE]">
          {t.auth.forgotTitle}
        </h1>
        <p className="text-sm text-[#9E9EA8]">{t.auth.forgotSubtitle}</p>
      </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[8px] border border-[#D91C24]/45 px-3.5 py-2.5 text-xs font-medium text-[#FEFEFE]"
            style={{ backgroundColor: "rgba(181, 18, 25, 0.16)" }}
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]" strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-[8px] border border-white/15 bg-white/5 px-3.5 py-3 text-xs font-medium text-[#FEFEFE]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B82E]" strokeWidth={1.75} />
              <span>{t.auth.forgotSuccess}</span>
            </div>

            {resetLinkHref && (
              <Link
                href={resetLinkHref}
                className="pressable inline-flex w-full items-center justify-center rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110"
                style={{ backgroundColor: "#B51219" }}
              >
                {t.auth.forgotContinueReset}
              </Link>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="forgot-email" className="block text-xs font-medium text-[#9E9EA8]">
                {t.auth.emailLabel}
              </label>
              <input
                id="forgot-email"
                type="email"
                dir="ltr"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-left text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#141418" }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="pressable inline-flex w-full items-center justify-center gap-2 rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: "#B51219" }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                  <span>{t.auth.forgotSending}</span>
                </>
              ) : (
                <span>{t.auth.forgotSubmit}</span>
              )}
            </button>
          </form>
        )}

      <p className="text-center text-sm text-[#9E9EA8]">
        <Link href="/login" className="font-semibold text-[#FEFEFE] hover:underline">
          {t.auth.backToLogin}
        </Link>
      </p>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="w-full max-w-[360px] h-64" />}>
      <ForgotPasswordContent />
    </Suspense>
  );
}

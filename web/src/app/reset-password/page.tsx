"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ApiError, apiClient } from "@/lib/apiClient";
import type { ResetPasswordDto } from "@/types/api";

function ResetPasswordContent() {
  const { locale, t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlEmail = searchParams.get("email") ?? "";
  const urlToken = searchParams.get("token") ?? "";
  const hasUrlToken = Boolean(urlEmail && urlToken);

  const [email, setEmail] = useState(urlEmail);
  const [token, setToken] = useState(urlToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorList, setErrorList] = useState<string[]>([]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setErrorList([]);

    if (newPassword !== confirmPassword) {
      setError(t.auth.passwordsMismatch);
      return;
    }

    setSubmitting(true);
    try {
      const payload: ResetPasswordDto = {
        email: email.trim(),
        token: token.trim(),
        newPassword,
      };
      await apiClient.post("/account/reset-password", payload, { auth: false });
      router.push(`/login?reset=1&email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.errors && err.errors.length > 1) {
          setErrorList(err.errors);
        }
      } else {
        setError(
          locale === "ar"
            ? "تعذّر تغيير كلمة المرور. تأكد من صحة الرمز وحاول مرة أخرى."
            : "Could not reset password. Please check your reset token and try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[360px] space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-black tracking-[-0.02em] text-[#FEFEFE]">
          {t.auth.resetTitle}
        </h1>
        <p className="text-sm text-[#9E9EA8]">{t.auth.resetSubtitle}</p>
      </div>

        {error && (
          <div
            role="alert"
            className="rounded-[8px] border border-[#D91C24]/45 px-3.5 py-2.5 text-xs font-medium text-[#FEFEFE] space-y-1.5"
            style={{ backgroundColor: "rgba(181, 18, 25, 0.16)" }}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
            {errorList.length > 1 && (
              <ul className="list-disc ps-6 text-[#FEFEFE]/80 space-y-0.5">
                {errorList.slice(1).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!hasUrlToken && (
            <>
              <div className="space-y-1.5">
                <label htmlFor="reset-email" className="block text-xs font-medium text-[#9E9EA8]">
                  {t.auth.emailLabel}
                </label>
                <input
                  id="reset-email"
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

              <div className="space-y-1.5">
                <label htmlFor="reset-token" className="block text-xs font-medium text-[#9E9EA8]">
                  {t.auth.resetTokenLabel}
                </label>
                <input
                  id="reset-token"
                  type="text"
                  dir="ltr"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 font-mono text-xs text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                  style={{ backgroundColor: "#141418" }}
                />
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label htmlFor="reset-new-pw" className="block text-xs font-medium text-[#9E9EA8]">
              {t.auth.newPasswordLabel}
            </label>
            <div className="relative">
              <input
                id="reset-new-pw"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-[8px] border border-white/12 pe-10 ps-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#141418" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute inset-y-0 end-0 flex items-center px-3 text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reset-confirm-pw" className="block text-xs font-medium text-[#9E9EA8]">
              {t.auth.confirmPasswordLabel}
            </label>
            <input
              id="reset-confirm-pw"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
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
                <span>{t.auth.resetting}</span>
              </>
            ) : (
              <span>{t.auth.resetSubmit}</span>
            )}
          </button>
        </form>

      <p className="text-center text-sm text-[#9E9EA8]">
        <Link href="/login" className="font-semibold text-[#FEFEFE] hover:underline">
          {t.auth.backToLogin}
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="w-full max-w-[360px] h-72" />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/apiClient";

function LoginFormContent() {
  const { locale, t } = useLanguage();
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialEmail = searchParams.get("email") ?? "";
  const registered = searchParams.get("registered") === "1";
  const passwordReset = searchParams.get("reset") === "1";
  const nextPath = searchParams.get("next");

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const session = await login({
        email: email.trim(),
        password,
      });

      if (nextPath && nextPath.startsWith("/")) {
        router.push(nextPath);
        return;
      }

      if (session.role === "Mechanic") {
        router.push("/mechanic");
      } else if (session.role === "Merchant") {
        router.push("/merchant");
      } else if (session.role === "Admin") {
        router.push("/admin");
      } else {
        router.push("/garage");
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : locale === "ar"
            ? "تعذّر تسجيل الدخول. تأكد من البيانات وحاول مرة أخرى."
            : "Unable to sign in. Please check your credentials and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const successBanner = passwordReset
    ? t.auth.resetSuccessBanner
    : registered
      ? t.auth.registeredSuccess
      : null;

  return (
    <div className="w-full max-w-[360px] space-y-6">
      <h1 className="text-center text-2xl font-black tracking-[-0.02em] text-[#FEFEFE]">
        {t.auth.loginTitle}
      </h1>

      {successBanner && !error && (
        <div className="flex items-start gap-2.5 rounded-[8px] border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-[#FEFEFE]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B82E]" strokeWidth={1.75} />
          <span>{successBanner}</span>
        </div>
      )}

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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-xs font-medium text-[#9E9EA8]">
            {t.auth.emailLabel}
          </label>
          <input
            id="login-email"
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
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="login-password" className="block text-xs font-medium text-[#9E9EA8]">
              {t.auth.passwordLabel}
            </label>
            <Link
              href={
                email.trim()
                  ? `/forgot-password?email=${encodeURIComponent(email.trim())}`
                  : "/forgot-password"
              }
              className="text-xs font-medium text-[#9E9EA8] transition-colors hover:text-[#FEFEFE]"
            >
              {t.auth.forgotPasswordLink}
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

        <button
          type="submit"
          disabled={submitting}
          className="pressable inline-flex w-full items-center justify-center gap-2 rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110 disabled:opacity-60 cursor-pointer"
          style={{ backgroundColor: "#B51219" }}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
              <span>{t.auth.loggingIn}</span>
            </>
          ) : (
            <span>{t.auth.loginSubmit}</span>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-[#9E9EA8]">
        {t.auth.noAccountPrompt}{" "}
        <Link href="/signup" className="font-semibold text-[#FEFEFE] hover:underline">
          {t.auth.createAccountLink}
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="w-full max-w-[360px] h-72" />}>
      <LoginFormContent />
    </Suspense>
  );
}

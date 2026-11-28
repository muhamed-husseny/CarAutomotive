"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Car,
  Eye,
  EyeOff,
  Loader2,
  Package,
  Wrench,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/apiClient";
import type { RegisterRole } from "@/types/api";

export default function SignupPage() {
  const { locale, t } = useLanguage();
  const { register } = useAuth();
  const router = useRouter();

  const [role, setRole] = useState<RegisterRole>("User");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [commercialRegister, setCommercialRegister] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorList, setErrorList] = useState<string[]>([]);

  const isBusinessRole = role === "Mechanic" || role === "Merchant";

  const roleOptions: Array<{
    value: RegisterRole;
    label: string;
    Icon: typeof Car;
  }> = [
    { value: "User", label: t.auth.roleCustomer, Icon: Car },
    { value: "Mechanic", label: t.auth.roleMechanic, Icon: Wrench },
    { value: "Merchant", label: t.auth.roleMerchant, Icon: Package },
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setErrorList([]);
    setSubmitting(true);

    const fullDisplayName = `${firstName.trim()} ${lastName.trim()}`.trim();

    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        displayName: fullDisplayName,
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
        role,
        businessName: isBusinessRole ? businessName.trim() : undefined,
        commercialRegister:
          role === "Merchant" && commercialRegister.trim()
            ? commercialRegister.trim()
            : undefined,
      });

      router.push(`/login?registered=1&email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.errors && err.errors.length > 1) {
          setErrorList(err.errors);
        }
      } else {
        setError(
          locale === "ar"
            ? "تعذّر إنشاء الحساب. راجع البيانات وحاول مرة أخرى."
            : "Could not create your account. Please review your details and try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[420px] space-y-6">
      <h1 className="text-center text-2xl font-black tracking-[-0.02em] text-[#FEFEFE]">
        {t.auth.signupTitle}
      </h1>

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
          {/* Role Selector (Customer / Workshop / Parts Store) */}
          <div className="grid grid-cols-3 gap-2">
            {roleOptions.map(({ value, label, Icon }) => {
              const selected = role === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRole(value)}
                  className="pressable flex flex-col items-center justify-center gap-1.5 rounded-[8px] border px-2 py-2.5 text-xs font-semibold cursor-pointer"
                  style={
                    selected
                      ? {
                          backgroundColor: "#FEFEFE",
                          color: "#0B0B0D",
                          borderColor: "#FEFEFE",
                        }
                      : {
                          backgroundColor: "#141418",
                          color: "#9E9EA8",
                          borderColor: "rgba(255,255,255,0.12)",
                        }
                  }
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="signup-first" className="block text-xs font-medium text-[#9E9EA8]">
                {t.auth.firstNameLabel}
              </label>
              <input
                id="signup-first"
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#141418" }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-last" className="block text-xs font-medium text-[#9E9EA8]">
                {t.auth.lastNameLabel}
              </label>
              <input
                id="signup-last"
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                style={{ backgroundColor: "#141418" }}
              />
            </div>
          </div>

          {isBusinessRole && (
            <div className="animate-glide-in space-y-3.5">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-business"
                  className="block text-xs font-medium text-[#9E9EA8]"
                >
                  {t.auth.businessNameLabel}
                </label>
                <input
                  id="signup-business"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder={t.auth.businessNamePlaceholder}
                  className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                  style={{ backgroundColor: "#141418" }}
                />
              </div>

              {role === "Merchant" && (
                <div className="space-y-1.5">
                  <label htmlFor="signup-cr" className="block text-xs font-medium text-[#9E9EA8]">
                    {t.auth.commercialRegisterLabel}{" "}
                    <span className="text-[#9E9EA8]/70">
                      ({t.auth.commercialRegisterOptional})
                    </span>
                  </label>
                  <input
                    id="signup-cr"
                    type="text"
                    value={commercialRegister}
                    onChange={(e) => setCommercialRegister(e.target.value)}
                    className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 font-mono text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none"
                    style={{ backgroundColor: "#141418" }}
                  />
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-xs font-medium text-[#9E9EA8]">
                {t.auth.emailLabel}
              </label>
              <input
                id="signup-email"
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
              <label htmlFor="signup-phone" className="block text-xs font-medium text-[#9E9EA8]">
                {t.auth.phoneLabel}
              </label>
              <input
                id="signup-phone"
                type="tel"
                dir="ltr"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="01012345678"
                className="w-full rounded-[8px] border border-white/12 px-3.5 py-2.5 text-left text-sm text-[#FEFEFE] placeholder:text-[#9E9EA8]/50 focus:border-white/50 focus:outline-none tabular-nums"
                style={{ backgroundColor: "#141418" }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-password" className="block text-xs font-medium text-[#9E9EA8]">
              {t.auth.passwordLabel}
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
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
            className="pressable mt-1 inline-flex w-full items-center justify-center gap-2 rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110 disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: "#B51219" }}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                <span>{t.auth.creatingAccount}</span>
              </>
            ) : (
              <span>{t.auth.signupSubmit}</span>
            )}
          </button>
        </form>

      <p className="text-center text-sm text-[#9E9EA8]">
        {t.auth.haveAccountPrompt}{" "}
        <Link href="/login" className="font-semibold text-[#FEFEFE] hover:underline">
          {t.auth.signInLink}
        </Link>
      </p>
    </div>
  );
}

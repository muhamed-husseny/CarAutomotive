"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategoryName, resolveProductImageByName } from "@/data/parts";

export function CartDrawer() {
  const { locale, t } = useLanguage();
  const {
    items,
    totalQuantity,
    totalPrice,
    isDrawerOpen,
    isMutating,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeDrawer();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-over Panel */}
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col border-s border-white/12 shadow-2xl"
        style={{ backgroundColor: "#0E0E12", color: "#FEFEFE" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#FEFEFE]" strokeWidth={1.75} />
            <h2 className="text-base font-bold text-[#FEFEFE]">{t.cart.title}</h2>
            <span className="rounded-[6px] border border-white/15 bg-white/6 px-2 py-0.5 text-xs font-bold tabular-nums text-[#FEFEFE]">
              {totalQuantity}
            </span>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="rounded-[6px] p-1.5 text-[#9E9EA8] transition-colors hover:bg-white/8 hover:text-[#FEFEFE] cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-4 py-12">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-[12px] border border-white/12 text-[#9E9EA8]"
                style={{ backgroundColor: "#141418" }}
              >
                <ShoppingBag className="h-6 w-6" strokeWidth={1.75} />
              </div>
              <div className="space-y-1.5">
                <p className="text-base font-bold text-[#FEFEFE]">{t.cart.emptyTitle}</p>
                <p className="max-w-xs text-xs leading-relaxed text-[#9E9EA8]">
                  {t.cart.emptySubtitle}
                </p>
              </div>
              <Link
                href="/parts"
                onClick={closeDrawer}
                className="pressable inline-flex items-center gap-2 rounded-[8px] px-5 py-2.5 text-xs font-bold text-[#FEFEFE]"
                style={{ backgroundColor: "#B51219" }}
              >
                <span>{t.cart.browsePartsCta}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" strokeWidth={1.75} />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const imgSrc =
                  item.imageUrl || resolveProductImageByName(item.productName, item.categoryName);

                return (
                  <div
                    key={item.productId}
                    className="flex gap-3.5 rounded-[10px] border border-white/10 p-3"
                    style={{ backgroundColor: "#141418" }}
                  >
                    <Link
                      href={`/parts/${encodeURIComponent(item.productId)}`}
                      onClick={closeDrawer}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[8px] border border-white/8"
                    >
                      <Image
                        src={imgSrc}
                        alt={item.productName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/parts/${encodeURIComponent(item.productId)}`}
                            onClick={closeDrawer}
                            dir="auto"
                            className="line-clamp-2 text-xs font-bold leading-snug text-[#FEFEFE] hover:underline"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-[#9E9EA8]">
                            {localizeCategoryName(item.categoryName, locale)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => void removeItem(item.productId)}
                          aria-label={t.cart.remove}
                          className="rounded p-1 text-[#9E9EA8] hover:text-[#FF6B6B] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div
                          className="inline-flex items-center rounded-[6px] border border-white/12"
                          style={{ backgroundColor: "#0B0B0D" }}
                        >
                          <button
                            type="button"
                            onClick={() => void updateQuantity(item.productId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="px-2 py-1 text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" strokeWidth={2} />
                          </button>
                          <span className="min-w-[26px] text-center text-xs font-bold tabular-nums text-[#FEFEFE]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => void updateQuantity(item.productId, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="px-2 py-1 text-[#9E9EA8] hover:text-[#FEFEFE] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" strokeWidth={2} />
                          </button>
                        </div>

                        <span className="text-xs font-bold tabular-nums text-[#FEFEFE]">
                          {(item.price * item.quantity).toLocaleString()} {t.sections.egp}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => void clearCart()}
                className="text-xs font-medium text-[#9E9EA8] transition-colors hover:text-[#FF6B6B] cursor-pointer pt-1"
              >
                {t.cart.clearCart}
              </button>
            </div>
          )}
        </div>

        {/* Footer Summary + Checkout CTA */}
        {items.length > 0 && (
          <div className="border-t border-white/10 px-5 py-4 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#9E9EA8]">{t.cart.subtotal}</span>
              <span className="text-base font-black tabular-nums text-[#FEFEFE]">
                {totalPrice.toLocaleString()} {t.sections.egp}
              </span>
            </div>

            <p className="text-[11px] text-[#9E9EA8]">
              {locale === "ar"
                ? "مصاريف التوصيل أو التركيب في الورشة تُحسب في خطوة الدفع."
                : "Delivery or partner workshop installation is selected at checkout."}
            </p>

            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="pressable inline-flex w-full items-center justify-center gap-2 rounded-[8px] px-5 py-3 text-sm font-bold text-[#FEFEFE] hover:brightness-110"
              style={{ backgroundColor: "#B51219" }}
            >
              {isMutating && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />}
              <span>{t.cart.checkoutCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

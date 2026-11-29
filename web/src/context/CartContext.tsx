"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ApiError, apiClient } from "@/lib/apiClient";
import { useAuth } from "@/context/AuthContext";
import type {
  AddToCartDto,
  CartDto,
  CartItemDto,
  UpdateCartItemDto,
} from "@/types/api";

const GUEST_CART_ID_KEY = "karkit_cart_id_v1";

function getOrCreateGuestCartId(): string {
  if (typeof window === "undefined") return "guest";
  const existing = window.localStorage.getItem(GUEST_CART_ID_KEY);
  if (existing) return existing;
  const generated =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? `guest_${crypto.randomUUID()}`
      : `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  window.localStorage.setItem(GUEST_CART_ID_KEY, generated);
  return generated;
}

export interface OptimisticCartItemPreview {
  productName: string;
  price: number;
  imageUrl?: string;
  categoryName?: string;
}

interface CartContextValue {
  cartId: string;
  items: CartItemDto[];
  totalQuantity: number;
  totalPrice: number;
  isLoading: boolean;
  isMutating: boolean;
  isDrawerOpen: boolean;
  error: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  refreshCart: () => Promise<void>;
  addItem: (
    productId: string,
    quantity?: number,
    preview?: OptimisticCartItemPreview
  ) => Promise<void>;
  updateQuantity: (productId: string, newQuantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();

  const [guestCartId, setGuestCartId] = useState<string>("");
  const [items, setItems] = useState<CartItemDto[]>([]);
  const [totalQuantity, setTotalQuantity] = useState<number>(0);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = getOrCreateGuestCartId();
    Promise.resolve().then(() => setGuestCartId(id));
  }, []);

  const cartId = useMemo(() => {
    if (session?.email) return `user_${session.email.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
    return guestCartId || "guest";
  }, [session, guestCartId]);

  const applyCartResponse = useCallback((cart: CartDto | null) => {
    if (!cart || !Array.isArray(cart.items)) {
      setItems([]);
      setTotalQuantity(0);
      setTotalPrice(0);
      return;
    }
    setItems(cart.items);
    setTotalQuantity(
      typeof cart.totalQuantity === "number"
        ? cart.totalQuantity
        : cart.items.reduce((acc, i) => acc + i.quantity, 0)
    );
    setTotalPrice(
      typeof cart.totalPrice === "number"
        ? cart.totalPrice
        : cart.items.reduce((acc, i) => acc + i.price * i.quantity, 0)
    );
  }, []);

  const refreshCart = useCallback(async () => {
    if (!cartId || cartId === "guest") return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiClient.get<CartDto>(`/cart/${encodeURIComponent(cartId)}`, {
        auth: false,
      });
      applyCartResponse(data);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 404) {
        applyCartResponse(null);
      } else {
        setError(err instanceof ApiError ? err.message : "Could not load cart.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [cartId, applyCartResponse]);

  useEffect(() => {
    if (!cartId || cartId === "guest") return;
    let cancelled = false;

    apiClient
      .get<CartDto>(`/cart/${encodeURIComponent(cartId)}`, { auth: false })
      .then((data) => {
        if (!cancelled) applyCartResponse(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.statusCode === 404) {
          applyCartResponse(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cartId, applyCartResponse]);

  const applyOptimisticItems = useCallback((nextItems: CartItemDto[]) => {
    setItems(nextItems);
    setTotalQuantity(nextItems.reduce((acc, i) => acc + i.quantity, 0));
    setTotalPrice(nextItems.reduce((acc, i) => acc + i.price * i.quantity, 0));
  }, []);

  const addItem = useCallback(
    async (productId: string, quantity = 1, preview?: OptimisticCartItemPreview) => {
      const activeId = cartId === "guest" ? getOrCreateGuestCartId() : cartId;
      const previousItems = items;
      setIsMutating(true);
      setError(null);

      // Optimistic 0ms UI update
      if (preview) {
        const existingIdx = previousItems.findIndex((i) => i.productId === productId);
        const optimisticItems: CartItemDto[] =
          existingIdx >= 0
            ? previousItems.map((item, idx) =>
                idx === existingIdx
                  ? {
                      ...item,
                      quantity: item.quantity + quantity,
                      totalPrice: item.price * (item.quantity + quantity),
                    }
                  : item
              )
            : [
                ...previousItems,
                {
                  productId,
                  productName: preview.productName,
                  price: preview.price,
                  quantity,
                  totalPrice: preview.price * quantity,
                  imageUrl: preview.imageUrl ?? "",
                  categoryName: preview.categoryName ?? "",
                },
              ];
        applyOptimisticItems(optimisticItems);
      }

      try {
        const payload: AddToCartDto = { productId, quantity };
        const updated = await apiClient.post<CartDto>(
          `/cart/${encodeURIComponent(activeId)}/items`,
          payload,
          { auth: false }
        );
        applyCartResponse(updated);
      } catch (err) {
        if (preview) {
          applyOptimisticItems(previousItems);
        }
        const msg = err instanceof ApiError ? err.message : "Could not add item to cart.";
        setError(msg);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [cartId, items, applyOptimisticItems, applyCartResponse]
  );

  const updateQuantity = useCallback(
    async (productId: string, newQuantity: number) => {
      const activeId = cartId === "guest" ? getOrCreateGuestCartId() : cartId;
      const previousItems = items;
      setIsMutating(true);
      setError(null);

      // Optimistic 0ms UI update
      const optimisticItems: CartItemDto[] =
        newQuantity <= 0
          ? previousItems.filter((i) => i.productId !== productId)
          : previousItems.map((i) =>
              i.productId === productId
                ? { ...i, quantity: newQuantity, totalPrice: i.price * newQuantity }
                : i
            );
      applyOptimisticItems(optimisticItems);

      try {
        const payload: UpdateCartItemDto = { productId, newQuantity };
        const updated = await apiClient.put<CartDto>(
          `/cart/${encodeURIComponent(activeId)}/items`,
          payload,
          { auth: false }
        );
        applyCartResponse(updated);
      } catch (err) {
        applyOptimisticItems(previousItems);
        const msg = err instanceof ApiError ? err.message : "Could not update quantity.";
        setError(msg);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [cartId, items, applyOptimisticItems, applyCartResponse]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      const activeId = cartId === "guest" ? getOrCreateGuestCartId() : cartId;
      const previousItems = items;
      setIsMutating(true);
      setError(null);

      // Optimistic 0ms UI update
      applyOptimisticItems(previousItems.filter((i) => i.productId !== productId));

      try {
        const updated = await apiClient.delete<CartDto>(
          `/cart/${encodeURIComponent(activeId)}/items/${encodeURIComponent(productId)}`,
          { auth: false }
        );
        applyCartResponse(updated);
      } catch (err) {
        if (err instanceof ApiError && err.statusCode === 404) {
          applyCartResponse(null);
          return;
        }
        applyOptimisticItems(previousItems);
        const msg = err instanceof ApiError ? err.message : "Could not remove item.";
        setError(msg);
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [cartId, items, applyOptimisticItems, applyCartResponse]
  );

  const clearCart = useCallback(async () => {
    const activeId = cartId === "guest" ? getOrCreateGuestCartId() : cartId;
    const previousItems = items;
    setIsMutating(true);
    setError(null);
    applyOptimisticItems([]);
    try {
      await apiClient.delete(`/cart/${encodeURIComponent(activeId)}`, { auth: false });
      applyCartResponse(null);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 404) {
        applyCartResponse(null);
        return;
      }
      applyOptimisticItems(previousItems);
      setError(err instanceof ApiError ? err.message : "Could not clear cart.");
    } finally {
      setIsMutating(false);
    }
  }, [cartId, items, applyOptimisticItems, applyCartResponse]);

  const value = useMemo<CartContextValue>(
    () => ({
      cartId,
      items,
      totalQuantity,
      totalPrice,
      isLoading,
      isMutating,
      isDrawerOpen,
      error,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      toggleDrawer: () => setIsDrawerOpen((prev) => !prev),
      refreshCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      cartId,
      items,
      totalQuantity,
      totalPrice,
      isLoading,
      isMutating,
      isDrawerOpen,
      error,
      refreshCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}

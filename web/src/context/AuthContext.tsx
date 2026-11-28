"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  AUTH_CHANGE_EVENT,
  apiClient,
  clearStoredSession,
  getStoredSessionRaw,
  saveStoredSession,
} from "@/lib/apiClient";
import type { AppUserDto, AuthSession, LoginDto, RegisterDto } from "@/types/api";

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  login: (dto: LoginDto) => Promise<AuthSession>;
  register: (dto: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function subscribeAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(AUTH_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(AUTH_CHANGE_EVENT, handler);
  };
}

function getServerSnapshot(): string | null {
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const rawSession = useSyncExternalStore(
    subscribeAuth,
    getStoredSessionRaw,
    getServerSnapshot
  );

  const session = useMemo<AuthSession | null>(() => {
    if (!rawSession) return null;
    try {
      return JSON.parse(rawSession) as AuthSession;
    } catch {
      return null;
    }
  }, [rawSession]);

  const login = useCallback(async (dto: LoginDto): Promise<AuthSession> => {
    const user = await apiClient.post<AppUserDto>("/account/login", dto, { auth: false });
    return saveStoredSession(user);
  }, []);

  const register = useCallback(async (dto: RegisterDto): Promise<void> => {
    await apiClient.post<{ message?: string }>("/account/register", dto, { auth: false });
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      if (session?.token) {
        await apiClient.post("/account/logout");
      }
    } catch {
      // Clear local session even if backend token already expired
    } finally {
      clearStoredSession();
    }
  }, [session]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session?.token),
      login,
      register,
      logout,
    }),
    [session, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

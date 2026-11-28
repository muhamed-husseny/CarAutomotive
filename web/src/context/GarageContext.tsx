"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { ApiError, apiClient } from "@/lib/apiClient";
import { useAuth } from "@/context/AuthContext";
import type { CreateVehicleDto, VehicleDto } from "@/types/api";

const ACTIVE_VEHICLE_KEY = "karkit_active_vehicle_id";
const ACTIVE_VEHICLE_EVENT = "karkit-active-vehicle-change";

interface GarageContextValue {
  vehicles: VehicleDto[];
  activeVehicle: VehicleDto | null;
  isLoading: boolean;
  error: string | null;
  setActiveVehicleId: (id: string) => void;
  addVehicle: (dto: CreateVehicleDto) => Promise<VehicleDto>;
  refreshVehicles: () => Promise<void>;
}

const GarageContext = createContext<GarageContextValue | undefined>(undefined);

function subscribeActiveVehicle(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(ACTIVE_VEHICLE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(ACTIVE_VEHICLE_EVENT, handler);
  };
}

function getActiveVehicleSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ACTIVE_VEHICLE_KEY);
  } catch {
    return null;
  }
}

function getServerActiveVehicleSnapshot(): string | null {
  return null;
}

export function GarageProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, session } = useAuth();
  const [vehicles, setVehicles] = useState<VehicleDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const storedActiveId = useSyncExternalStore(
    subscribeActiveVehicle,
    getActiveVehicleSnapshot,
    getServerActiveVehicleSnapshot
  );

  const setActiveVehicleId = useCallback((id: string) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(ACTIVE_VEHICLE_KEY, id);
      window.dispatchEvent(new Event(ACTIVE_VEHICLE_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const fetchVehicles = useCallback(async () => {
    if (!isAuthenticated) {
      setVehicles([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const list = await apiClient.get<VehicleDto[]>("/vehicles");
      setVehicles(Array.isArray(list) ? list : []);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to load your garage vehicles.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!isAuthenticated) {
        if (active) {
          setVehicles([]);
          setError(null);
          setIsLoading(false);
        }
        return;
      }

      if (active) {
        setIsLoading(true);
        setError(null);
      }

      try {
        const list = await apiClient.get<VehicleDto[]>("/vehicles");
        if (active) {
          setVehicles(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        if (active) {
          const message =
            err instanceof ApiError ? err.message : "Failed to load your garage vehicles.";
          setError(message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [isAuthenticated, session?.email]);

  const addVehicle = useCallback(
    async (dto: CreateVehicleDto): Promise<VehicleDto> => {
      const created = await apiClient.post<VehicleDto>("/vehicles", dto);
      setVehicles((prev) => [created, ...prev]);
      setActiveVehicleId(created.id);
      return created;
    },
    [setActiveVehicleId]
  );

  const activeVehicle = useMemo<VehicleDto | null>(() => {
    if (vehicles.length === 0) return null;
    if (storedActiveId) {
      const found = vehicles.find((v) => v.id === storedActiveId);
      if (found) return found;
    }
    return vehicles[0];
  }, [vehicles, storedActiveId]);

  const value = useMemo<GarageContextValue>(
    () => ({
      vehicles,
      activeVehicle,
      isLoading,
      error,
      setActiveVehicleId,
      addVehicle,
      refreshVehicles: fetchVehicles,
    }),
    [vehicles, activeVehicle, isLoading, error, setActiveVehicleId, addVehicle, fetchVehicles]
  );

  return <GarageContext.Provider value={value}>{children}</GarageContext.Provider>;
}

export function useGarage(): GarageContextValue {
  const ctx = useContext(GarageContext);
  if (!ctx) {
    throw new Error("useGarage must be used within a GarageProvider");
  }
  return ctx;
}

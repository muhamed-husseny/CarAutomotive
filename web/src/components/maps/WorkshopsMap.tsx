"use client";

import React, { useCallback, useEffect, useRef } from "react";
import L from "leaflet";
import { Maximize2 } from "lucide-react";
import type { Locale } from "@/types/api";
import {
  OCTOBER_ZAYED_BOUNDS,
  OCTOBER_ZAYED_CENTER,
  isInsideServiceZone,
  type WorkshopViewModel,
} from "@/data/workshops";

interface WorkshopsMapProps {
  workshops: WorkshopViewModel[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  locale: Locale;
  userCoords?: { lat: number; lng: number } | null;
  searchRadiusKm?: number | null;
  onMapClick?: (coords: { lat: number; lng: number }) => void;
  zoom?: number;
  interactive?: boolean;
  /** Optional key that changes when a parent tab reveals the map container */
  viewKey?: string;
  coverageLabel?: string;
  resetLabel?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildMarkerIcon(rating: number, isSelected: boolean): L.DivIcon {
  const bg = isSelected ? "#B51219" : "#141418";
  const border = isSelected ? "#FEFEFE" : "rgba(255,255,255,0.3)";
  const shadow = isSelected
    ? "0 0 0 4px rgba(181,18,25,0.35), 0 10px 24px rgba(0,0,0,0.65)"
    : "0 6px 16px rgba(0,0,0,0.55)";
  const scale = isSelected ? "scale(1.08)" : "scale(1)";

  return L.divIcon({
    className: "karkit-map-pin",
    iconSize: [58, 30],
    iconAnchor: [29, 15],
    html: `
      <div style="
        display:inline-flex;
        align-items:center;
        justify-content:center;
        gap:4px;
        height:30px;
        padding:0 10px;
        border-radius:6px;
        background:${bg};
        border:1.5px solid ${border};
        color:#FEFEFE;
        font-size:12px;
        font-weight:700;
        box-shadow:${shadow};
        transform:${scale};
        transition:transform 160ms ease, background-color 160ms ease;
        white-space:nowrap;
        cursor:pointer;
      ">
        <span style="color:#F5B82E;font-size:11px;line-height:1;">★</span>
        <span>${rating > 0 ? rating.toFixed(1) : "New"}</span>
      </div>
    `,
  });
}

function buildUserIcon(): L.DivIcon {
  return L.divIcon({
    className: "karkit-map-pin",
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: `
      <div style="
        width:18px;
        height:18px;
        border-radius:9999px;
        background:#FEFEFE;
        border:4px solid #D91C24;
        box-shadow:0 0 0 8px rgba(217,28,36,0.28);
      "></div>
    `,
  });
}

function isContainerVisible(el: HTMLDivElement | null): boolean {
  return Boolean(el && el.clientWidth > 20 && el.clientHeight > 20);
}

export default function WorkshopsMap({
  workshops,
  selectedId,
  onSelect,
  locale,
  userCoords = null,
  searchRadiusKm = null,
  onMapClick,
  zoom = 12,
  interactive = true,
  viewKey = "default",
  coverageLabel,
  resetLabel,
}: WorkshopsMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const onMapClickRef = useRef(onMapClick);
  const lastFittedKeyRef = useRef<string>("");
  const userHasSelectedRef = useRef<boolean>(false);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  const fitVisibleWorkshops = useCallback(
    (animate = true) => {
      const map = mapRef.current;
      const container = containerRef.current;
      if (!map || !isContainerVisible(container)) return;

      map.invalidateSize({ animate: false });

      if (radiusCircleRef.current && userCoords && isInsideServiceZone(userCoords.lat, userCoords.lng)) {
        const circleBounds = radiusCircleRef.current.getBounds();
        if (circleBounds.isValid()) {
          map.fitBounds(circleBounds, {
            paddingTopLeft: [40, 68],
            paddingBottomRight: [40, 40],
            maxZoom: 14,
            animate,
          });
          return;
        }
      }

      const valid = workshops.filter((w) => isInsideServiceZone(w.latitude, w.longitude));

      if (valid.length > 1) {
        const bounds = L.latLngBounds(
          valid.map((w) => [w.latitude, w.longitude] as [number, number])
        );
        if (bounds.isValid()) {
          map.fitBounds(bounds, {
            paddingTopLeft: [44, 72],
            paddingBottomRight: [44, 44],
            maxZoom: 13,
            animate,
          });
        }
      } else if (valid.length === 1) {
        map.setView([valid[0].latitude, valid[0].longitude], 14, { animate });
      } else {
        const zoneBounds = L.latLngBounds(
          OCTOBER_ZAYED_BOUNDS[0],
          OCTOBER_ZAYED_BOUNDS[1]
        );
        map.fitBounds(zoneBounds, { padding: [24, 24], animate });
      }
    },
    [workshops, userCoords]
  );

  // Initialize Leaflet map once, strictly bounded to 6th of October & Sheikh Zayed
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const zoneBounds = L.latLngBounds(
      OCTOBER_ZAYED_BOUNDS[0],
      OCTOBER_ZAYED_BOUNDS[1]
    );

    const initialCenter: [number, number] =
      workshops.length === 1 && isInsideServiceZone(workshops[0].latitude, workshops[0].longitude)
        ? [workshops[0].latitude, workshops[0].longitude]
        : OCTOBER_ZAYED_CENTER;

    const map = L.map(container, {
      center: initialCenter,
      zoom,
      minZoom: 11,
      maxZoom: 18,
      maxBounds: zoneBounds,
      maxBoundsViscosity: 0.9,
      zoomControl: interactive,
      scrollWheelZoom: interactive,
      attributionControl: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    if (interactive) {
      map.on("click", (ev: L.LeafletMouseEvent) => {
        if (onMapClickRef.current) {
          onMapClickRef.current({ lat: ev.latlng.lat, lng: ev.latlng.lng });
        }
      });
    }

    mapRef.current = map;

    const observer = new ResizeObserver(() => {
      if (isContainerVisible(container) && mapRef.current) {
        mapRef.current.invalidateSize({ animate: false });
      }
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      lastFittedKeyRef.current = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync user breakdown location pin + PostGIS search radius circle
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }
    if (radiusCircleRef.current) {
      radiusCircleRef.current.remove();
      radiusCircleRef.current = null;
    }

    if (userCoords && isInsideServiceZone(userCoords.lat, userCoords.lng)) {
      if (searchRadiusKm && searchRadiusKm > 0) {
        radiusCircleRef.current = L.circle([userCoords.lat, userCoords.lng], {
          radius: searchRadiusKm * 1000,
          color: "#D91C24",
          weight: 1.5,
          opacity: 0.75,
          fillColor: "#B51219",
          fillOpacity: 0.12,
          dashArray: "6 6",
        }).addTo(map);
      }

      userMarkerRef.current = L.marker([userCoords.lat, userCoords.lng], {
        icon: buildUserIcon(),
        zIndexOffset: 900,
      }).addTo(map);

      if (isContainerVisible(containerRef.current) && radiusCircleRef.current) {
        const bounds = radiusCircleRef.current.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, {
            paddingTopLeft: [40, 68],
            paddingBottomRight: [40, 40],
            maxZoom: 14,
            animate: true,
          });
        }
      }
    }
  }, [userCoords, searchRadiusKm]);

  // Sync workshop markers and fit bounds safely
  useEffect(() => {
    const map = mapRef.current;
    const container = containerRef.current;
    if (!map) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    const validWorkshops = workshops.filter((w) =>
      isInsideServiceZone(w.latitude, w.longitude)
    );

    validWorkshops.forEach((w) => {
      const isSelected = w.id === selectedId;
      const marker = L.marker([w.latitude, w.longitude], {
        icon: buildMarkerIcon(w.averageRating, isSelected),
        zIndexOffset: isSelected ? 600 : 100,
      }).addTo(map);

      const title = escapeHtml(w.name);
      const area = escapeHtml(w.address);
      const distText =
        typeof w.distanceKm === "number"
          ? ` · ${w.distanceKm} ${locale === "ar" ? "كم" : "km"}`
          : "";
      const ctaLabel = locale === "ar" ? "التفاصيل والحجز" : "Details & book";
      const dir = locale === "ar" ? "rtl" : "ltr";

      marker.bindPopup(
        `<div dir="${dir}" style="min-width:195px;padding:2px 0;">
          <div style="font-weight:700;font-size:13px;color:#FEFEFE;margin-bottom:4px;">${title}</div>
          <div style="font-size:11px;color:#9E9EA8;margin-bottom:8px;">${area}${distText}</div>
          <a href="/workshops/${encodeURIComponent(w.id)}" style="
            display:inline-block;
            background:#B51219;
            color:#FEFEFE;
            text-decoration:none;
            font-size:11px;
            font-weight:700;
            padding:5px 10px;
            border-radius:6px;
          ">${ctaLabel}</a>
        </div>`,
        { closeButton: true, offset: [0, -8] }
      );

      marker.on("click", () => {
        userHasSelectedRef.current = true;
        onSelect(w.id);
      });

      markersRef.current.set(w.id, marker);
    });

    const listKey = `${validWorkshops.map((w) => w.id).join(",")}|${viewKey}|${
      userCoords ? `${userCoords.lat.toFixed(3)},${userCoords.lng.toFixed(3)}` : "all"
    }`;
    if (isContainerVisible(container) && listKey !== lastFittedKeyRef.current) {
      fitVisibleWorkshops(false);
      lastFittedKeyRef.current = listKey;
    }
  }, [workshops, selectedId, locale, onSelect, viewKey, userCoords, fitVisibleWorkshops]);

  // Smoothly pan to selected workshop only when user explicitly selects and container is visible
  useEffect(() => {
    const map = mapRef.current;
    const container = containerRef.current;
    if (!map || !selectedId || !isContainerVisible(container)) return;
    if (!userHasSelectedRef.current) return;

    const target = workshops.find((w) => w.id === selectedId);
    if (!target || !isInsideServiceZone(target.latitude, target.longitude)) {
      return;
    }

    map.panTo([target.latitude, target.longitude], { animate: true, duration: 0.45 });
  }, [selectedId, workshops, viewKey]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      userHasSelectedRef.current = true;
    }, 600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="relative h-full w-full" style={{ backgroundColor: "#0B0B0D" }}>
      <div
        ref={containerRef}
        className="h-full w-full"
        style={{ cursor: onMapClick ? "crosshair" : undefined }}
        aria-label="Interactive PostGIS map restricted to 6th of October and Sheikh Zayed workshops"
      />

      {interactive && (coverageLabel || resetLabel) && (
        <div
          className="pointer-events-none absolute top-3 right-3 z-[400] flex items-center gap-2"
          dir={locale === "ar" ? "rtl" : "ltr"}
        >
          {coverageLabel && (
            <span
              className="pointer-events-auto rounded-[6px] border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#FEFEFE]/90 backdrop-blur-md"
              style={{ backgroundColor: "rgba(11, 11, 13, 0.84)" }}
            >
              {coverageLabel}
            </span>
          )}
          {resetLabel && (
            <button
              type="button"
              onClick={() => fitVisibleWorkshops(true)}
              className="pressable pointer-events-auto inline-flex items-center gap-1.5 rounded-[6px] border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#FEFEFE] backdrop-blur-md hover:border-white/40 cursor-pointer"
              style={{ backgroundColor: "rgba(11, 11, 13, 0.84)" }}
            >
              <Maximize2 className="h-3 w-3" strokeWidth={1.75} />
              <span>{resetLabel}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

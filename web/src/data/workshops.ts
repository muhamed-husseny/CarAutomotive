import type {
  MechanicProfileDto,
  MechanicServiceDto,
  NearbyMechanicDto,
} from "@/types/api";

export type WorkshopAreaId = "october" | "sheikh-zayed";

export interface WorkshopViewModel {
  id: string;
  areaId: WorkshopAreaId;
  name: string;
  address: string;
  phoneNumber: string;
  latitude: number;
  longitude: number;
  averageRating: number;
  totalReviews: number;
  yearsOfExperience: number;
  isAvailable: boolean;
  distanceKm?: number;
  distanceInMeters?: number;
  startingEgp: number;
  category: string;
  categories: string[];
  imagePath: string;
  services: MechanicServiceDto[];
}

const WORKSHOP_IMAGES = [
  "/images/workshops/october-masters.jpg",
  "/images/workshops/october-precision.jpg",
  "/images/workshops/zayed-motorworks.jpg",
  "/images/workshops/juhayna-tires.jpg",
  "/images/workshops/zayed-diagnostics.jpg",
  "/images/workshops/zayed-ac.jpg",
] as const;

const GUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidGuid(value: string): boolean {
  return GUID_REGEX.test(value);
}

export const OCTOBER_ZAYED_CENTER: [number, number] = [30.005, 30.948];

/** Strict hyperlocal service zone: 6th of October City & Sheikh Zayed */
export const OCTOBER_ZAYED_BOUNDS: [[number, number], [number, number]] = [
  [29.88, 30.82], // South-West (Industrial Zone / South October)
  [30.12, 31.06], // North-East (Beverly Hills / North Sheikh Zayed / Smart Village)
];

export function isInsideServiceZone(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  const [[minLat, minLng], [maxLat, maxLng]] = OCTOBER_ZAYED_BOUNDS;
  return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
}

/** Realistic urban drive-time estimate (~32 km/h average in October & Zayed) */
export function estimateDriveMinutes(distanceKm: number): number {
  return Math.max(3, Math.round((distanceKm / 32) * 60));
}

function inferAreaFromAddressOrCoords(address: string, lat: number): WorkshopAreaId {
  const lower = address.toLowerCase();
  if (
    lower.includes("zayed") ||
    lower.includes("زايد") ||
    lower.includes("beverly") ||
    lower.includes("arkan")
  ) {
    return "sheikh-zayed";
  }
  if (
    lower.includes("october") ||
    lower.includes("أكتوبر") ||
    lower.includes("hosary") ||
    lower.includes("juhayna")
  ) {
    return "october";
  }
  return lat >= 30.01 ? "sheikh-zayed" : "october";
}

function inferCategories(services: MechanicServiceDto[], workshopName = ""): string[] {
  const joined = `${workshopName} ${services
    .map((s) => `${s.serviceName} ${s.description ?? ""}`)
    .join(" ")}`.toLowerCase();

  const matched: string[] = [];
  if (joined.includes("brake") || joined.includes("disc") || joined.includes("فرامل")) {
    matched.push("brakes");
  }
  if (
    joined.includes("oil") ||
    joined.includes("periodic") ||
    joined.includes("filter") ||
    joined.includes("timing") ||
    joined.includes("زيت")
  ) {
    matched.push("oil");
  }
  if (
    joined.includes("diag") ||
    joined.includes("obd") ||
    joined.includes("ecu") ||
    joined.includes("كمبيوتر")
  ) {
    matched.push("diagnostics");
  }
  if (
    joined.includes("susp") ||
    joined.includes("alignment") ||
    joined.includes("shock") ||
    joined.includes("tire") ||
    joined.includes("wheel") ||
    joined.includes("عفشة")
  ) {
    matched.push("suspension");
  }
  if (
    joined.includes("batt") ||
    joined.includes("elect") ||
    joined.includes("spark") ||
    joined.includes("alternator") ||
    joined.includes("ignition") ||
    joined.includes("كهرباء")
  ) {
    matched.push("electrical");
  }
  if (
    joined.includes("ac ") ||
    joined.includes(" ac") ||
    joined.includes("freon") ||
    joined.includes("compressor") ||
    joined.includes("cooling") ||
    joined.includes("radiator") ||
    joined.includes("evaporator") ||
    joined.includes("تكييف")
  ) {
    matched.push("ac");
  }
  return matched.length > 0 ? matched : ["all"];
}

function pickWorkshopImage(name: string, index: number): string {
  const lower = name.toLowerCase();
  if (lower.includes("auto ac") || lower.includes("cooling") || /\bac\b/.test(lower)) {
    return "/images/workshops/zayed-ac.jpg";
  }
  if (lower.includes("zayed elite")) return "/images/workshops/october-masters.jpg";
  if (lower.includes("beverly")) return "/images/workshops/october-precision.jpg";
  if (lower.includes("october precision")) return "/images/workshops/zayed-motorworks.jpg";
  if (lower.includes("juhayna") || lower.includes("tire") || lower.includes("roadside")) {
    return "/images/workshops/juhayna-tires.jpg";
  }
  if (lower.includes("japanese") || lower.includes("korean")) {
    return "/images/workshops/zayed-diagnostics.jpg";
  }
  return WORKSHOP_IMAGES[index % WORKSHOP_IMAGES.length];
}

export function mapApiMechanicToViewModel(
  mechanic: MechanicProfileDto | NearbyMechanicDto,
  index: number
): WorkshopViewModel {
  const areaId = inferAreaFromAddressOrCoords(mechanic.address || "", mechanic.latitude);

  const positivePrices = (mechanic.services ?? [])
    .map((s) => s.estimatedPrice)
    .filter((p) => Number.isFinite(p) && p > 0);

  const startingEgp = positivePrices.length > 0 ? Math.min(...positivePrices) : 250;

  const distanceKm =
    "distanceKm" in mechanic && typeof mechanic.distanceKm === "number"
      ? Number(mechanic.distanceKm.toFixed(1))
      : undefined;

  const distanceInMeters =
    "distanceInMeters" in mechanic && typeof mechanic.distanceInMeters === "number"
      ? mechanic.distanceInMeters
      : undefined;

  const categories = inferCategories(mechanic.services ?? [], mechanic.name);

  return {
    id: mechanic.id,
    areaId,
    name: mechanic.name,
    address: mechanic.address || (areaId === "sheikh-zayed" ? "Sheikh Zayed" : "6th of October"),
    phoneNumber: mechanic.phoneNumber || "",
    latitude: mechanic.latitude,
    longitude: mechanic.longitude,
    averageRating: mechanic.averageRating > 0 ? Number(mechanic.averageRating.toFixed(1)) : 0,
    totalReviews: mechanic.totalReviews ?? 0,
    yearsOfExperience: mechanic.yearsOfExperience ?? 0,
    isAvailable: mechanic.isAvailable,
    distanceKm,
    distanceInMeters,
    startingEgp,
    category: categories[0] ?? "all",
    categories,
    imagePath: pickWorkshopImage(mechanic.name, index),
    services: mechanic.services ?? [],
  };
}

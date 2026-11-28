export type Locale = "en" | "ar";

export type UserRole = "User" | "Mechanic" | "Merchant" | "Admin";

/** Mirrors CarAutomotive.Core.DTOs.AppUserDto (camelCase JSON) */
export interface AppUserDto {
  email: string;
  displayName: string;
  token: string;
  refreshToken: string;
}

/** Mirrors CarAutomotive.Core.DTOs.TokenRequestDto */
export interface TokenRequestDto {
  accessToken: string;
  refreshToken: string;
}

/** Mirrors CarAutomotive.Core.Errors.ApiResponse & ApiValidationErrorResponse */
export interface ApiErrorPayload {
  statusCode: number;
  message: string;
  errors?: string[];
}

export interface AuthSession {
  email: string;
  displayName: string;
  token: string;
  refreshToken: string;
  role: UserRole;
}

export interface DemoAccountPreset {
  role: UserRole;
  email: string;
  labelEn: string;
  labelAr: string;
  portalHref: string;
}

export const DEMO_ACCOUNTS: DemoAccountPreset[] = [
  {
    role: "User",
    email: "customer@carautomotive.demo",
    labelEn: "Customer",
    labelAr: "عميل",
    portalHref: "/account",
  },
  {
    role: "Mechanic",
    email: "mechanic@carautomotive.demo",
    labelEn: "Workshop",
    labelAr: "ورشة",
    portalHref: "/partner/workshop",
  },
  {
    role: "Merchant",
    email: "merchant@carautomotive.demo",
    labelEn: "Merchant",
    labelAr: "تاجر قطع",
    portalHref: "/partner/merchant",
  },
  {
    role: "Admin",
    email: "admin@carautomotive.demo",
    labelEn: "Admin",
    labelAr: "أدمن",
    portalHref: "/admin",
  },
];

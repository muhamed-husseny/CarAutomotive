export type Locale = "en" | "ar";

export type UserRole = "User" | "Mechanic" | "Merchant" | "Admin";
export type RegisterRole = "User" | "Mechanic" | "Merchant";

/** Mirrors CarAutomotive.Core.DTOs.LoginDto */
export interface LoginDto {
  email: string;
  password: string;
}

/** Mirrors CarAutomotive.Core.DTOs.RegisterDto */
export interface RegisterDto {
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  password: string;
  phoneNumber: string;
  role: RegisterRole;
  businessName?: string;
  commercialRegister?: string;
}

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

/** Mirrors CarAutomotive.Core.DTOs.ForgotPasswordDto */
export interface ForgotPasswordDto {
  email: string;
}

/** Mirrors CarAutomotive.API.Controllers.AccountController.ForgotPassword response */
export type ForgotPasswordResponse =
  | {
      email: string;
      token: string;
    }
  | string;

/** Mirrors CarAutomotive.Core.DTOs.ResetPasswordDto */
export interface ResetPasswordDto {
  email: string;
  token: string;
  newPassword: string;
}

/** Mirrors CarAutomotive.Core.Dtos.VehicleDto */
export interface VehicleDto {
  id: string;
  make: string;
  model: string;
  year: number;
  plateCode?: string | null;
  plateNumber?: string | null;
  mileage: number;
  fuelType?: string | null;
  color?: string | null;
  status: string;
  vin?: string | null;
  images: string[];
}

/** Mirrors CarAutomotive.Core.Dtos.CreateVehicleDto */
export interface CreateVehicleDto {
  make: string;
  model: string;
  year: number;
  plateCode?: string;
  plateNumber?: string;
  mileage: number;
  fuelType?: string;
  color?: string;
  vin?: string;
  images: string[];
  imageUrl?: string;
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
    portalHref: "/garage",
  },
  {
    role: "Mechanic",
    email: "mechanic@carautomotive.demo",
    labelEn: "Workshop",
    labelAr: "ورشة صيانة",
    portalHref: "/mechanic",
  },
  {
    role: "Merchant",
    email: "merchant@carautomotive.demo",
    labelEn: "Parts Merchant",
    labelAr: "تاجر قطع غيار",
    portalHref: "/merchant",
  },
  {
    role: "Admin",
    email: "admin@carautomotive.demo",
    labelEn: "Admin",
    labelAr: "إدارة المنصة",
    portalHref: "/admin",
  },
];

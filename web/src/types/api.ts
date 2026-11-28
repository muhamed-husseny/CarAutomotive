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

/** Mirrors CarAutomotive.Core.DTOs.MechanicDtos.MechanicServiceDto */
export interface MechanicServiceDto {
  id: number;
  serviceName: string;
  description?: string | null;
  estimatedPrice: number;
}

/** Mirrors CarAutomotive.Core.DTOs.MechanicDtos.MechanicProfileDto */
export interface MechanicProfileDto {
  id: string;
  name: string;
  phoneNumber: string;
  address: string;
  latitude: number;
  longitude: number;
  averageRating: number;
  totalReviews: number;
  yearsOfExperience: number;
  isAvailable: boolean;
  services: MechanicServiceDto[];
}

/** Mirrors CarAutomotive.Core.DTOs.MechanicDtos.NearbyMechanicDto */
export interface NearbyMechanicDto extends MechanicProfileDto {
  distanceInMeters: number;
  distanceKm: number;
}

/** Mirrors CarAutomotive.Core.DTOs.AppointmentsDto.CreateAppointmentDto */
export interface CreateAppointmentDto {
  mechanicId: string;
  appointmentDate: string;
  notes: string;
}

/** Mirrors CarAutomotive.Core.DTOs.AppointmentsDto.AppointmentDto */
export interface AppointmentDto {
  id: number;
  mechanicId: string;
  mechanicName: string;
  userName: string;
  appointmentDate: string;
  notes: string;
  status: string;
}

/** Mirrors CarAutomotive.Core.DTOs.ReviewsDto.ReviewDto */
export interface ReviewDto {
  id: number;
  clientName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

/** Mirrors CarAutomotive.Core.DTOs.ReviewsDto.CreateReviewDto */
export interface CreateReviewDto {
  mechanicId: string;
  rating: number;
  comment: string;
}

/** Mirrors CarAutomotive.Application.Dtos.CompatibilityDto */
export interface CompatibilityDto {
  make: string;
  model: string;
  year: number;
}

/** Mirrors CarAutomotive.Application.Dtos.ProductDto */
export interface ProductDto {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  stockCount: number;
  createdDate: string;
  categoryId: number;
  categoryName: string;
  brandId: number;
  brandName: string;
  isCompatible: boolean;
  productImages: string[];
  compatibilities: CompatibilityDto[];
}

/** Mirrors CarAutomotive.Application.Helpers.Pagination<T> */
export interface PaginationResponse<T> {
  pageIndex: number;
  pageSize: number;
  count: number;
  data: T[];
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

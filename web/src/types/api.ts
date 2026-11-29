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

/** Mirrors CarAutomotive.Application.Dtos.BrandDto */
export interface BrandDto {
  id: number;
  name: string;
}

/** Mirrors CarAutomotive.Application.Dtos.CategoryDto */
export interface CategoryDto {
  id: number;
  name: string;
  description?: string | null;
}

/** Mirrors CarAutomotive.Core.DTOs.FitmentCheckRequestDto */
export interface FitmentCheckRequestDto {
  productId: string;
  vehicle: {
    make: string;
    model: string;
    year: number;
    vin?: string;
    outerDiameterMM?: number;
  };
}

/** Mirrors CarAutomotive.Core.DTOs.FitmentResultDto */
export interface FitmentResultDto {
  isCompatible: boolean;
  confidenceScore: number;
  matchedBy: string;
  details: {
    vinMatched: boolean;
    makeTagMatched: boolean;
    metricToleranceCheck: string;
    reason?: string | null;
  };
}

/** Mirrors CarAutomotive.Application.Dtos.Cart.CartItemDto */
export interface CartItemDto {
  productId: string;
  productName: string;
  imageUrl?: string | null;
  price: number;
  categoryName: string;
  quantity: number;
  totalPrice: number;
}

/** Mirrors CarAutomotive.Application.Dtos.Cart.CartDto */
export interface CartDto {
  id: string;
  items: CartItemDto[];
  totalQuantity: number;
  totalPrice: number;
}

/** Mirrors CarAutomotive.Application.Dtos.AddToCartDto */
export interface AddToCartDto {
  productId: string;
  quantity: number;
}

/** Mirrors CarAutomotive.Application.Dtos.Cart.UpdateCartItemDto */
export interface UpdateCartItemDto {
  productId: string;
  newQuantity: number;
}

export type OrderDeliveryType = "DIRECT_DELIVERY" | "WORKSHOP_INSTALLATION";

/** Mirrors CarAutomotive.Core.DTOs.OrderShippingAddressDto */
export interface OrderShippingAddressDto {
  street: string;
  city: string;
  governorate: string;
  fullName?: string;
  phoneNumber?: string;
}

/** Mirrors CarAutomotive.Core.DTOs.CreateOrderDto */
export interface CreateOrderDto {
  deliveryType: OrderDeliveryType;
  partnerWorkshopId?: string;
  scheduledInstallationTime?: string;
  shippingAddress?: OrderShippingAddressDto;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

/** Mirrors CarAutomotive.Core.DTOs.OrderItemResponseDto */
export interface OrderItemResponseDto {
  productId: string;
  productName: string;
  imageUrl?: string | null;
  unitPriceEGP: number;
  quantity: number;
  totalPriceEGP: number;
}

/** Mirrors CarAutomotive.Core.DTOs.OrderResponseDto */
export interface OrderResponseDto {
  orderId: string;
  orderNumber: string;
  fulfillmentStatus: string;
  subtotalEGP: number;
  deliveryFeeEGP: number;
  platformFeeEGP: number;
  totalAmountEGP: number;
  createdAt: string;
  deliveryType: string;
  partnerWorkshopId?: string | null;
  scheduledInstallationTime?: string | null;
  items: OrderItemResponseDto[];
}

/** Mirrors CarAutomotive.Core.DTOs.PaymentIntentResponseDto */
export interface PaymentIntentResponseDto {
  clientSecret: string;
  paymentIntentId: string;
}

/** Mirrors PaymentsController.ConfirmTestPayment response */
export interface ConfirmTestPaymentResponse {
  orderId: string;
  paymentIntentId: string;
  status: string;
  fulfillmentStatus: string;
}

/** Mirrors CarAutomotive.Core.DTOs.InvoicePartDto */
export interface InvoicePartDto {
  name: string;
  price: number;
}

/** Mirrors CarAutomotive.Core.DTOs.InvoiceSummaryDto */
export interface InvoiceSummaryDto {
  id: string;
  laborTotalEgp: number;
  partsTotalEgp: number;
  totalAmountEgp: number;
  isPaid: boolean;
  parts: InvoicePartDto[];
}

/** Mirrors CarAutomotive.Core.DTOs.MechanicBookingDto */
export interface MechanicBookingDto {
  id: string;
  clientUserId: string;
  clientName: string;
  vehicle: string;
  serviceType: string;
  scheduledAt: string;
  status: string;
  invoice?: InvoiceSummaryDto | null;
}

/** Mirrors CarAutomotive.Core.DTOs.UpdateBookingStatusDto */
export interface UpdateBookingStatusDto {
  status: string;
}

/** Mirrors CarAutomotive.Core.DTOs.CreateInvoiceDto */
export interface CreateInvoiceDto {
  laborTotal: number;
  parts: InvoicePartDto[];
  isPaid: boolean;
}

/** Mirrors CarAutomotive.Core.DTOs.MerchantOrderItemDto */
export interface MerchantOrderItemDto {
  productId: string;
  productName: string;
  imageUrl?: string | null;
  unitPriceEGP: number;
  quantity: number;
  totalPriceEGP: number;
}

/** Mirrors CarAutomotive.Core.DTOs.MerchantOrderDto */
export interface MerchantOrderDto {
  orderId: string;
  orderNumber: string;
  fulfillmentStatus: string;
  createdAt: string;
  deliveryType: string;
  partnerWorkshopId?: string | null;
  scheduledInstallationTime?: string | null;
  merchantPayoutEGP: number;
  shippingAddress?: OrderShippingAddressDto | null;
  items: MerchantOrderItemDto[];
}

/** Mirrors CarAutomotive.Core.DTOs.UpdateFulfillmentStatusDto */
export interface UpdateFulfillmentStatusDto {
  fulfillmentStatus: string;
}

/** Mirrors CarAutomotive.Core.DTOs.AdminDtos.UserDirectoryDto */
export interface UserDirectoryDto {
  accountId: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  role: string;
  status: string;
  businessName?: string | null;
}

/** Mirrors CarAutomotive.Application.Dtos.CreateProductDto & UpdateProductDto */
export interface UpsertProductDto {
  name: string;
  description?: string;
  price: number;
  stockCount: number;
  categoryId: number;
  brandId: number;
  imageUrls: string[];
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
}

export interface CreateBrandDto {
  name: string;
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

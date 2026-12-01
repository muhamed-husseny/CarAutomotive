# Karkit — CarAutomotive Full-Stack Platform

[![Karkit Full-Stack CI](https://github.com/muhamed-husseny/CarAutomotive/actions/workflows/ci.yml/badge.svg)](https://github.com/muhamed-husseny/CarAutomotive/actions/workflows/ci.yml)

**Live Demo:** [https://karkit-ruddy.vercel.app](https://karkit-ruddy.vercel.app) · **Live API (Swagger):** [https://karkit.runasp.net/swagger](https://karkit.runasp.net/swagger) · **Health:** [https://karkit.runasp.net/health](https://karkit.runasp.net/health)

A production-ready full-stack hyperlocal automotive platform built for **6th of October City & Sheikh Zayed** — combining a **.NET 8 Onion Architecture API** (PostgreSQL/PostGIS, Redis + L1 fallback, Stripe split-ledger payments) with a **bilingual Arabic (RTL) / English (LTR) Next.js 16 web application** featuring live roadside workshop discovery, guaranteed vehicle fitment checks, optimistic cart & card checkout, and role-based partner dashboards.

<img width="1821" height="871" alt="Karkit CarAutomotive Platform" src="https://github.com/user-attachments/assets/edb5a641-110b-4e40-911b-73d4c430c7ad" />

---

## System Architecture

```mermaid
flowchart LR
  Web["Next.js 16 Web App (AR RTL / EN LTR)\nLeaflet Map · SWR Cache · Optimistic Cart"]
  API[".NET 8 Web API (/api/v1)\nJWT RBAC · Rate Limiter · OutputCache"]
  DB[("PostgreSQL + PostGIS\nWorkshops · Orders · Fitment · Ledger")]
  Redis[("Redis + L1 Memory Fallback\nResponse Cache & Shopping Cart")]
  Stripe["Stripe Payments\nPaymentIntents · 15% / 85% Ledger Split"]

  Web <-->|"REST JSON + Bearer JWT"| API
  API <--> DB
  API <--> Redis
  API <--> Stripe
```

---

## Core Capabilities

### Customer & Roadside Experience (`/`, `/workshops`, `/parts`, `/checkout`, `/garage`)
- **Hyperlocal PostGIS Workshops Map (`/workshops`):** Interactive dark OpenStreetMap Leaflet map locked strictly to **6th of October & Sheikh Zayed**, live GPS + Drop-Pin breakdown search (`GET /api/v1/mechanics/search-nearby`), distance + ETA calculation, and multi-specialty filtering (`Brakes`, `Oil & Filters`, `OBD Diagnostics`, `Suspension`, `Electrical`, `AC & Cooling`).
- **Workshop Profile, Live Booking & Reviews (`/workshops/[id]`):** Live service menu, mini map, conflict-validated appointment booking (`POST /api/v1/appointments`), and verified customer reviews (`GET/POST /api/v1/reviews`).
- **Spare Parts Marketplace & 2-Stage Fitment Engine (`/parts`, `/parts/[id]`):** Live catalog filtering/sorting, active garage vehicle matching, and interactive compatibility verification (`POST /api/v1/products/fitment-check`) enforcing VIN + `Compatibilities` matrix checks.
- **Optimistic Shopping Cart & Dual-Mode Checkout (`/checkout`):** Live cart drawer wired to `CartController` with optimistic UI + automatic rollback, supporting both **Direct Delivery (October & Zayed)** and **Ship to Partner Workshop + Installation**, backed by `OrdersController` + `PaymentsController` (Stripe `PaymentIntent` + `15%` platform / `85%` merchant `WalletLedger` split).
- **My Garage (`/garage`):** Unified customer hub for **My Vehicles** (`GET/POST /api/v1/vehicles`), **My Bookings**, and **My Orders** (with live order cancellation).

### Role-Based Partner & Admin Portals (Defense-in-Depth RBAC)
- **Workshop Portal (`/mechanic`):** Live booking lifecycle management (`PENDING` → `CONFIRMED` → `UNDER_REPAIR` → `READY_FOR_PICKUP` → `COMPLETED`) and itemized digital repair invoicing (`POST /api/v1/mechanic/bookings/{id}/invoice`).
- **Merchant Portal (`/merchant`):** Live order fulfillment pipeline (`PROCESSING` → `DISPATCHED` → `AT_WORKSHOP` → `DELIVERED`), shipping & partner workshop details, and real-time **85% net payout** reporting.
- **Admin Dashboard (`/admin`):** Paginated Users Directory (`GET /api/v1/admin/users-directory`), full Spare Parts / Categories / Brands catalog CRUD, and administrator onboarding (`POST /api/v1/account/register-admin`).

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | .NET 8, ASP.NET Core Web API, Onion Architecture, EF Core, Npgsql + NetTopologySuite (PostGIS), ASP.NET Identity + JWT Refresh Tokens, FluentValidation, AutoMapper, Output Caching, Hybrid Redis + L1 Memory Cache |
| **Frontend** | Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript, Tailwind CSS v4, Leaflet + OpenStreetMap, Custom SWR `apiClient` + Optimistic Cart Context, Bilingual AR (RTL) / EN (LTR) |
| **Payments & Storage** | Stripe `PaymentIntent` & Webhook Signature Verification, Supabase Storage |
| **Testing & CI/CD** | xUnit + Moq (Unit, Integration, API Contract, RBAC/IDOR Security, Seeder Idempotency), ESLint + TypeScript + Next.js Production Build, GitHub Actions Dual-Job CI, Hardened Non-Root Docker |

---

## Project Structure

```text
CarAutomotive/
├── .github/workflows/ci.yml       # Parallel Backend (.NET 8 + Docker) & Web (Lint + Build) CI
├── src/
│   ├── CarAutomotive.Core         # Entities, enums, interfaces, specifications, DTOs
│   ├── CarAutomotive.Application  # Application services, DTOs, AutoMapper, FluentValidation
│   ├── CarAutomotive.Infrastructure # EF Core, PostGIS, Redis/L1 cache, Stripe, DemoDataSeeder
│   └── CarAutomotive.API          # Versioned /api/v1 controllers, JWT RBAC, middleware, Swagger
├── tests/
│   └── CarAutomotive.Tests        # xUnit + Moq automated test suite
├── web/                           # Next.js 16 bilingual web frontend (Karkit)
│   ├── public/images/             # Curated real photography (Hero, 6 workshops, 6 parts)
│   └── src/
│       ├── app/                   # /, /workshops, /parts, /checkout, /garage, /mechanic, /merchant, /admin
│       ├── components/            # Navbar, CartDrawer, WorkshopsMap, RoleGuard, KarkitLogo
│       ├── context/               # AuthContext, GarageContext, CartContext, LanguageContext
│       └── lib/                   # apiClient (SWR + token refresh mutex), i18n dictionaries
├── Dockerfile
└── docker-compose.yml
```

---

## API Overview (`/api/v1`)

| Domain | Base Route | Highlights |
| --- | --- | --- |
| **Auth & Accounts** | `/api/v1/account` | Register (`User`/`Mechanic`/`Merchant`), Login, Refresh Token, Forgot/Reset Password, `register-admin` |
| **Products & Fitment** | `/api/v1/products` | Filtering/sorting/pagination, hybrid L1/Redis caching, `POST /fitment-check`, Admin CRUD |
| **My Garage (Vehicles)** | `/api/v1/vehicles` | Customer garage management (`GET`, `POST`) |
| **Workshops Map** | `/api/v1/mechanics` | PostGIS `search-nearby`, `city/{city}`, `OutputCache`, services & ratings |
| **Appointments & Reviews** | `/api/v1/appointments`, `/api/v1/reviews` | Conflict-validated bookings with IDOR protection, verified workshop reviews |
| **Mechanic Portal** | `/api/v1/mechanic/bookings` | `[Authorize(Roles = "Mechanic")]` status transitions & itemized digital invoicing |
| **Orders & Cart** | `/api/v1/orders`, `/api/v1/cart` | Direct delivery & workshop installation orders, cancellation, Redis + L1 cart |
| **Merchant Portal** | `/api/v1/merchant/orders` | `[Authorize(Roles = "Merchant")]` fulfillment transitions & 85% net payout calculation |
| **Payments** | `/api/v1/payments` | Stripe `PaymentIntent`, split-ledger settlement (`15%` / `85%`), webhook handling |
| **Admin & Health** | `/api/v1/admin`, `/health` | Paginated users directory & PostgreSQL health check |

---

## Local Development, Testing & Docker

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 20+ / 22+](https://nodejs.org/)
- Docker Desktop (optional, for containerized runs)
- Local `.env` (never committed) with `ConnectionStrings__DefaultConnection`, `ConnectionStrings__Redis`, `Token__Key`, `Token__Issuer`, `Token__Audience`, `StripeSettings__SecretKey`, `Supabase__Url`, `Supabase__Key`, `Cors__AllowedOrigins__0`.

### 1. Run Backend API (with Idempotent Demo Seed)
```bash
dotnet run --project src/CarAutomotive.API -- --seed-demo
# API runs on http://localhost:5050 (Swagger UI at /swagger)
```

### 2. Run Web Frontend (`Karkit`)
```bash
cd web
npm install
npm run build && npm run start   # or `npm run dev` during active development
# Web app runs on http://localhost:3000
```

### 3. Run Automated Verification Gates (Offline — No Live Secrets Required)
```bash
# Backend build + xUnit test suite
dotnet restore CarAutomotive.sln
dotnet build CarAutomotive.sln -c Release --no-restore
dotnet test CarAutomotive.sln -c Release --no-build

# Frontend lint + production build
cd web && npm run lint && npm run build
```

### 4. Seeded Demo Accounts (Opt-In `--seed-demo`)
Seeding is **100% idempotent** and populates **6 certified workshops strictly inside 6th of October & Sheikh Zayed**, **6 genuine spare parts** with multi-model fitment matrices, and **4 role accounts** (default password `DemoPass123!`, overridable via `DemoSeed__DefaultPassword`):

| Role | Email | Portal Route |
| --- | --- | --- |
| **Customer** | `customer@carautomotive.demo` | `/garage`, `/workshops`, `/parts`, `/checkout` |
| **Mechanic** | `mechanic@carautomotive.demo` | `/mechanic` (Zayed Elite Motorworks) |
| **Merchant** | `merchant@carautomotive.demo` | `/merchant` (Orders & 85% Net Payouts) |
| **Admin** | `admin@carautomotive.demo` | `/admin` (Users Directory, Catalog & Admins) |

### 5. Run Backend with Docker (Non-Root Hardened Container)
```bash
docker build -t carautomotive-api:v1 .
docker compose up --build
```
The containerized API listens on `http://localhost:8080` (health check at `/health`).

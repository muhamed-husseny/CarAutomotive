# Karkit — Automotive Workshops & Spare Parts Platform

[![Karkit Full-Stack CI](https://github.com/muhamed-husseny/CarAutomotive/actions/workflows/ci.yml/badge.svg)](https://github.com/muhamed-husseny/CarAutomotive/actions/workflows/ci.yml)

**Live App:** [karkit-ruddy.vercel.app](https://karkit-ruddy.vercel.app) · **API Docs:** [karkit.runasp.net/swagger](https://karkit.runasp.net/swagger)

Karkit helps car owners in **6th of October & Sheikh Zayed** find nearby certified workshops, book maintenance appointments, and buy genuine spare parts guaranteed to fit their car — all in Arabic and English.

---

## What It Does

- **For Drivers:** Locate the nearest workshop on an interactive map when your car breaks down, book appointments, save your cars in *My Garage*, verify spare-part fitment before buying, and order parts for home delivery or direct workshop installation.
- **For Workshops (`/mechanic`):** Manage incoming customer bookings, update repair status in real time, and issue digital repair invoices.
- **For Spare Parts Merchants (`/merchant`):** Track customer orders, update shipping status, and monitor net earnings (`85%` payout after platform commission).
- **For Admins (`/admin`):** Manage platform accounts, spare parts catalog, categories, brands, and admin roles.

---

## Try It Live

Use any of the accounts below on [karkit-ruddy.vercel.app/login](https://karkit-ruddy.vercel.app/login) (Password: `DemoPass123!`):

| Role | Email | Portal |
| --- | --- | --- |
| **Driver** | `customer@carautomotive.demo` | `/garage`, `/workshops`, `/parts`, `/checkout` |
| **Workshop** | `mechanic@carautomotive.demo` | `/mechanic` |
| **Merchant** | `merchant@carautomotive.demo` | `/merchant` |
| **Admin** | `admin@carautomotive.demo` | `/admin` |

---

## Architecture & Tech Stack

```mermaid
flowchart LR
  Web["Next.js 16 Web App (AR / EN)"]
  API[".NET 8 REST API (/api/v1)"]
  DB[("PostgreSQL + PostGIS")]
  Cache[("Redis + L1 Fallback")]
  Stripe["Stripe Payments"]

  Web <-->|"HTTPS JSON + JWT"| API
  API <--> DB
  API <--> Cache
  API <--> Stripe
```

| Layer | Stack |
| --- | --- |
| **Backend** | .NET 8 (Onion Architecture), EF Core, PostgreSQL + PostGIS, JWT RBAC, Redis + L1 Cache, Stripe |
| **Frontend** | Next.js 16, React 19, TypeScript, Tailwind CSS v4, Leaflet Maps, Bilingual AR (RTL) / EN (LTR) |
| **Quality & Deploy** | 33 xUnit Tests, ESLint, GitHub Actions CI, Docker, Vercel (Web), MonsterASP.NET (API), Supabase (DB) |

---

## Run Locally

### Backend (`.NET 8`)
```bash
dotnet restore CarAutomotive.sln
dotnet test CarAutomotive.sln -c Release
dotnet run --project src/CarAutomotive.API -- --seed-demo
# Runs on http://localhost:5050 (Swagger at /swagger)
```

### Frontend (`Next.js 16`)
```bash
cd web
npm install
npm run lint && npm run build && npm run start
# Runs on http://localhost:3000
```

### Docker
```bash
docker compose up --build
```

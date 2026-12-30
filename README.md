# FORTUNER MOTORS — Luxury Automotive Showroom

Production-grade full-stack luxury SUV showroom platform built with **Next.js 15, React 19, TypeScript, Tailwind CSS, Three.js, Django REST Framework, and MySQL 8.0**.

## Design System
- **Midnight Black:** `#050608`
- **Electric Cobalt Blue:** `#0047FF`
- **Acid Lime:** `#C6FF00`
- **Typography:** Syne (display), Plus Jakarta Sans (body), JetBrains Mono (telemetry & pricing)

## Verified Vehicle Portfolio
- **Land Rover Defender (L663)** — Flagship homepage with interactive Three.js 3D/360° studio, cockpit view, paint & accessory pack customization, Indian ex-showroom pricing (`₹99.00 Lakh – ₹2.62 Crore`), EMI calculator, and competitor benchmarks (Jeep Wrangler & Mercedes-Benz G-Class).
- **Toyota Fortuner Legender** (`₹43.35 Lakh – ₹48.77 Lakh`)
- **Toyota Fortuner Gen 2 Facelift (2021–Present)** (`₹35.11 Lakh – ₹50.97 Lakh` incl. GR-S)
- **Toyota Fortuner Gen 2 (2016–2020)** (`₹25.92 Lakh – ₹31.12 Lakh` historical launch)
- **Toyota Fortuner Gen 1 Facelift (2012–2015)** (`₹19.99 Lakh – ₹22.93 Lakh` historical launch)
- **Toyota Fortuner Gen 1 (2009–2011)** (`₹18.45 Lakh – ₹20.99 Lakh` historical launch)

> **Data Integrity:** Zero fabricated offers or pre-owned inventory are seeded. Pre-owned stock and dealership offers are strictly admin-managed via `/admin`. Branches reflect publicly listed Fortune Toyota locations in Telangana & Kerala.

## Dedicated Pages
- `/` — Land Rover Defender 3D/360° Hero, Configurator, Interior Hotspots, EMI Calculator, Competitor Matrix, Fortuner Dynasty
- `/new-cars` & `/new-cars/[slug]` — Search, filter, variant explorer, and specifications
- `/pre-owned` — Certified pre-owned catalog + priority sourcing alert
- `/virtual-showroom` — Full-screen Three.js WebGL 360° studio (Defender & Legender)
- `/compare` — Side-by-side model & generation comparison
- `/services` — Workshop pillars & service bay booking
- `/finance` — Interactive EMI & loan structuring + consultation booking
- `/insurance` — Motor protection & cashless quote request
- `/branches` — Filterable Telangana & Kerala branch directory
- `/about` & `/contact` — Brand philosophy & concierge enquiries
- `/admin` — JWT-authenticated Admin Console (KPIs, Pre-Owned CRUD, Offers CRUD, Bookings/Enquiries management)

## Quick Start (Local Development)

### 1. Backend (Django + MySQL)
```powershell
cd backend
copy .env.example .env
# Edit .env with your MySQL credentials (or set DB_ENGINE=sqlite for quick local test)
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_showroom
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

### 2. Frontend (Next.js + Three.js)
> Requires Node.js 20 LTS or newer.
```powershell
cd frontend
copy .env.local.example .env.local
npm install
npm run dev
```
Open `http://localhost:3000`.

# CareBloom Health — Outpatient Flow & Calm Waiting Platform

**Less Waiting. More Healing.** · *Trusted Outpatient Flow, Designed with Heart.*

**CareBloom Health** is a full-scale multispecialty hospital portal and real-time outpatient (OPD) queue & patient-experience platform built with **React 19, TypeScript, Tailwind CSS, Supabase, and Vercel**.

It unifies hospital appointment booking, specialist discovery, preventive health checkups, nurse vitals triage, doctor cabin routing, waiting-area assistance alerts, voice-enabled lobby TV signage, and **age-adaptive waiting activities** into a single real-time system.

- **Live Deployment:** [https://care-bloom-health.vercel.app](https://care-bloom-health.vercel.app/)
- **Repository:** [https://github.com/mohammadshafaquearif/CareBloom-health](https://github.com/mohammadshafaquearif/CareBloom-health)

> **Note:** CareBloom Health is a clinical workflow prototype intended for demonstration with synthetic data. Do not store sensitive real-world protected health records without full regulatory compliance (HIPAA / DISHA / DPDP).

---

## Why CareBloom Health?

In busy multispecialty hospitals, patients often face three interconnected problems:
1. **Zero Wait Visibility:** Patients repeatedly crowd reception desks asking when their consultation will begin.
2. **Fragmented OPD Handoffs:** Reception, nursing vitals stations, doctor cabins, imaging bays, labs, and pharmacies operate without unified live room routing.
3. **Stressful Waiting Rooms:** Long, idle waits increase patient and caregiver anxiety across all age groups.

**CareBloom Health solves this end-to-end** with live digital OPD tokens, nurse vitals & acuity screening, inter-department transfers, SLA breach monitoring, and calm, age-personalized activities that automatically pause when the doctor calls.

---

## Platform Architecture

```text
React 19 + Vite + TypeScript SPA (Vercel)
  │
  ├─ Public Hospital Portal     (/, /doctors, /specialties, /health-checks)
  ├─ OPD Booking & Kiosk        (/check-in)
  ├─ Patient Auth & History     (/login, /my-visits)       ── Email + Google OAuth
  ├─ Live Patient Companion     (/track/:id)               ── Realtime + Games + SOS Alerts
  ├─ Lobby TV Digital Signage   (/display)                 ── Chime + Voice Announcements
  └─ Protected Staff Command    (/admin, /staff-login)     ── Role-Gated (admin/clinic_staff)
          │
          ▼
      Supabase + Vercel Serverless Backend
        ├─ Postgres Tables: profiles (UHID + family_members), departments, doctors, queue,
        │  queue_clinical, appointments, medical_records, feedback, hospital_settings
        ├─ Row Level Security (RLS) + is_hospital_staff() JWT role guard
        ├─ Atomic RPCs: call_next(), request_assistance(), book_appointment()
        ├─ Auth: Email/Password + Google OAuth + handle_new_user() trigger
        ├─ Realtime: postgres_changes live sync across all connected screens
        └─ Vercel Serverless (/api/ai): Gemini 3.5 Flash Lite triage, lab explainer & ops co-pilot
```

> **Automatic Fallback:** If `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are not configured locally, CareBloom automatically runs in **Local Demo Sync Mode** using `localStorage` + `BroadcastChannel` for instant multi-tab testing.

---

## Key Features & Routes

### 1. Public Multispecialty Hospital Portal
| Route | Page | Capabilities |
|---|---|---|
| `/` | Hospital Homepage | Hero search + **AI Symptom Guide** (recommended specialty, urgency & prep advice), quick care action cards, interactive **Centers of Excellence** explorer with live wait times, featured specialists, preventive packages, and smart OPD preview |
| `/specialties` | Centers of Excellence | 8 specialty departments (*Cardiac, Neuro, Oncology, Orthopaedics, Gynaecology, Diagnostics & Imaging, Pathology Lab, Pharmacy*) with procedures, symptoms, floor details, and live OPD wait counts |
| `/doctors` | Find a Doctor | Searchable specialist directory with qualifications, experience, languages, consultation fees, live queue length, and 1-click booking |
| `/health-checks` | Preventive Packages | *Comprehensive Cardiac Check*, *Executive Full Body*, *Senior Citizen Gold*, and *Women Wellness* packages with instant diagnostic token generation |

### 2. Patient Check-In, Auth & Live Companion
| Route | Page | Capabilities |
|---|---|---|
| `/check-in` | Appointment & OPD Kiosk | Walk-in or Pre-Booked Appointment check-in with live slot availability, optional **AI Symptom Guidance**, specialty & doctor selection, In-Hospital OPD vs Video Consult room, Senior Priority flag, and **English / हिंदी** toggle |
| `/login` | Patient Portal Auth | Email/Password **Sign In & Sign Up** + **Continue with Google** (Supabase OAuth) |
| `/my-visits` | Patient Health Vault | **UHID & Family Profiles** (up to 6 members), full longitudinal **Consultation History** across dates, **Digital e-Prescriptions & Lab Reports** with high/low abnormal flags, printable records, and **Gemini AI Plain-Language Explainer** |
| `/track/:id` | Live OPD Companion | 5-stage clinical journey (`Check-In → Vitals → Queue → Doctor → Complete`), dynamic rolling-average wait estimate, floor/room navigation, printable OPD slip, waiting-area assistance alerts (**Wheelchair / Escort & Water / Feel Unwell**), post-visit CSAT rating, and **Age-Adaptive Wait Activities** |

### 3. Age-Adaptive Wait Care (`AgePlayHub`)
Wait activities adapt automatically to the patient's age group and **pause the moment the doctor calls**:
- **Youth & Students (Under 25 yrs):** *Tic-Tac-Toe vs Computer AI* (`Casual` & `Smart`), *Number Slide (1–8 Puzzle)*, *5-Letter Wellness Word*, *Reflex Speed Test*
- **Adults (25–54 yrs):** *Tic-Tac-Toe vs Computer AI*, *4×4 Mini Sudoku*, *5-Letter Wellness Word*, *Guided Box Breathing*
- **Senior Citizens (55+ yrs — High-Contrast Large Mode):** *Large-Button Tic-Tac-Toe vs Computer*, *Easy Pair Match (No Timer)*, *Calm Breathing (Slow Pace)*

### 4. Hospital Operations & Lobby Signage
| Route | Page | Capabilities |
|---|---|---|
| `/display` | Lobby TV Board | Fullscreen dark signage showing **Now Serving** cards (Token, Room, Floor, Doctor), priority-sorted **Up Next** queue, department counts, scrolling hospital ticker, QR code, and **Web Audio Chime + Web Speech Voice Announcements** |
| `/admin` / `/staff-login` | Hospital Command Center | Role-gated 5-workspace console:<br>1. **Queue & Floor Map:** Live room occupancy grid, SLA breach warnings, Urgent priority toggle, Hold/Recall, Desk Walk-In issuance, and live **Patient Assistance Alerts**.<br>2. **Nurse Vitals Station:** Record `BP`, `Pulse`, `SpO₂`, `Temp`, and `Green/Amber/Red` acuity (`Red` auto-promotes to Urgent).<br>3. **Doctor Cabin Console:** View patient vitals, issue **Digital e-Prescriptions & Lab Reports** directly into the patient's Health Vault, call next patient, complete visit, or 1-click transfer to **Imaging / Lab / Pharmacy**.<br>4. **SLA & Analytics:** **AI Hospital Operations Co-Pilot** (shift staffing/bottleneck brief), department SLA compliance bars, 6-hour inflow chart, age usage breakdown, CSAT ratings, and **CSV Report Export**.<br>5. **Hospital Setup:** White-label hospital name, campus switcher, TV ticker notice, and department/doctor management. |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 3, React Router v7
- **Icons & QR:** `lucide-react`, `qrcode.react`
- **Backend & Auth:** Supabase (`@supabase/supabase-js`) — PostgreSQL, Row Level Security (RLS), Email + Google OAuth, Realtime (`postgres_changes`), PL/pgSQL RPC
- **Deployment:** Vercel (`vercel.json` SPA rewrites)

---

## Local Setup

### 1. Clone & Install
```bash
git clone https://github.com/mohammadshafaquearif/CareBloom-health.git
cd CareBloom-health
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your Supabase project URL and publishable (`anon`) key:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

> **Security:** Never place a Supabase `service_role` or `sb_secret_...` key in client-side `.env` files.

### 3. Run Database Migrations
Open your **Supabase Dashboard → SQL Editor → New query** and run the migrations in order:
1. [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql) — Core hospital tables, RLS, `call_next()` RPC, and Realtime.
2. [`supabase/migrations/002_hardening.sql`](supabase/migrations/002_hardening.sql) — PII separation (`queue_clinical`), `request_assistance()` & `book_appointment()` RPCs, and live slot booking.
3. [`supabase/migrations/003_ehr_and_ai.sql`](supabase/migrations/003_ehr_and_ai.sql) — Patient UHID, family member profiles, and persistent longitudinal `medical_records` (e-Prescriptions & Lab Results).

### 4. Configure Gemini AI (Optional, Server-Side Only)
CareBloom includes a Vercel Serverless endpoint ([`api/ai.ts`](api/ai.ts)) backed by **Gemini 3.5 Flash Lite** for symptom navigation, plain-language lab/prescription explanations, and hospital ops shift briefs.
- Add `GEMINI_API_KEY` in **Vercel Project Settings → Environment Variables** (never prefix with `VITE_`).
- Without `GEMINI_API_KEY` set (including local `npm run dev`), the app gracefully uses deterministic clinical & operational fallback logic.

### 4. Enable Google OAuth (Optional)
1. In **Google Cloud Console**, create an OAuth 2.0 Client ID (`Web application`) with:
   - Authorized JavaScript origins: `http://localhost:5174` (and your production Vercel URL)
   - Authorized redirect URI: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
2. Enable **Google** under **Supabase → Authentication → Providers** and paste your Client ID & Client Secret.
3. Configure **Site URL** and **Redirect URLs** under **Supabase → Authentication → URL Configuration**.

### 5. Promote an Admin / Staff User
After signing up with your account on `/login`, promote it to hospital admin in **Supabase SQL Editor**:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'
where email = 'your-email@example.com'
returning id, email, raw_app_meta_data;
```

Sign out and sign back in at `/staff-login` or `/admin` to access the Hospital Command Center.

### 6. Start Development Server
```bash
npm run dev
```

---

## Production Build & Deployment (Vercel)

```bash
npm run build
```

Deploy via Vercel CLI or GitHub integration with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` configured in **Vercel Project Settings → Environment Variables**. [`vercel.json`](vercel.json) handles client-side route rewrites automatically.

---

## Project Structure

```text
├── api/
│   ├── ai.ts                      # Vercel Serverless Gemini 3.5 Flash Lite endpoint (triage, report explainer, ops brief, concierge)
│   └── health.ts                  # Healthcheck JSON endpoint (/api/health)
├── public/
│   ├── images/                    # Custom photorealistic hospital campus & specialist portraits
│   └── favicon.svg
├── supabase/
│   └── migrations/
│       ├── 001_init.sql           # Postgres tables, triggers, RLS policies, call_next() RPC, Realtime
│       ├── 002_hardening.sql      # PII isolation (queue_clinical), slot booking & guest SOS RPCs
│       └── 003_ehr_and_ai.sql     # UHID, family profiles & longitudinal medical_records table
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── AnalyticsPanel.tsx # SLA, Median/P90/MAE accuracy, Bottleneck Advisory & AI Co-Pilot
│   │   │   ├── DigitalTwinPanel.tsx # Interactive M/M/c Hospital Digital Twin staffing simulator
│   │   │   └── SettingsPanel.tsx  # White-label campus, ticker, departments & doctors setup
│   │   ├── AccessibilityMenu.tsx  # WCAG-inspired large text, high contrast, reduced motion & TTS readout
│   │   ├── AiConcierge.tsx        # Floating bilingual hospital concierge with voice input & guardrails
│   │   ├── games/
│   │   │   ├── AdultGames.tsx     # Tic-Tac-Toe AI, Mini Sudoku, Word Guess, Box Breathing
│   │   │   ├── MiniSudoku.tsx     # 4x4 logic grid puzzle
│   │   │   ├── SeniorGames.tsx    # High-contrast Tic-Tac-Toe, Pair Match & Calm Breathing
│   │   │   ├── SlidingPuzzle.tsx  # 3x3 8-Puzzle number slider
│   │   │   ├── TicTacToe.tsx      # Casual & Smart AI computer opponent
│   │   │   ├── WordGuess.tsx      # 5-letter wellness word game
│   │   │   └── YouthGames.tsx     # Tic-Tac-Toe AI, 8-Puzzle, Word Guess & Reflex test
│   │   ├── AgePlayHub.tsx         # Age-adaptive activity switcher
│   │   ├── HospitalChrome.tsx     # Shared hospital utility strip, navbar & 4-column footer
│   │   ├── Mascot.tsx             # Animated care companion
│   │   ├── Plant.tsx              # Queue-progress growing plant & confetti
│   │   └── ui.tsx                 # Badges, connection pill, language toggle & shared UI
│   ├── lib/
│   │   ├── ai.ts                  # Client AI wrapper calling /api/ai with clinical fallback
│   │   ├── auth.ts                # Email, Google OAuth, session & staff role hooks
│   │   ├── hospitalCatalog.ts     # Specialty details, doctor metadata & health packages
│   │   ├── i18n.ts                # English & Hindi localization dictionary
│   │   ├── queue.ts               # Supabase Realtime + Demo queue engine, statistical range, audit & caregiver consent
│   │   ├── simulator.ts           # M/M/c Digital Twin queueing simulator & bottleneck detector
│   │   ├── supabase.ts            # Supabase client initialization
│   │   ├── types.ts               # TypeScript domain models
│   │   └── wayfinder.ts           # Graph BFS hospital indoor navigation + wheelchair routing
│   └── pages/
│       ├── CheckIn.tsx            # Appointment booking & walk-in OPD kiosk
│       ├── Dashboard.tsx          # Role-switched Hospital Command Center (/admin)
│       ├── Display.tsx            # Lobby TV board with chime, voice announcements & fullscreen
│       ├── Doctors.tsx            # Specialist search & direct booking
│       ├── HealthChecks.tsx       # Preventive health packages
│       ├── Impact.tsx             # Social Impact calculator, Digital Twin, Business Model & 3-min Demo Script (/impact)
│       ├── Landing.tsx            # Multispecialty hospital homepage + Narayana-style slideshow
│       ├── Login.tsx              # Patient Sign In / Sign Up & Google OAuth
│       ├── MyVisits.tsx           # Longitudinal Health Locker, FHIR export, Allergies & Family UHID
│       ├── Navigate.tsx           # Interactive Floor Map & Wheelchair Wayfinder (/navigate)
│       ├── Specialties.tsx        # Centers of Excellence directory
│       └── Track.tsx              # Live patient OPD companion, virtual wait, caregiver share & wellness
├── vercel.json
└── vite.config.ts

---

## Business Model, Known Limitations & 3-Minute Demo Script

- **B2B Healthcare SaaS Model:** Free core queue & accessibility layer for community/government clinics; per-facility SaaS subscriptions for SLA/MAE analytics, Hospital Digital Twin, and HIS/ABDM interoperability.
- **Security & Compliance Honesty:** CareBloom isolates public zero-PII queue tokens (`public.queue`) from private clinical data (`public.queue_clinical` + `medical_records`) behind Supabase RLS and keeps `GEMINI_API_KEY` strictly on Vercel Serverless (`/api/ai`). Synthetic data is used for hackathon demo; production hospital deployment requires DPDP/HIPAA audit retention, ABHA verification, and clinic-level multi-tenant scoping (`hospital_id`).
- **Live 3-Minute Judge Walkthrough:** Visit [`/impact`](https://care-bloom-health.vercel.app/impact) for the interactive 3-minute pitch script, Digital Twin simulator, and before-vs-after impact assumptions calculator.
```

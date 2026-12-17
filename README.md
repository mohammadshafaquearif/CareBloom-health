# CareBloom — Hospital Patient Flow & Age-Friendly Queue Suite

Commercial-grade outpatient queue management, multi-department routing, SLA analytics, voice lobby display, and age-adaptive waiting-room experience designed for clinics and multispecialty hospitals.

## Key Modules

| Route | Role | Key Capabilities |
|---|---|---|
| `/` | Product Overview | Interactive age-aware queue preview & platform entry points |
| `/check-in` | Lobby Kiosk / Mobile QR | Walk-in & Booked Appointment check-in, department & doctor selection, age-group personalization, Senior priority, EN / हिंदी language toggle |
| `/track/:id` | Patient Live Companion | Journey stepper, dynamic rolling-average wait estimate, room/doctor info, prep tips, printable slip, **Age-Adaptive Play Hub** (auto-pauses on call), post-visit CSAT rating |
| `/dashboard` | Hospital Command Center | **Reception Queue Desk** (triage, walk-in token issue, SLA breach warnings, hold/recall, inter-department transfer), **Doctor Cabin Console**, **SLA & Analytics** (hourly inflow, department SLA bars, CSAT, CSV export), **Hospital Setup** (white-label branding, ticker, departments, doctors) |
| `/display` | Lobby TV Display | Multi-department Now Serving cards with room & doctor, priority-sorted Up Next, Web Audio chime + Web Speech voice announcements, live hospital ticker, QR code |

## Age-Adaptive Wait Experience

- **Kids (4–12 yrs):** *Catch the Butterflies* + *Sticker Garden*
- **Teens & Youth (13–25 yrs):** *Pattern Pulse* + *5-Letter Wellness Word* + *Reflex Check* + *Body Fact Quiz*
- **Adults (26–55 yrs):** *Zen Zone (Box Breathing)* + *5-Letter Wellness Word* + *Brain Break Memory* + *Wellness Myth or Fact*
- **Seniors (55+ yrs — Senior Mode):** Extra-large high-contrast UI, *Calm Breathing (Slow Pace)*, *Easy Pair Match* (no timer), daily comforting notes

## Running Locally

```bash
npm install
npm run dev
```

Runs out-of-the-box in **Enterprise Demo Sync Mode** (multi-tab real-time via `BroadcastChannel` + `localStorage` with realistic pre-seeded hospital data).

To connect a live **Supabase** backend, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to `.env` and execute `supabase/migrations/001_init.sql` in your Supabase SQL Editor.

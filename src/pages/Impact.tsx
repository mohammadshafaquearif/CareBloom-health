import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Building2, Cpu, Info, Layers, Lock, Presentation, ShieldCheck } from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { DigitalTwinPanel } from '../components/admin/DigitalTwinPanel'
import { getVisitorProfile } from '../lib/queue'

export default function Impact() {
  const profile = useMemo(() => getVisitorProfile(), [])

  // Judge-adjustable demonstration assumptions for Before-vs-After Social Impact calculator
  const [dailyOpd, setDailyOpd] = useState(280)
  const [regSavedMins, setRegSavedMins] = useState(11)
  const [waitAnxietyDropMins, setWaitAnxietyDropMins] = useState(14)

  const totalPatientHoursSaved = Math.round(((dailyOpd * (regSavedMins + waitAnxietyDropMins)) / 60) * 10) / 10
  const monthlyHoursSaved = Math.round(totalPatientHoursSaved * 26)

  return (
    <div className="min-h-screen bg-navy-50">
      <HospitalNavbar profile={profile} />

      <header className="bg-gradient-to-br from-brand-700 via-brand-600 to-navy-950 px-5 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-400">
            <Cpu size={14} /> Less Waiting. More Healing.
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">
            Social Impact Lab &amp; Hospital Digital Twin
          </h1>
          <p className="mt-3 max-w-3xl text-sm text-brand-100 sm:text-base">
            Interactive hospital queueing simulation, transparent before-vs-after operational modeling, B2B SaaS
            architecture, and 3-minute demonstration guide for CareBloom Health.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-5 py-10">
        {/* SECTION 1: Interactive Hospital Digital Twin */}
        <section className="card p-6 sm:p-8">
          <DigitalTwinPanel />
        </section>

        {/* SECTION 2: Transparent Social Impact Modeling (Editable Assumptions) */}
        <section className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-600">
                <BarChart3 size={14} /> Demonstration Impact Calculator
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-navy-950">
                Before vs. After Smart Queue Transformation
              </h2>
              <p className="text-sm text-navy-500">
                Modify daily outpatient assumptions below to test projected time-saved outcomes.
              </p>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 ring-1 ring-amber-200">
              Modelled Demonstration Assumptions (Not Measured Hospital Data)
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
              <div className="flex justify-between text-xs font-bold">
                <span>Daily OPD Visitors</span>
                <span className="text-brand-600">{dailyOpd} patients/day</span>
              </div>
              <input
                type="range"
                min={50}
                max={1200}
                step={10}
                value={dailyOpd}
                onChange={(e) => setDailyOpd(Number(e.target.value))}
                className="mt-3 w-full accent-brand-600"
              />
            </div>
            <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
              <div className="flex justify-between text-xs font-bold">
                <span>Registration Time Saved / Visit</span>
                <span className="text-brand-600">{regSavedMins} mins</span>
              </div>
              <input
                type="range"
                min={3}
                max={25}
                value={regSavedMins}
                onChange={(e) => setRegSavedMins(Number(e.target.value))}
                className="mt-3 w-full accent-brand-600"
              />
            </div>
            <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
              <div className="flex justify-between text-xs font-bold">
                <span>Idle Counter-Crowd Time Reduced</span>
                <span className="text-brand-600">{waitAnxietyDropMins} mins</span>
              </div>
              <input
                type="range"
                min={5}
                max={40}
                value={waitAnxietyDropMins}
                onChange={(e) => setWaitAnxietyDropMins(Number(e.target.value))}
                className="mt-3 w-full accent-brand-600"
              />
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-brand-600 p-5 text-white">
              <p className="text-xs font-bold text-brand-100">Projected Daily Hours Saved</p>
              <p className="mt-1 text-3xl font-extrabold">{totalPatientHoursSaved} hrs</p>
              <p className="mt-1 text-[11px] text-brand-100">Per outpatient day under these inputs</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-100">
              <p className="text-xs font-bold text-navy-500">Projected Monthly Hours Saved</p>
              <p className="mt-1 text-3xl font-extrabold text-navy-950">{monthlyHoursSaved.toLocaleString('en-IN')} hrs</p>
              <p className="mt-1 text-[11px] text-navy-500">Across 26 clinic working days</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-100">
              <p className="text-xs font-bold text-navy-500">Before: Walk-In Counter Model</p>
              <p className="mt-1 text-base font-extrabold text-crimson-600">Opaque Line &amp; Repeated Queries</p>
              <p className="mt-1 text-[11px] text-navy-500">Manual slips, crowded desks, missed turns</p>
            </div>
            <div className="rounded-2xl bg-white p-5 ring-1 ring-navy-100">
              <p className="text-xs font-bold text-navy-500">After: CareBloom Virtual Queue</p>
              <p className="mt-1 text-base font-extrabold text-emerald-700">Live Range + Nurse Triage + Care</p>
              <p className="mt-1 text-[11px] text-navy-500">Cafeteria wait eligibility &amp; calm wellness</p>
            </div>
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs text-navy-500">
            <Info size={14} className="mt-0.5 shrink-0 text-brand-600" />
            <span>
              CareBloom never fabricates clinical partnerships or real-world hospital testimonials. All metrics above are
              transparent scenario arithmetic.
            </span>
          </p>
        </section>

        {/* SECTION 3: Architecture, B2B SaaS Model & 3-Minute Demo Playbook */}
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="card p-6">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-navy-950">
              <Building2 size={17} className="text-brand-600" /> B2B Healthcare SaaS Model
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-navy-700">
              <li><b>Community Clinics &amp; Govt OPD Tier:</b> Free essential token queue, floor wayfinding, &amp; public TV signage so accessibility never depends on payment tier.</li>
              <li><b>Multispecialty Hospital SaaS:</b> Per-facility subscription with SLA/MAE analytics, Nurse Vitals routing, Digital Twin simulator, and custom white-labeling.</li>
              <li><b>Enterprise Hospital Chains:</b> Multi-tenant isolation (`hospital_id` tenant scoping) + FHIR/ABDM &amp; HIS adapters.</li>
            </ul>
          </section>

          <section className="card p-6">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-navy-950">
              <Lock size={17} className="text-brand-600" /> Security, Privacy &amp; Stack
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-navy-700">
              <li><Layers size={13} className="mr-1 inline text-brand-600" /> <b>Zero-PII Separation:</b> Public TV &amp; `public.queue` expose only anonymous token state; vitals &amp; names sit behind RLS in `queue_clinical`.</li>
              <li><ShieldCheck size={13} className="mr-1 inline text-brand-600" /> <b>Server-Side AI &amp; Auth:</b> `GEMINI_API_KEY` runs exclusively inside `/api/ai`; Staff Command requires `is_hospital_staff()` JWT claim.</li>
              <li><b>Honest Limitations:</b> Synthetic demonstration data; full hospital launch adds DPDP/HIPAA audit retention &amp; ABHA verification.</li>
            </ul>
          </section>

          <section className="card p-6">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-navy-950">
              <Presentation size={17} className="text-crimson-500" /> 3-Minute Hackathon Pitch Script
            </h3>
            <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs text-navy-700">
              <li><b>0:00–0:40:</b> Open `/` AI Symptom Guide → Book OPD Check-In (`/check-in`) showing instant token + slot availability.</li>
              <li><b>0:40–1:30:</b> Show Live Tracker (`/track/:id`) statistical range, 3-ahead virtual lounge, Wayfinder (`/navigate`), Caregiver share link, &amp; Meditation/Games.</li>
              <li><b>1:30–2:20:</b> Open `/admin` Nurse Vitals → Red Acuity priority override → Doctor e-Rx + Lab transfer → Live `/display` TV voice announcement.</li>
              <li><b>2:20–3:00:</b> Show Health Vault (`/my-visits`) Gemini Report Explainer + Hospital Digital Twin (`/impact`).</li>
            </ol>
            <Link to="/check-in" className="btn-primary mt-4 w-full !py-2.5 text-xs">
              Start Live Walkthrough <ArrowRight size={14} />
            </Link>
          </section>
        </div>
      </main>

      <HospitalFooter />
    </div>
  )
}

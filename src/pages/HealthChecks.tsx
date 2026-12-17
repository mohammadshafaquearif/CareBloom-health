import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock, ShieldCheck } from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { HEALTH_PACKAGES, type HealthPackage } from '../lib/hospitalCatalog'
import { createCheckIn, getVisitorProfile, saveTicket } from '../lib/queue'

export default function HealthChecks() {
  const nav = useNavigate()
  const profile = useMemo(() => getVisitorProfile(), [])
  const [busyId, setBusyId] = useState<string | null>(null)

  async function bookPackage(pkg: HealthPackage) {
    setBusyId(pkg.id)
    const res = await createCheckIn({
      departmentId: pkg.departmentId,
      visitMode: 'appointment',
      visitReason: pkg.name,
      patientLabel: profile ? `${profile.name} (${profile.age}y)` : null,
      age_group: profile?.ageGroup ?? (pkg.id === 'pkg-senior' ? 'senior' : 'adult'),
      priority: pkg.id === 'pkg-senior' || (profile && profile.age >= 55) ? 'senior' : 'appointment',
    })
    setBusyId(null)
    if (res.ticket) {
      saveTicket(res.ticket.id)
      nav(`/track/${res.ticket.id}?new=1`)
    }
  }

  return (
    <div className="min-h-screen bg-navy-50">
      <HospitalNavbar profile={profile} />

      <header className="bg-brand-600 px-5 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-100">Preventive Healthcare</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Preventive Health Checkup Packages</h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">
            Early detection packages backed by NABL-accredited pathology and specialist review — generate an express
            diagnostic token right away.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <div className="grid gap-6 md:grid-cols-2">
          {HEALTH_PACKAGES.map((pkg) => (
            <div key={pkg.id} className="card flex flex-col justify-between border-t-4 border-t-brand-600 p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                      {pkg.recommendedFor}
                    </span>
                    <h2 className="mt-2 text-xl font-extrabold text-navy-950">{pkg.name}</h2>
                    <p className="mt-1 text-sm text-navy-500">{pkg.subtitle}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-brand-600">Rs. {pkg.priceInr.toLocaleString('en-IN')}</span>
                    <span className="block text-xs font-semibold text-navy-500">{pkg.testsCount} Parameters</span>
                  </div>
                </div>

                <ul className="mt-5 grid gap-2 border-t border-navy-100 pt-4 text-sm text-navy-800 sm:grid-cols-2">
                  {pkg.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <CheckCircle2 size={15} className="shrink-0 text-brand-600" /> {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-navy-100 pt-4">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-navy-600">
                  <Clock size={14} className="text-brand-600" /> Est. Completion: {pkg.duration}
                </span>
                <button
                  type="button"
                  disabled={busyId === pkg.id}
                  onClick={() => bookPackage(pkg)}
                  className="btn-crimson !py-2.5 text-xs"
                >
                  {busyId === pkg.id ? 'Generating Token…' : 'Book Health Check Token'} <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-navy-500">
          <ShieldCheck size={14} className="text-brand-600" /> Fasting 8–10 hours recommended for Lipid &amp; Fasting Sugar
          panels.
        </div>
      </main>

      <HospitalFooter />
    </div>
  )
}

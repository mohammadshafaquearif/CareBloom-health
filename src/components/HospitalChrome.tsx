import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Building2, LogIn, Menu, Monitor, PhoneCall, ShieldCheck, User, UserCheck, X } from 'lucide-react'
import { AccessibilityMenu } from './AccessibilityMenu'
import { Logo } from './ui'
import { useSession } from '../lib/auth'
import { useHospitalStore } from '../lib/queue'
import type { VisitorProfile } from '../lib/types'

export function HospitalNavbar({
  profile,
  onOpenIntake,
}: {
  profile?: VisitorProfile | null
  onOpenIntake?: () => void
}) {
  const { hospital } = useHospitalStore()
  const { isLoggedIn, staff, displayName } = useSession()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const links = [
    { to: '/specialties', label: 'Specialties' },
    { to: '/doctors', label: 'Find a Doctor' },
    { to: '/health-checks', label: 'Health Checkups' },
    { to: '/navigate', label: 'Floor Map' },
    { to: '/impact', label: 'Digital Twin' },
    { to: '/check-in', label: 'OPD Check-In' },
  ]

  return (
    <>
      <div className="bg-brand-600 px-5 py-2 text-xs font-semibold text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Building2 size={14} className="text-gold-400" />
            {hospital.name} · {profile?.campus ?? hospital.branch}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <ShieldCheck size={13} className="text-gold-400" /> NABH &amp; NABL Accredited Care
            </span>
            <span className="flex items-center gap-1.5">
              <PhoneCall size={13} className="text-crimson-100" />
              24x7 Helpline: <b className="text-gold-100">{hospital.helpline}</b>
            </span>
            <AccessibilityMenu />
          </div>
        </div>
      </div>

      <nav className="sticky top-0 z-30 border-b border-navy-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5">
          <Logo subtitle="Less Waiting. More Healing." />

          <div className="hidden items-center gap-5 lg:flex">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`text-sm font-semibold transition ${
                  pathname === l.to ? 'text-brand-600' : 'text-navy-700 hover:text-brand-600'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-2.5 sm:flex">
            {onOpenIntake && (
              <button
                type="button"
                onClick={onOpenIntake}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-100"
              >
                <UserCheck size={14} />
                {profile ? `${profile.name} (${profile.age}y)` : 'Patient Info'}
              </button>
            )}
            <Link to="/check-in" className="btn-crimson !px-4 !py-2 text-xs">
              Book Appointment
            </Link>
            {staff ? (
              <Link to="/admin" className="btn-primary !px-4 !py-2 text-xs">
                Admin Console
              </Link>
            ) : isLoggedIn ? (
              <Link to="/my-visits" className="btn-primary !px-4 !py-2 text-xs">
                <User size={14} /> {displayName ?? 'My Visits'}
              </Link>
            ) : (
              <Link to="/login" className="btn-primary !px-4 !py-2 text-xs">
                <LogIn size={14} /> Login / Sign Up
              </Link>
            )}
          </div>

          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
            {open ? <X /> : <Menu />}
          </button>
        </div>

        {open && (
          <div className="space-y-2 border-t border-navy-100 bg-white px-5 pb-4 pt-3 lg:hidden">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-brand-50"
              >
                {l.label}
              </Link>
            ))}
            {onOpenIntake && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onOpenIntake()
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 ring-1 ring-brand-200"
              >
                <UserCheck size={14} />
                {profile ? `${profile.name} (${profile.age}y)` : 'Patient Info'}
              </button>
            )}
            <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2">
              <Link to="/check-in" onClick={() => setOpen(false)} className="btn-crimson !py-2.5 text-xs">
                Book Appointment
              </Link>
              <Link
                to={staff ? '/admin' : isLoggedIn ? '/my-visits' : '/login'}
                onClick={() => setOpen(false)}
                className="btn-primary !py-2.5 text-xs"
              >
                {staff ? 'Admin Console' : isLoggedIn ? 'My Visits' : 'Login / Sign Up'}
              </Link>
            </div>
          </div>
        )}
      </nav>
    </>
  )
}

export function HospitalFooter() {
  const { hospital } = useHospitalStore()
  return (
    <footer className="border-t border-navy-100 bg-navy-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light subtitle="Healthcare with a Heart" />
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            {hospital.name} delivers super-specialty medical care combined with real-time OPD queue transparency, nurse
            triage, and calm patient experiences.
          </p>
          <p className="mt-3 text-xs font-bold text-gold-400">24x7 Helpline: {hospital.helpline}</p>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">Centers of Excellence</h4>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link to="/specialties" className="hover:text-white">Cardiac Sciences</Link></li>
            <li><Link to="/specialties" className="hover:text-white">Neurosciences &amp; Spine</Link></li>
            <li><Link to="/specialties" className="hover:text-white">Oncology &amp; Haematology</Link></li>
            <li><Link to="/specialties" className="hover:text-white">Orthopaedics &amp; Joint Care</Link></li>
            <li><Link to="/specialties" className="hover:text-white">Gynaecology &amp; Maternity</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">Patient Services</h4>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link to="/check-in" className="hover:text-white">Book Your Appointment</Link></li>
            <li><Link to="/doctors" className="hover:text-white">Consult a Specialist Doctor</Link></li>
            <li><Link to="/health-checks" className="hover:text-white">Preventive Health Checkups</Link></li>
            <li><Link to="/navigate" className="hover:text-white">Interactive Hospital Wayfinder</Link></li>
            <li><Link to="/impact" className="hover:text-white">Social Impact &amp; Digital Twin</Link></li>
            <li><Link to="/my-visits" className="hover:text-white">My Visits &amp; Health Vault</Link></li>
            <li><Link to="/display" className="inline-flex items-center gap-1 hover:text-white"><Monitor size={12} /> Lobby Waiting TV Board</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">Access &amp; Locations</h4>
          <ul className="mt-3 space-y-2 text-xs">
            <li><Link to="/login" className="hover:text-white">Patient Login / Google Sign-In</Link></li>
            <li><Link to="/staff-login" className="hover:text-white">Hospital Staff Portal</Link></li>
            <li className="text-slate-400">Campus: {hospital.branch}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-4 text-center text-[11px] text-slate-400">
        {hospital.name} · CareBloom Outpatient Flow Platform · Powered by Supabase Auth &amp; Realtime
      </div>
    </footer>
  )
}

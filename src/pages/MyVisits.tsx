import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarPlus, Clock, LogOut, MapPin, Stethoscope, User } from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { AcuityBadge, DepartmentBadge, StatusBadge } from '../components/ui'
import { useSession } from '../lib/auth'
import { getSavedTicket, ticketLabel, useHospitalStore } from '../lib/queue'

export default function MyVisits() {
  const { isLoggedIn, displayName, email, userId, signOut } = useSession()
  const { departments, doctors, rows } = useHospitalStore()
  const deviceTicketId = getSavedTicket()

  const myTickets = useMemo(() => {
    const filtered = rows.filter(
      (t) =>
        (userId && t.userId === userId) ||
        t.id === deviceTicketId,
    )
    return [...filtered].reverse()
  }, [rows, userId, deviceTicketId])

  return (
    <div className="min-h-screen bg-navy-50">
      <HospitalNavbar />

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-10">
        <div className="card flex flex-wrap items-center justify-between gap-4 border-t-4 border-t-brand-600 p-6">
          <div className="flex items-center gap-3.5">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-600 text-white">
              <User size={22} />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-navy-950">
                {isLoggedIn ? `Welcome, ${displayName ?? 'Patient'}` : 'Patient Visit Portal'}
              </h1>
              <p className="text-xs text-navy-500">
                {email ?? 'Sign in to sync your OPD history across devices'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/check-in" className="btn-crimson !py-2.5 text-xs">
              <CalendarPlus size={15} /> Book New Appointment
            </Link>
            {isLoggedIn ? (
              <button type="button" onClick={signOut} className="btn-secondary !py-2.5 text-xs">
                <LogOut size={14} /> Sign Out
              </button>
            ) : (
              <Link to="/login" className="btn-primary !py-2.5 text-xs">
                Sign In / Google Login
              </Link>
            )}
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-extrabold text-navy-950">Your OPD Tokens &amp; Visits ({myTickets.length})</h2>

          {myTickets.length === 0 ? (
            <div className="card p-10 text-center">
              <Clock size={34} className="mx-auto text-brand-600" />
              <p className="mt-3 text-base font-bold text-navy-950">No OPD tokens found yet</p>
              <p className="mt-1 text-sm text-navy-500">
                Book an appointment or check in at the hospital to track your live queue status here.
              </p>
              <Link to="/check-in" className="btn-primary mt-5 inline-flex">
                Book Appointment / Get Token <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {myTickets.map((t) => {
                const dept = departments.find((d) => d.id === t.departmentId)
                const doc = doctors.find((d) => d.id === t.doctorId)
                return (
                  <div key={t.id} className="card flex flex-col justify-between p-6">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-3xl font-extrabold text-brand-600">
                            {ticketLabel(t.id, t.departmentId, departments)}
                          </span>
                          <p className="mt-0.5 text-xs font-semibold text-navy-500">{t.visitReason}</p>
                        </div>
                        <StatusBadge status={t.status} />
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <DepartmentBadge deptId={t.departmentId} departments={departments} />
                        {t.vitals && <AcuityBadge acuity={t.vitals.acuity} />}
                      </div>

                      <div className="mt-4 space-y-1.5 text-xs text-navy-700">
                        <p className="flex items-center gap-1.5">
                          <MapPin size={14} className="text-crimson-500" /> {t.room ?? dept?.defaultRoom} ({t.floor ?? dept?.floor})
                        </p>
                        {doc && (
                          <p className="flex items-center gap-1.5">
                            <Stethoscope size={14} className="text-brand-600" /> {doc.name}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 border-t border-navy-100 pt-4">
                      <Link to={`/track/${t.id}`} className="btn-primary w-full !py-2.5 text-xs">
                        Open Live Tracker &amp; Activities <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>

      <HospitalFooter />
    </div>
  )
}

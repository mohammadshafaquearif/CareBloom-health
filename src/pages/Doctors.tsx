import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, MapPin, Search, Stethoscope } from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { DOCTOR_EXTRA } from '../lib/hospitalCatalog'
import { avgServiceMinutes, getVisitorProfile, useHospitalStore } from '../lib/queue'

export default function Doctors() {
  const { departments, doctors, rows } = useHospitalStore()
  const profile = useMemo(() => getVisitorProfile(), [])
  const [query, setQuery] = useState('')
  const [deptFilter, setDeptFilter] = useState<string>('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return doctors.filter((doc) => {
      const deptMatch = deptFilter === 'all' || doc.departmentId === deptFilter
      const deptName = departments.find((d) => d.id === doc.departmentId)?.name.toLowerCase() ?? ''
      const textMatch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.qualification.toLowerCase().includes(q) ||
        deptName.includes(q)
      return deptMatch && textMatch
    })
  }, [doctors, departments, query, deptFilter])

  return (
    <div className="min-h-screen bg-navy-50">
      <HospitalNavbar profile={profile} />

      <header className="bg-brand-600 px-5 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-100">Specialist Directory</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Find a Doctor &amp; Consult Today</h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">
            Browse senior consultants across our Centers of Excellence, inspect live OPD wait times, and reserve your token
            in one click.
          </p>

          <div className="mt-6 grid gap-3 rounded-2xl bg-white p-3 text-navy-900 shadow-card sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search size={17} className="absolute left-3.5 top-3 text-navy-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by doctor name, specialty, or qualification…"
                className="w-full rounded-xl bg-navy-50 py-2.5 pl-10 pr-4 text-sm font-medium text-navy-950 ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600"
              />
            </div>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-xl bg-navy-50 px-3.5 py-2.5 text-sm font-semibold text-navy-900 ring-1 ring-navy-100"
            >
              <option value="all">All Specialties ({doctors.length})</option>
              {departments.filter((d) => d.active).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => {
            const dept = departments.find((d) => d.id === doc.departmentId)
            const extra = DOCTOR_EXTRA[doc.id] ?? { experience: '10+ yrs exp', languages: 'English, Hindi', feeInr: 800 }
            const waitingCount = rows.filter(
              (r) =>
                (r.status === 'waiting' || r.status === 'triage') &&
                r.departmentId === doc.departmentId &&
                (!r.doctorId || r.doctorId === doc.id),
            ).length
            const estWait = waitingCount * avgServiceMinutes(rows, doc.departmentId, departments)
            const initials = doc.name
              .replace(/^Dr\.\s*/i, '')
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')

            return (
              <div key={doc.id} className="card flex flex-col justify-between p-6 transition hover:ring-brand-200">
                <div>
                  <div className="flex items-start gap-3.5">
                    {extra.photo ? (
                      <img
                        src={extra.photo}
                        alt={doc.name}
                        className="h-16 w-16 shrink-0 rounded-2xl object-cover object-top ring-2 ring-brand-100"
                      />
                    ) : (
                      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand-600 text-base font-extrabold text-white">
                        {initials}
                      </span>
                    )}
                    <div>
                      <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                        {dept?.name}
                      </span>
                      <h2 className="mt-1 text-lg font-extrabold text-navy-950">{doc.name}</h2>
                      <p className="text-xs font-semibold text-navy-500">
                        {doc.qualification} · {extra.experience}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-navy-100 pt-4 text-xs text-navy-700">
                    <p className="flex items-center gap-2">
                      <MapPin size={14} className="text-crimson-500" /> {doc.room} · {doc.floor}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock size={14} className="text-brand-600" /> Live Queue: <b>{waitingCount} waiting</b> (
                      {estWait === 0 ? '<5 min' : `~${estWait} min`})
                    </p>
                    <p className="flex items-center gap-2">
                      <Stethoscope size={14} className="text-brand-600" /> Speaks: {extra.languages}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-navy-100 pt-4">
                  <div>
                    <span className="block text-[11px] text-navy-500">OPD Consultation</span>
                    <span className="text-base font-extrabold text-navy-950">
                      {extra.feeInr === 0 ? 'Included' : `Rs. ${extra.feeInr}`}
                    </span>
                  </div>
                  <Link
                    to={`/check-in?dept=${doc.departmentId}&doctor=${doc.id}`}
                    className="btn-crimson !px-4 !py-2.5 text-xs"
                  >
                    Consult / Book OPD
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </main>

      <HospitalFooter />
    </div>
  )
}

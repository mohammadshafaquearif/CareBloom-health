import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock, MapPin } from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { SPECIALTY_DETAILS } from '../lib/hospitalCatalog'
import { avgServiceMinutes, getVisitorProfile, useHospitalStore } from '../lib/queue'

export default function Specialties() {
  const { departments, doctors, rows } = useHospitalStore()
  const profile = useMemo(() => getVisitorProfile(), [])

  return (
    <div className="min-h-screen bg-navy-50">
      <HospitalNavbar profile={profile} />

      <header className="bg-brand-600 px-5 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-100">Centers of Excellence</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Super-Specialty Medical Departments</h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">
            Explore clinical capabilities, symptoms treated, live OPD wait times, and direct token check-in across every
            hospital wing.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-5 py-10">
        {departments.map((dept) => {
          const detail = SPECIALTY_DETAILS.find((s) => s.departmentId === dept.id)
          const deptDocs = doctors.filter((d) => d.departmentId === dept.id)
          const waiting = rows.filter(
            (r) => (r.status === 'waiting' || r.status === 'triage') && r.departmentId === dept.id,
          ).length
          const est = waiting * avgServiceMinutes(rows, dept.id, departments)

          return (
            <section key={dept.id} className="card border-l-4 border-l-brand-600 p-6 sm:p-7">
              <div className="grid gap-6 lg:grid-cols-12">
                {detail?.image && (
                  <div className="overflow-hidden rounded-2xl bg-navy-100 lg:col-span-3">
                    <img
                      src={detail.image}
                      alt={dept.name}
                      className="h-44 w-full object-cover lg:h-full"
                    />
                  </div>
                )}
                <div className={detail?.image ? 'lg:col-span-5' : 'lg:col-span-8'}>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-2xl font-extrabold text-navy-950">{dept.name}</h2>
                    {detail && (
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                        {detail.annualConsults}
                      </span>
                    )}
                  </div>
                  {detail && <p className="mt-1.5 text-sm font-medium text-navy-700">{detail.headline}</p>}

                  <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-navy-600">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={14} className="text-crimson-500" /> {dept.floor} ({dept.defaultRoom})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={14} className="text-brand-600" /> Live Queue: {waiting} waiting (
                      {est === 0 ? '<5 min' : `~${est} min`})
                    </span>
                  </div>

                  {detail && (
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-navy-500">Key Procedures</p>
                        <ul className="mt-2 space-y-1.5 text-xs text-navy-700">
                          {detail.procedures.map((p) => (
                            <li key={p} className="flex items-center gap-1.5">
                              <CheckCircle2 size={13} className="shrink-0 text-brand-600" /> {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-navy-500">Common Symptoms</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {detail.symptoms.map((sym) => (
                            <span
                              key={sym}
                              className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-semibold text-navy-800 ring-1 ring-navy-100"
                            >
                              {sym}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between rounded-2xl bg-navy-50 p-5 ring-1 ring-navy-100 lg:col-span-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-navy-500">
                      Specialists &amp; Units ({deptDocs.length})
                    </p>
                    <ul className="mt-2.5 space-y-2 text-xs">
                      {deptDocs.map((d) => (
                        <li key={d.id} className="font-semibold text-navy-900">
                          {d.name} <span className="text-navy-500">· {d.room}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 space-y-2">
                    <Link to={`/check-in?dept=${dept.id}`} className="btn-primary w-full !py-2.5 text-xs">
                      Book {dept.name} Appointment <ArrowRight size={14} />
                    </Link>
                    <Link to="/doctors" className="btn-secondary w-full !py-2 text-xs">
                      View Specialist Profiles
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          )
        })}
      </main>

      <HospitalFooter />
    </div>
  )
}

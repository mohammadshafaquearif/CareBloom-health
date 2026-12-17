import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  BellRing,
  CalendarPlus,
  Clock,
  Download,
  FileText,
  FlaskConical,
  LogOut,
  MapPin,
  Pill,
  Plus,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Syringe,
  Trash2,
  User,
  Users,
} from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { AcuityBadge, DepartmentBadge, LanguageToggle, Spinner, StatusBadge } from '../components/ui'
import { explainMedicalRecordWithAi, type ReportExplanation } from '../lib/ai'
import { useSession } from '../lib/auth'
import {
  getAuditLogs,
  getSavedLang,
  getSavedTicket,
  saveLang,
  saveVisitorProfile,
  saveFamilyMembers,
  seedSampleMedicalRecord,
  ticketLabel,
  useHospitalStore,
  usePatientEhr,
} from '../lib/queue'
import { ageGroupFromAge, type FamilyMember, type Gender, type Language, type MedicalRecord } from '../lib/types'

type VaultTab = 'records' | 'visits' | 'family'

export default function MyVisits() {
  const nav = useNavigate()
  const { isLoggedIn, displayName, email, userId, signOut } = useSession()
  const { hospital, departments, doctors, rows } = useHospitalStore()
  const { uhid, familyMembers, historicalVisits, records, loadingEhr, reloadEhr } = usePatientEhr(userId)

  const [tab, setTab] = useState<VaultTab>('records')
  const [lang, setLang] = useState<Language>(getSavedLang)
  const [explainingId, setExplainingId] = useState<number | null>(null)
  const [explanations, setExplanations] = useState<Record<number, ReportExplanation>>({})
  const [seeding, setSeeding] = useState(false)
  const [medReminders, setMedReminders] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('carebloom.medReminders.v1')
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {}
    } catch {
      return {}
    }
  })

  function toggleMedReminder(key: string) {
    setMedReminders((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        localStorage.setItem('carebloom.medReminders.v1', JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }

  function exportFhirBundle(rec: MedicalRecord) {
    const bundle = {
      resourceType: 'Bundle',
      type: 'document',
      meta: {
        note: 'Synthetic interoperability structure inspired by HL7 FHIR R4 & India ABDM Health Record architecture (demo only).',
      },
      timestamp: rec.createdAt,
      entry: [
        {
          resource: {
            resourceType: 'Patient',
            identifier: [{ system: 'https://carebloom.health/uhid', value: uhid ?? 'CB-DEMO' }],
            name: [{ text: displayName ?? 'Patient' }],
          },
        },
        {
          resource: {
            resourceType: 'Condition',
            code: { text: rec.diagnosis },
            recorder: { display: rec.doctorName },
          },
        },
        {
          resource: {
            resourceType: 'MedicationRequest',
            dosageInstruction: rec.prescriptions.map((p) => `${p.name} — ${p.dosage} (${p.days})`),
          },
        },
        {
          resource: {
            resourceType: 'DiagnosticReport',
            result: rec.labResults,
          },
        },
      ],
    }
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `carebloom-fhir-record-${rec.id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const consentAudit = useMemo(
    () => getAuditLogs().filter((l) => l.action.includes('CAREGIVER') || l.action.includes('MEDICAL_RECORD')).slice(0, 6),
    [],
  )

  // Family member form
  const [famName, setFamName] = useState('')
  const [famAge, setFamAge] = useState('')
  const [famRel, setFamRel] = useState('Parent')
  const [famGender, setFamGender] = useState<Gender>('Female')

  const deviceTicketId = getSavedTicket()

  const combinedVisits = useMemo(() => {
    const map = new Map(historicalVisits.map((t) => [t.id, t]))
    for (const r of rows) {
      if ((userId && r.userId === userId) || r.id === deviceTicketId) {
        if (!map.has(r.id)) map.set(r.id, r)
      }
    }
    return [...map.values()].sort((a, b) => b.created_at.localeCompare(a.created_at))
  }, [historicalVisits, rows, userId, deviceTicketId])

  const switchLang = (l: Language) => {
    setLang(l)
    saveLang(l)
  }

  async function handleExplain(rec: MedicalRecord) {
    setExplainingId(rec.id)
    const exp = await explainMedicalRecordWithAi(rec, lang)
    setExplanations((prev) => ({ ...prev, [rec.id]: exp }))
    setExplainingId(null)
  }

  async function handleAddSampleReport() {
    setSeeding(true)
    await seedSampleMedicalRecord(userId)
    await reloadEhr()
    setSeeding(false)
  }

  async function handleAddFamily(e: React.FormEvent) {
    e.preventDefault()
    const ageNum = Number(famAge)
    if (!famName.trim() || !Number.isFinite(ageNum) || ageNum < 1 || ageNum > 115) return
    const next: FamilyMember[] = [
      ...familyMembers,
      {
        id: `fam-${Date.now()}`,
        name: famName.trim(),
        age: Math.round(ageNum),
        relation: famRel,
        gender: famGender,
      },
    ].slice(0, 6)
    await saveFamilyMembers(userId, next)
    setFamName('')
    setFamAge('')
    reloadEhr()
  }

  async function removeFamily(id: string) {
    await saveFamilyMembers(
      userId,
      familyMembers.filter((m) => m.id !== id),
    )
    reloadEhr()
  }

  function bookForMember(m: FamilyMember) {
    saveVisitorProfile({
      name: m.name,
      age: m.age,
      gender: m.gender,
      phone: '',
      campus: hospital.branch,
      departmentId: 'cardiac',
      consultChannel: 'hospital',
      ageGroup: ageGroupFromAge(m.age),
    })
    nav('/check-in')
  }

  return (
    <div className="min-h-screen bg-navy-50">
      <div className="print:hidden">
        <HospitalNavbar />
      </div>

      <main className="mx-auto max-w-7xl space-y-6 px-5 py-8">
        {/* Patient EHR Header */}
        <div className="card flex flex-wrap items-center justify-between gap-4 border-t-4 border-t-brand-600 p-6">
          <div className="flex items-center gap-3.5">
            <span className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-brand-600 p-3 text-white">
              <User size={24} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-navy-950">
                  {isLoggedIn ? `${displayName ?? 'Patient'}'s Health Vault` : 'Patient Health Vault'}
                </h1>
                <span className="rounded-full bg-brand-50 px-3 py-0.5 text-xs font-extrabold text-brand-700 ring-1 ring-brand-200">
                  UHID: {uhid}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-navy-500">
                {email ?? 'Sign in to access longitudinal prescriptions, lab reports & family care across visits'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <LanguageToggle lang={lang} onChange={switchLang} />
            <Link to="/check-in" className="btn-crimson !py-2.5 text-xs">
              <CalendarPlus size={15} /> Book Appointment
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

        {/* Vault Tabs */}
        <div className="flex flex-wrap gap-2 print:hidden">
          {[
            { id: 'records' as const, label: `Lab Reports & Prescriptions (${records.length})`, icon: FileText },
            { id: 'visits' as const, label: `Consultation History (${combinedVisits.length})`, icon: Clock },
            { id: 'family' as const, label: `Family Profiles (${familyMembers.length}/6)`, icon: Users },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                tab === id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white text-navy-700 ring-1 ring-navy-100 hover:bg-brand-50'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {loadingEhr ? (
          <Spinner label="Loading your medical records & visit history…" />
        ) : (
          <>
            {/* TAB 1: Prescriptions, Lab Reports & AI Report Explainer */}
            {tab === 'records' && (
              <section className="space-y-5">
                {records.length === 0 ? (
                  <div className="card p-10 text-center">
                    <FlaskConical size={36} className="mx-auto text-brand-600" />
                    <h2 className="mt-3 text-lg font-extrabold text-navy-950">No Prescriptions or Lab Reports Yet</h2>
                    <p className="mx-auto mt-1 max-w-md text-sm text-navy-500">
                      When a CareBloom specialist completes your OPD consultation, your digital prescription and lab
                      results sync here automatically.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      {isLoggedIn && (
                        <button
                          type="button"
                          disabled={seeding}
                          onClick={handleAddSampleReport}
                          className="btn-primary text-xs"
                        >
                          <Sparkles size={14} /> {seeding ? 'Adding…' : 'Load Sample Lab Report & e-Prescription'}
                        </button>
                      )}
                      <Link to="/check-in" className="btn-secondary text-xs">
                        Book Consultation
                      </Link>
                    </div>
                  </div>
                ) : (
                  records.map((rec) => {
                    const exp = explanations[rec.id]
                    return (
                      <article key={rec.id} className="card border-l-4 border-l-brand-600 p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-navy-100 pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <DepartmentBadge deptId={rec.departmentId} departments={departments} />
                              <span className="text-xs font-semibold text-navy-500">
                                {new Date(rec.createdAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </span>
                            </div>
                            <h2 className="mt-2 text-lg font-extrabold text-navy-950">{rec.diagnosis}</h2>
                            <p className="text-xs font-semibold text-navy-600">
                              Issued by {rec.doctorName}
                              {rec.followUpDays ? ` · Follow-up in ${rec.followUpDays} days` : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2 print:hidden">
                            <button
                              type="button"
                              disabled={explainingId === rec.id}
                              onClick={() => handleExplain(rec)}
                              className="btn-primary !px-3.5 !py-2 text-xs"
                            >
                              <Sparkles size={14} />
                              {explainingId === rec.id
                                ? 'Analyzing…'
                                : lang === 'hi'
                                  ? 'AI से रिपोर्ट समझें'
                                  : 'Explain with Gemini AI'}
                            </button>
                            <button
                              type="button"
                              onClick={() => exportFhirBundle(rec)}
                              className="btn-secondary !px-3 !py-2 text-xs"
                              title="Download HL7 FHIR-inspired JSON summary"
                            >
                              <Download size={14} /> FHIR JSON
                            </button>
                            <button
                              type="button"
                              onClick={() => window.print()}
                              className="btn-secondary !px-3 !py-2 text-xs"
                            >
                              <Printer size={14} /> Print
                            </button>
                          </div>
                        </div>

                        {rec.clinicalNotes && (
                          <p className="mt-3 text-sm text-navy-700">{rec.clinicalNotes}</p>
                        )}

                        <div className="mt-5 grid gap-5 lg:grid-cols-2">
                          {/* Prescriptions */}
                          <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
                            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                              <Pill size={14} /> Digital Prescription ({rec.prescriptions.length})
                            </p>
                            {rec.prescriptions.length ? (
                              <ul className="mt-3 space-y-2">
                                {rec.prescriptions.map((p, idx) => {
                                  const remKey = `${rec.id}-${p.name}`
                                  const remOn = Boolean(medReminders[remKey])
                                  return (
                                    <li key={idx} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs ring-1 ring-navy-100">
                                      <div>
                                        <p className="font-bold text-navy-950">{p.name}</p>
                                        <p className="text-navy-500">{p.dosage}</p>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => toggleMedReminder(remKey)}
                                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                                            remOn
                                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                              : 'bg-navy-50 text-navy-600 ring-navy-100 hover:bg-brand-50'
                                          }`}
                                        >
                                          <BellRing size={11} /> {remOn ? 'Reminder On' : 'Set Reminder'}
                                        </button>
                                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-bold text-brand-700">
                                          {p.days}
                                        </span>
                                      </div>
                                    </li>
                                  )
                                })}
                              </ul>
                            ) : (
                              <p className="mt-2 text-xs text-navy-500">No medications prescribed.</p>
                            )}
                          </div>

                          {/* Lab Results with Abnormal Flagging */}
                          <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
                            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                              <FlaskConical size={14} /> Lab Parameters ({rec.labResults.length})
                            </p>
                            {rec.labResults.length ? (
                              <ul className="mt-3 space-y-2">
                                {rec.labResults.map((l, idx) => (
                                  <li key={idx} className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs ring-1 ring-navy-100">
                                    <div>
                                      <p className="font-bold text-navy-950">{l.test}</p>
                                      <p className="text-navy-500">Ref: {l.range}</p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-extrabold text-navy-950">{l.value}</p>
                                      <span
                                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                          l.status === 'normal'
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'bg-crimson-50 text-crimson-700'
                                        }`}
                                      >
                                        {l.status}
                                      </span>
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-2 text-xs text-navy-500">No lab panels attached.</p>
                            )}
                          </div>
                        </div>

                        {/* AI Plain-Language Explanation */}
                        {exp && (
                          <div className="mt-5 rounded-2xl bg-brand-50 p-5 ring-1 ring-brand-200">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                                <Sparkles size={15} />
                                {exp.source === 'gemini' ? 'Gemini AI Plain-Language Summary' : 'Smart Clinical Explainer'}
                              </p>
                              <span className="text-[11px] font-semibold text-navy-500">
                                Decision support only — follow your doctor&apos;s instructions
                              </span>
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-navy-900">{exp.plainSummary}</p>

                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                              <div>
                                <p className="text-xs font-bold text-navy-700">Key Findings</p>
                                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-navy-800">
                                  {exp.abnormalHighlights.map((h, i) => (
                                    <li key={i}>{h}</li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <p className="text-xs font-bold text-navy-700">Questions for Your Next Visit</p>
                                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-navy-800">
                                  {exp.questionsForDoctor.map((q, i) => (
                                    <li key={i}>{q}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        )}
                      </article>
                    )
                  })
                )}
                {/* Allergies, Vaccinations, Follow-up & Interoperability Disclaimer */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="card p-5">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-crimson-600">
                      <ShieldAlert size={14} /> Allergies &amp; Immunizations (Synthetic Health Locker)
                    </p>
                    <div className="mt-3 space-y-2 text-xs text-navy-700">
                      <p>
                        <b>Allergies:</b> Penicillin (Mild Rash) · No known food allergies
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Syringe size={13} className="text-brand-600" />
                        <span><b>Vaccinations:</b> Adult Influenza (Annual), Td Booster, Hepatitis B</span>
                      </p>
                      <p className="text-[11px] text-navy-500">
                        Interoperability structure inspired by HL7 FHIR &amp; ABDM Health Locker (synthetic hackathon data; not officially ABDM certified).
                      </p>
                    </div>
                  </div>

                  <div className="card p-5">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                      <ShieldCheck size={14} /> Consent &amp; Access Audit Log
                    </p>
                    {consentAudit.length ? (
                      <ul className="mt-2.5 space-y-1.5 text-xs text-navy-700">
                        {consentAudit.map((log) => (
                          <li key={log.id} className="flex items-center justify-between rounded-lg bg-navy-50 px-3 py-1.5">
                            <span className="font-semibold">{log.action.replace(/_/g, ' ')}</span>
                            <span className="text-[11px] text-navy-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-navy-500">
                        No external caregiver access granted yet. Share or revoke consent anytime from your active token tracker.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* TAB 2: Full Historical Consultations Across All Dates */}
            {tab === 'visits' && (
              <section className="space-y-4">
                {combinedVisits.length === 0 ? (
                  <div className="card p-10 text-center">
                    <Clock size={34} className="mx-auto text-brand-600" />
                    <p className="mt-3 text-base font-bold text-navy-950">No consultations recorded yet</p>
                    <Link to="/check-in" className="btn-primary mt-5 inline-flex">
                      Book Your First Appointment <ArrowRight size={16} />
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {combinedVisits.map((t) => {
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
                                <p className="mt-0.5 text-xs font-semibold text-navy-500">
                                  {new Date(t.created_at).toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </div>
                              <StatusBadge status={t.status} />
                            </div>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                              <DepartmentBadge deptId={t.departmentId} departments={departments} />
                              {t.vitals && <AcuityBadge acuity={t.vitals.acuity} />}
                            </div>

                            <div className="mt-4 space-y-1.5 text-xs text-navy-700">
                              <p className="font-semibold text-navy-900">{t.visitReason}</p>
                              <p className="flex items-center gap-1.5">
                                <MapPin size={14} className="text-crimson-500" /> {t.room ?? dept?.defaultRoom} (
                                {t.floor ?? dept?.floor})
                              </p>
                              {doc && (
                                <p className="flex items-center gap-1.5">
                                  <Stethoscope size={14} className="text-brand-600" /> {doc.name}
                                </p>
                              )}
                              {t.vitals && (
                                <p className="flex items-center gap-1.5 font-semibold text-brand-700">
                                  <Activity size={14} /> BP {t.vitals.bp} · Pulse {t.vitals.pulse} · SpO₂ {t.vitals.spo2}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mt-5 border-t border-navy-100 pt-4">
                            <Link to={`/track/${t.id}`} className="btn-secondary w-full !py-2 text-xs">
                              View Token Details <ArrowRight size={14} />
                            </Link>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            )}

            {/* TAB 3: AIIMS-Style Family Profiles (Up to 6 Members) */}
            {tab === 'family' && (
              <section className="grid gap-6 lg:grid-cols-12">
                <div className="card p-6 lg:col-span-7">
                  <h2 className="text-lg font-extrabold text-navy-950">Registered Family Members ({familyMembers.length}/6)</h2>
                  <p className="mt-1 text-xs text-navy-500">
                    Manage up to 6 family members under one account for 1-tap OPD booking.
                  </p>
                  <div className="mt-4 space-y-2.5">
                    {familyMembers.length === 0 ? (
                      <p className="rounded-xl bg-navy-50 p-6 text-center text-sm text-navy-500">
                        No family members added yet. Add parents, spouse, or children on the right.
                      </p>
                    ) : (
                      familyMembers.map((m) => (
                        <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-navy-50 p-4 ring-1 ring-navy-100">
                          <div>
                            <p className="font-bold text-navy-950">
                              {m.name} ({m.age} yrs · {m.gender})
                            </p>
                            <p className="text-xs font-semibold text-brand-700">{m.relation}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => bookForMember(m)}
                              className="btn-primary !px-3 !py-1.5 text-xs"
                            >
                              Book OPD
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFamily(m.id)}
                              className="btn-danger !px-2.5 !py-1.5 text-xs"
                              aria-label={`Remove ${m.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <form onSubmit={handleAddFamily} className="card space-y-3.5 p-6 lg:col-span-5">
                  <h3 className="font-bold text-navy-950">Add Family Member</h3>
                  <label className="block text-xs font-bold text-navy-600">
                    Full Name
                    <input
                      type="text"
                      required
                      value={famName}
                      onChange={(e) => setFamName(e.target.value)}
                      placeholder="e.g. Sunita Devi"
                      className="mt-1 w-full rounded-xl bg-navy-50 px-3 py-2.5 text-sm ring-1 ring-navy-100"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block text-xs font-bold text-navy-600">
                      Age (Years)
                      <input
                        type="number"
                        required
                        min={1}
                        max={115}
                        value={famAge}
                        onChange={(e) => setFamAge(e.target.value)}
                        placeholder="64"
                        className="mt-1 w-full rounded-xl bg-navy-50 px-3 py-2.5 text-sm ring-1 ring-navy-100"
                      />
                    </label>
                    <label className="block text-xs font-bold text-navy-600">
                      Gender
                      <select
                        value={famGender}
                        onChange={(e) => setFamGender(e.target.value as Gender)}
                        className="mt-1 w-full rounded-xl bg-navy-50 px-3 py-2.5 text-sm font-semibold ring-1 ring-navy-100"
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                  </div>
                  <label className="block text-xs font-bold text-navy-600">
                    Relation
                    <select
                      value={famRel}
                      onChange={(e) => setFamRel(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-navy-50 px-3 py-2.5 text-sm font-semibold ring-1 ring-navy-100"
                    >
                      <option value="Parent">Parent</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Child">Child</option>
                      <option value="Sibling">Sibling</option>
                    </select>
                  </label>
                  <button type="submit" disabled={familyMembers.length >= 6} className="btn-primary w-full">
                    <Plus size={16} /> Add to Family Vault
                  </button>
                  <p className="flex items-center gap-1.5 text-[11px] text-navy-500">
                    <ShieldCheck size={13} className="text-brand-600" /> Protected by Supabase Row Level Security.
                  </p>
                </form>
              </section>
            )}
          </>
        )}
      </main>

      <div className="print:hidden">
        <HospitalFooter />
      </div>
    </div>
  )
}

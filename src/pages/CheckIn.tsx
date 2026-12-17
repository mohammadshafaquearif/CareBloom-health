import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRoundCheck,
  Video,
} from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { ErrorBox, LanguageToggle } from '../components/ui'
import { COPY } from '../lib/i18n'
import { analyzeSymptomsWithAi, type TriageSuggestion } from '../lib/ai'
import {
  avgServiceMinutes,
  bookAppointmentSlot,
  clearSavedTicket,
  createCheckIn,
  getSavedLang,
  getSavedTicket,
  getVisitorProfile,
  saveLang,
  saveTicket,
  useHospitalStore,
} from '../lib/queue'
import {
  AGE_GROUPS,
  SAMPLE_BOOKINGS,
  TIME_SLOTS,
  ageGroupFromAge,
  type AgeGroup,
  type ConsultChannel,
  type Language,
  type Priority,
  type VisitMode,
} from '../lib/types'

const VISIT_REASONS = ['New Consultation', 'Follow-up Visit', 'Report Review', 'Preventive Health Check']

export default function CheckIn() {
  const nav = useNavigate()
  const [searchParams] = useSearchParams()
  const { hospital, departments, doctors, rows, appointments, loading } = useHospitalStore()
  const activeDepts = useMemo(() => departments.filter((d) => d.active), [departments])

  const savedProfile = useMemo(() => getVisitorProfile(), [])
  const paramDept = searchParams.get('dept')
  const paramDoctor = searchParams.get('doctor')

  const todayStr = new Date().toISOString().slice(0, 10)
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().slice(0, 10)

  const [lang, setLang] = useState<Language>(getSavedLang)
  const [visitMode, setVisitMode] = useState<VisitMode>('walk_in')
  const [consultChannel, setConsultChannel] = useState<ConsultChannel>(savedProfile?.consultChannel ?? 'hospital')
  const [bookingRef, setBookingRef] = useState('')
  const [lookupHint, setLookupHint] = useState<string | null>(null)
  const [slotDate, setSlotDate] = useState(todayStr)
  const [slotTime, setSlotTime] = useState(TIME_SLOTS[0])
  const [departmentId, setDepartmentId] = useState<string>(
    paramDept && activeDepts.some((d) => d.id === paramDept)
      ? paramDept
      : savedProfile?.departmentId ?? activeDepts[0]?.id ?? 'cardiac',
  )
  const [doctorId, setDoctorId] = useState<string>(paramDoctor ?? '')
  const [visitReason, setVisitReason] = useState<string>(VISIT_REASONS[0])
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(
    savedProfile ? ageGroupFromAge(savedProfile.age) : 'adult',
  )
  const [patientLabel, setPatientLabel] = useState(
    savedProfile ? `${savedProfile.name} (${savedProfile.age}y)` : '',
  )
  const [seniorPriority, setSeniorPriority] = useState(Boolean(savedProfile && savedProfile.age >= 55))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [existing, setExisting] = useState<number | null>(getSavedTicket())
  const [showAiGuide, setShowAiGuide] = useState(false)
  const [symptomInput, setSymptomInput] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [aiSuggestion, setAiSuggestion] = useState<TriageSuggestion | null>(null)

  useEffect(() => {
    if (loading || !existing) return
    const match = rows.find((r) => r.id === existing)
    if (!match || match.status === 'completed' || match.status === 'cancelled') {
      clearSavedTicket()
      setExisting(null)
    }
  }, [loading, rows, existing])

  const t = COPY[lang]
  const deptDoctors = useMemo(
    () => doctors.filter((d) => d.departmentId === departmentId && d.status !== 'break'),
    [doctors, departmentId],
  )

  const takenSlots = useMemo(() => {
    const docKey = doctorId || deptDoctors[0]?.id || null
    if (!docKey) return new Set<string>()
    return new Set(
      appointments
        .filter((a) => a.doctorId === docKey && a.slotDate === slotDate && a.status !== 'cancelled')
        .map((a) => a.slotTime),
    )
  }, [appointments, doctorId, deptDoctors, slotDate])

  const switchLang = (l: Language) => {
    setLang(l)
    saveLang(l)
  }

  const pickDepartment = (id: string) => {
    setDepartmentId(id)
    setDoctorId('')
  }

  const pickAge = (g: AgeGroup) => {
    setAgeGroup(g)
    setSeniorPriority(g === 'senior')
  }

  function lookupAppointment(code: string) {
    const normalized = code.trim().toUpperCase()
    setBookingRef(normalized)
    const liveAppt = appointments.find((a) => a.bookingCode === normalized)
    if (liveAppt) {
      setDepartmentId(liveAppt.departmentId)
      if (liveAppt.doctorId) setDoctorId(liveAppt.doctorId)
      setSlotDate(liveAppt.slotDate)
      setSlotTime(liveAppt.slotTime)
      setConsultChannel(liveAppt.consultChannel)
      setLookupHint(`Booked Slot Verified: ${liveAppt.slotDate} at ${liveAppt.slotTime}`)
      return
    }
    const found = SAMPLE_BOOKINGS[normalized]
    if (found) {
      setDepartmentId(found.departmentId)
      setDoctorId(found.doctorId)
      setAgeGroup(found.age_group)
      setSeniorPriority(found.age_group === 'senior')
      setPatientLabel(found.patientLabel)
      setVisitReason(found.visitReason)
      setLookupHint(`Appointment matched: ${found.visitReason} (${found.patientLabel})`)
    } else {
      setLookupHint(null)
    }
  }

  async function handleCheckIn() {
    if (busy) return
    setBusy(true)
    setError(null)

    let finalBookingRef = bookingRef.trim() || null
    const chosenDoctor = doctorId || deptDoctors[0]?.id || null

    if (visitMode === 'appointment' && !finalBookingRef) {
      const slotRes = await bookAppointmentSlot({
        departmentId,
        doctorId: chosenDoctor,
        slotDate,
        slotTime,
        consultChannel,
      })
      if (slotRes.error || !slotRes.bookingCode) {
        setError(slotRes.error ?? 'Could not reserve time slot.')
        setBusy(false)
        return
      }
      finalBookingRef = slotRes.bookingCode
    }

    const priority: Priority = seniorPriority
      ? 'senior'
      : visitMode === 'appointment'
        ? 'appointment'
        : 'standard'

    const res = await createCheckIn({
      departmentId,
      doctorId: chosenDoctor,
      visitMode,
      visitReason: visitMode === 'appointment' ? `${visitReason} (${slotTime})` : visitReason,
      bookingRef: visitMode === 'appointment' ? finalBookingRef : null,
      patientLabel: patientLabel.trim() || null,
      age_group: ageGroup,
      priority,
      consultChannel,
    })

    if (res.error || !res.ticket) {
      setError(res.error ?? 'Could not complete check-in. Please try again.')
      setBusy(false)
      return
    }
    saveTicket(res.ticket.id)
    nav(`/track/${res.ticket.id}?new=1`)
  }

  return (
    <div className="min-h-screen bg-navy-50">
      <HospitalNavbar profile={savedProfile} />

      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 pt-6">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          {hospital.name} · OPD Appointment &amp; Token Desk
        </p>
        <LanguageToggle lang={lang} onChange={switchLang} />
      </div>

      <main className="mx-auto grid max-w-7xl gap-6 px-5 py-6 lg:grid-cols-12">
        {/* Left 7 Cols */}
        <section className="card border-t-4 border-t-brand-600 p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <UserRoundCheck size={24} />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-navy-950 sm:text-2xl">{t.checkinTitle}</h1>
              <p className="text-sm text-navy-500">{t.checkinSub}</p>
            </div>
          </div>

          {existing ? (
            <div className="mt-6 space-y-3">
              <div className="rounded-xl bg-brand-50 p-4 ring-1 ring-brand-200">
                <p className="flex items-center gap-2 text-sm font-semibold text-brand-700">
                  <CheckCircle2 size={16} /> {t.alreadyIn}
                </p>
                <p className="mt-1 text-sm text-navy-700">
                  {t.yourTicketIs} <b>#{existing}</b>
                </p>
              </div>
              <Link to={`/track/${existing}`} className="btn-primary w-full">
                {t.trackBtn} <ArrowRight size={16} />
              </Link>
              <button
                type="button"
                className="w-full text-center text-sm font-medium text-navy-500 underline"
                onClick={() => {
                  clearSavedTicket()
                  setExisting(null)
                }}
              >
                {t.notMe}
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {/* Visit Type */}
              <div className="grid grid-cols-1 gap-2 rounded-xl bg-navy-50 p-1 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setVisitMode('walk_in')}
                  className={`rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
                    visitMode === 'walk_in' ? 'bg-white text-brand-600 shadow-sm' : 'text-navy-600'
                  }`}
                >
                  {t.walkInTab}
                </button>
                <button
                  type="button"
                  onClick={() => setVisitMode('appointment')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
                    visitMode === 'appointment' ? 'bg-white text-brand-600 shadow-sm' : 'text-navy-600'
                  }`}
                >
                  <CalendarCheck size={15} className="text-crimson-500" />
                  {t.appointmentTab}
                </button>
              </div>

              {/* Consultation Channel: Physical OPD vs Video Room */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setConsultChannel('hospital')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold ring-1 transition ${
                    consultChannel === 'hospital'
                      ? 'bg-navy-950 text-white ring-navy-950'
                      : 'bg-navy-50 text-navy-700 ring-navy-100'
                  }`}
                >
                  <Building2 size={14} /> In-Hospital OPD Visit
                </button>
                <button
                  type="button"
                  onClick={() => setConsultChannel('video')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold ring-1 transition ${
                    consultChannel === 'video'
                      ? 'bg-navy-950 text-white ring-navy-950'
                      : 'bg-navy-50 text-navy-700 ring-navy-100'
                  }`}
                >
                  <Video size={14} /> Video Consult (Live Room)
                </button>
              </div>

              {/* Real Appointment Slot Selector + Code Lookup */}
              {visitMode === 'appointment' && (
                <div className="space-y-4 rounded-xl bg-brand-50/70 p-4 ring-1 ring-brand-200">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-brand-700">
                        Select Time Slot (Auto-Checks Availability)
                      </span>
                      <div className="flex gap-1.5 text-xs font-bold">
                        {[
                          { label: 'Today', val: todayStr },
                          { label: 'Tomorrow', val: tomorrowStr },
                        ].map((d) => (
                          <button
                            key={d.val}
                            type="button"
                            onClick={() => setSlotDate(d.val)}
                            className={`rounded-lg px-2.5 py-1 ${
                              slotDate === d.val ? 'bg-brand-600 text-white' : 'bg-white text-navy-700 ring-1 ring-navy-100'
                            }`}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {TIME_SLOTS.map((slot) => {
                        const taken = takenSlots.has(slot)
                        const active = slotTime === slot && !taken
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={taken}
                            onClick={() => setSlotTime(slot)}
                            className={`rounded-xl py-2 text-xs font-bold ring-1 transition ${
                              taken
                                ? 'cursor-not-allowed bg-slate-100 text-slate-400 line-through ring-slate-200'
                                : active
                                  ? 'bg-brand-600 text-white ring-brand-600'
                                  : 'bg-white text-navy-800 ring-navy-100 hover:bg-brand-50'
                            }`}
                          >
                            {slot}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <label className="block text-xs font-bold uppercase tracking-wide text-brand-700">
                    Or Enter Existing Booking ID (Optional)
                    <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={bookingRef}
                        onChange={(e) => lookupAppointment(e.target.value)}
                        placeholder={t.bookingRefPlaceholder}
                        className="flex-1 rounded-xl border-0 bg-white px-3.5 py-2 text-sm font-bold uppercase text-navy-950 ring-1 ring-brand-200"
                      />
                      <button
                        type="button"
                        onClick={() => lookupAppointment('NH-4021')}
                        className="btn-secondary !px-3 !py-2 text-xs"
                      >
                        <Search size={14} /> Sample NH-4021
                      </button>
                    </div>
                  </label>
                  {lookupHint && (
                    <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <CheckCircle2 size={14} /> {lookupHint}
                    </p>
                  )}
                </div>
              )}

              {/* Collapsible AI Symptom Navigator */}
              <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-3.5">
                <button
                  type="button"
                  onClick={() => setShowAiGuide((v) => !v)}
                  className="flex w-full items-center justify-between text-left text-xs font-extrabold text-brand-700"
                >
                  <span className="flex items-center gap-1.5">
                    <Sparkles size={14} /> Not sure which department? Describe symptoms for AI guidance
                  </span>
                  <span className="text-[11px] font-bold underline">{showAiGuide ? 'Hide' : 'Open Guide'}</span>
                </button>
                {showAiGuide && (
                  <div className="mt-3 space-y-2.5">
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={symptomInput}
                        onChange={(e) => setSymptomInput(e.target.value)}
                        placeholder="e.g. persistent fever with sore throat, knee swelling, migraine…"
                        className="flex-1 rounded-xl border-0 bg-white px-3.5 py-2 text-xs font-medium text-navy-950 ring-1 ring-brand-200 focus:outline-none focus:ring-2 focus:ring-brand-600"
                      />
                      <button
                        type="button"
                        disabled={!symptomInput.trim() || aiBusy}
                        onClick={async () => {
                          setAiBusy(true)
                          try {
                            const res = await analyzeSymptomsWithAi(symptomInput.trim(), lang)
                            setAiSuggestion(res)
                            if (activeDepts.some((d) => d.id === res.departmentId)) {
                              pickDepartment(res.departmentId)
                            }
                            if (res.urgency === 'priority' || res.urgency === 'emergency') {
                              setSeniorPriority(true)
                            }
                          } finally {
                            setAiBusy(false)
                          }
                        }}
                        className="btn-primary !py-2 text-xs"
                      >
                        <Sparkles size={13} /> {aiBusy ? 'Matching…' : 'Recommend Specialty'}
                      </button>
                    </div>
                    {aiSuggestion && (
                      <div className="rounded-xl bg-white p-3 text-xs ring-1 ring-brand-100">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-brand-700">
                            Selected: {aiSuggestion.departmentName}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              aiSuggestion.urgency === 'emergency'
                                ? 'bg-crimson-50 text-crimson-700'
                                : aiSuggestion.urgency === 'priority'
                                  ? 'bg-amber-50 text-amber-800'
                                  : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {aiSuggestion.urgency} · {aiSuggestion.source === 'gemini' ? 'Gemini AI' : 'Smart Guide'}
                          </span>
                        </div>
                        <p className="mt-1 text-navy-700">{aiSuggestion.summary}</p>
                        <p className="mt-1 text-navy-500">Prep tip: {aiSuggestion.prepAdvice}</p>
                        {aiSuggestion.urgency === 'emergency' && (
                          <p className="mt-1.5 flex items-center gap-1 font-bold text-crimson-700">
                            <AlertTriangle size={12} /> Urgent symptom flagged — please alert Emergency Reception on arrival.
                          </p>
                        )}
                        <p className="mt-1.5 text-[10px] text-navy-400">
                          Navigation guidance only, not a medical diagnosis.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Specialty */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-navy-500">{t.chooseDepartment}</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeDepts.map((d) => {
                    const active = departmentId === d.id
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => pickDepartment(d.id)}
                        className={`rounded-xl p-3 text-left transition ring-1 ${
                          active
                            ? 'bg-brand-600 text-white ring-brand-600 shadow-sm'
                            : 'bg-navy-50 text-navy-900 ring-navy-100 hover:bg-brand-50'
                        }`}
                      >
                        <p className="text-sm font-bold">{lang === 'hi' ? d.nameHi : d.name}</p>
                        <p className={`text-xs ${active ? 'text-brand-100' : 'text-navy-500'}`}>
                          {d.floor} · ~{d.defaultMinutes}m avg
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Doctor & Reason */}
              <div className="grid gap-3 sm:grid-cols-2">
                {deptDoctors.length > 0 && (
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-navy-500">
                      <Stethoscope size={13} className="text-brand-600" /> {t.chooseDoctor}
                    </p>
                    <select
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value)}
                      className="w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm font-semibold text-navy-900 ring-1 ring-navy-100"
                    >
                      <option value="">{t.anyDoctor}</option>
                      {deptDoctors.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name} ({doc.room})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-500">{t.chooseReason}</p>
                  <select
                    value={visitReason}
                    onChange={(e) => setVisitReason(e.target.value)}
                    className="w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm font-semibold text-navy-900 ring-1 ring-navy-100"
                  >
                    {VISIT_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Age Group */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-navy-500">{t.chooseAge}</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(Object.keys(AGE_GROUPS) as AgeGroup[]).map((g) => {
                    const meta = AGE_GROUPS[g]
                    const active = ageGroup === g
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => pickAge(g)}
                        className={`rounded-xl p-3 text-left transition ring-1 ${
                          active
                            ? 'bg-navy-950 text-white ring-navy-950 shadow-sm'
                            : 'bg-navy-50 text-navy-900 ring-navy-100 hover:bg-brand-50'
                        }`}
                      >
                        <p className="text-sm font-bold">{lang === 'hi' ? meta.labelHi : meta.label}</p>
                        <p className={`text-[11px] ${active ? 'text-slate-300' : 'text-navy-500'}`}>{meta.range}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-navy-600">
                  {t.optionalInitials}
                  <input
                    type="text"
                    maxLength={16}
                    value={patientLabel}
                    onChange={(e) => setPatientLabel(e.target.value)}
                    placeholder="e.g. Rajesh K."
                    className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2 text-sm text-navy-950 ring-1 ring-navy-100"
                  />
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-crimson-50 p-3 text-xs text-navy-900 ring-1 ring-crimson-100">
                  <input
                    type="checkbox"
                    checked={seniorPriority}
                    onChange={(e) => setSeniorPriority(e.target.checked)}
                    className="h-4 w-4 rounded accent-crimson-500"
                  />
                  <HeartHandshake size={16} className="shrink-0 text-crimson-500" />
                  <span className="font-semibold">{t.prioritySenior}</span>
                </label>
              </div>

              {error && <ErrorBox message={error} />}

              <button onClick={handleCheckIn} disabled={busy} className="btn-primary w-full py-4 text-base">
                {busy ? t.checkingIn : t.checkinBtn}
              </button>

              <p className="flex items-center justify-center gap-2 text-xs text-navy-500">
                <ShieldCheck size={14} className="text-brand-600" /> Private clinical info is protected via RLS (`queue_clinical`).
              </p>
            </div>
          )}
        </section>

        {/* Right 5 Cols */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-navy-950">
              <Clock size={18} className="text-brand-600" /> Live Department Wait Board
            </h2>
            <p className="mt-1 text-xs text-navy-500">Real-time OPD wait &amp; specialist availability across wings.</p>

            <div className="mt-4 space-y-2.5">
              {activeDepts.map((d) => {
                const count = rows.filter(
                  (r) => (r.status === 'waiting' || r.status === 'triage') && r.departmentId === d.id,
                ).length
                const pace = avgServiceMinutes(rows, d.id, departments)
                const est = count * pace
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => pickDepartment(d.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left transition ring-1 ${
                      departmentId === d.id
                        ? 'bg-brand-50 ring-brand-600'
                        : 'bg-navy-50 ring-navy-100 hover:bg-white'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-navy-950">{d.name}</p>
                      <p className="text-xs text-navy-500">{d.floor}</p>
                    </div>
                    <div className="text-right">
                      <span className="block text-sm font-extrabold text-brand-600">
                        {est === 0 ? '<5 min' : `~${est} min`}
                      </span>
                      <span className="text-[11px] font-semibold text-navy-500">{count} waiting</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-navy-950">
              <Stethoscope size={18} className="text-crimson-500" /> Available Specialists Today
            </h3>
            <div className="mt-3 space-y-2.5">
              {doctors.slice(0, 5).map((doc) => (
                <div key={doc.id} className="flex items-center justify-between rounded-xl bg-navy-50 px-3.5 py-2.5 text-xs">
                  <div>
                    <p className="font-bold text-navy-950">{doc.name}</p>
                    <p className="text-navy-500">
                      {doc.qualification} · {doc.room}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700 ring-1 ring-emerald-200">
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>
      <HospitalFooter />
    </div>
  )
}

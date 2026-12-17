import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Gamepad2,
  HeartHandshake,
  HeartPulse,
  MapPin,
  Monitor,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
  Video,
  Volume2,
  X,
} from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { Confetti, Plant } from '../components/Plant'
import { MascotSays } from '../components/Mascot'
import { DOCTOR_EXTRA, HEALTH_PACKAGES, HERO_SLIDES, SPECIALTY_DETAILS } from '../lib/hospitalCatalog'
import { analyzeSymptomsWithAi, type TriageSuggestion } from '../lib/ai'
import {
  avgServiceMinutes,
  clearVisitorProfile,
  getSavedTicket,
  getVisitorProfile,
  saveVisitorProfile,
  useHospitalStore,
} from '../lib/queue'
import {
  AGE_GROUPS,
  CAMPUSES,
  ageGroupFromAge,
  type AgeGroup,
  type ConsultChannel,
  type Gender,
  type VisitorProfile,
} from '../lib/types'

const START = 5

function WelcomeIntakeModal({
  initial,
  departments,
  onSave,
  onDismiss,
}: {
  initial: VisitorProfile | null
  departments: ReturnType<typeof useHospitalStore>['departments']
  onSave: (p: VisitorProfile) => void
  onDismiss: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [ageStr, setAgeStr] = useState(initial?.age ? String(initial.age) : '')
  const [gender, setGender] = useState<Gender>(initial?.gender ?? 'Male')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [campus, setCampus] = useState(initial?.campus ?? CAMPUSES[0])
  const [departmentId, setDepartmentId] = useState(initial?.departmentId ?? departments[0]?.id ?? 'cardiac')
  const [consultChannel, setConsultChannel] = useState<ConsultChannel>(initial?.consultChannel ?? 'hospital')
  const [err, setErr] = useState<string | null>(null)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const cleanName = name.trim()
    const parsedAge = Number(ageStr)
    if (!cleanName) {
      setErr('Please enter the patient name.')
      return
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 115) {
      setErr('Please enter a valid patient age (1 to 115).')
      return
    }
    onSave({
      name: cleanName,
      age: Math.round(parsedAge),
      gender,
      phone: phone.trim(),
      campus,
      departmentId,
      consultChannel,
      ageGroup: ageGroupFromAge(parsedAge),
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-intake-title"
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-navy-950/65 p-4 backdrop-blur-sm"
    >
      <div className="card animate-rise w-full max-w-lg border-t-4 border-t-brand-600 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-600 text-white">
              <HeartPulse size={22} />
            </span>
            <div>
              <h2 id="patient-intake-title" className="text-xl font-extrabold text-navy-950">
                Patient Consultation &amp; OPD Intake
              </h2>
              <p className="text-xs text-navy-500">
                No login required — share basic details to tailor specialists, wait times &amp; activities.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-50"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-bold text-navy-700 sm:col-span-2">
              Patient Full Name *
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setErr(null)
                }}
                placeholder="e.g. Rajesh Sharma"
                className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3.5 py-2.5 text-sm font-medium text-navy-950 ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600"
              />
            </label>

            <label className="block text-xs font-bold text-navy-700">
              Age (Years) *
              <input
                type="number"
                required
                min={1}
                max={115}
                value={ageStr}
                onChange={(e) => {
                  setAgeStr(e.target.value)
                  setErr(null)
                }}
                placeholder="e.g. 42"
                className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3.5 py-2.5 text-sm font-bold text-navy-950 ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-bold text-navy-700">Gender</span>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(['Male', 'Female', 'Other'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`rounded-xl py-2 text-xs font-bold ring-1 transition ${
                      gender === g
                        ? 'bg-brand-600 text-white ring-brand-600'
                        : 'bg-navy-50 text-navy-700 ring-navy-100 hover:bg-brand-50'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <label className="block text-xs font-bold text-navy-700">
              Mobile Number (Optional)
              <input
                type="tel"
                maxLength={14}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3.5 py-2 text-sm text-navy-950 ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-bold text-navy-700">
              Hospital Location / Campus
              <select
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-xs font-semibold text-navy-950 ring-1 ring-navy-100"
              >
                {CAMPUSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-bold text-navy-700">
              Medical Specialty / Concern
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-xs font-semibold text-navy-950 ring-1 ring-navy-100"
              >
                {departments.filter((d) => d.active).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <span className="block text-xs font-bold text-navy-700">Consultation Preference</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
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
                <Video size={14} /> Video Consultation
              </button>
            </div>
          </div>

          {err && (
            <p className="rounded-xl bg-crimson-50 px-3 py-2 text-xs font-bold text-crimson-700 ring-1 ring-crimson-100">
              {err}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-1 sm:flex-row">
            <button type="submit" className="btn-primary flex-1 py-3 text-sm">
              Continue to Hospital Portal <ArrowRight size={16} />
            </button>
            <button type="button" onClick={onDismiss} className="btn-secondary !py-3 text-xs">
              Skip
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function InteractivePreview({ defaultAgeGroup }: { defaultAgeGroup: AgeGroup }) {
  const [ahead, setAhead] = useState(START)
  const [called, setCalled] = useState(false)
  const [age, setAge] = useState<AgeGroup>(defaultAgeGroup)
  const growth = (START - ahead) / START

  const ageFlavor: Record<AgeGroup, string> = {
    youth: 'Youth Mode: Tic-Tac-Toe AI, 8-Puzzle & Word Challenge active',
    adult: 'Adult Mode: Tic-Tac-Toe AI, 4x4 Sudoku & Breathing active',
    senior: 'Senior Mode: Large Tic-Tac-Toe, Pair Match & Wheelchair SOS active',
  }

  const say = called
    ? "It's your turn! Proceed to Tower A · 2nd Floor · Cardio OPD 201."
    : ahead === 0
      ? "You're next! Please step near Cardio OPD 201."
      : `${ahead} ahead · ${ageFlavor[age]}`

  return (
    <div className="card animate-rise border-t-4 border-t-brand-600 p-6 text-center">
      {called && <Confetti />}
      <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
        Interactive Smart OPD Companion Preview
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {(Object.keys(AGE_GROUPS) as AgeGroup[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setAge(g)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              age === g ? 'bg-brand-600 text-white' : 'bg-navy-50 text-navy-700 hover:bg-brand-50'
            }`}
          >
            {AGE_GROUPS[g].label}
          </button>
        ))}
      </div>
      <div className="mt-2 flex justify-center">
        <Plant growth={growth} bloom={called} size={145} />
      </div>
      <div className="mt-1 flex justify-center">
        <MascotSays mood={called ? 'cheer' : 'wave'}>{say}</MascotSays>
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <button className="btn-secondary !py-2" disabled={called || ahead === 0} onClick={() => setAhead(ahead - 1)}>
          Move Up Queue
        </button>
        {ahead === 0 && !called && (
          <button className="btn-crimson !py-2" onClick={() => setCalled(true)}>
            Call to OPD 201
          </button>
        )}
        {called && (
          <button
            className="btn-secondary !py-2"
            onClick={() => {
              setCalled(false)
              setAhead(START)
            }}
          >
            Replay
          </button>
        )}
      </div>
    </div>
  )
}

export default function Landing() {
  const nav = useNavigate()
  const { hospital, departments, doctors, rows } = useHospitalStore()
  const [profile, setProfile] = useState<VisitorProfile | null>(getVisitorProfile)
  const [showModal, setShowModal] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [aiTriage, setAiTriage] = useState<TriageSuggestion | null>(null)
  const [aiBusy, setAiBusy] = useState(false)
  const [activeCoeId, setActiveCoeId] = useState<string>(profile?.departmentId ?? 'cardiac')
  const [slideIdx, setSlideIdx] = useState(0)
  const [slidePaused, setSlidePaused] = useState(false)

  useEffect(() => {
    if (slidePaused) return
    const timer = window.setInterval(() => {
      setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)
    }, 5500)
    return () => window.clearInterval(timer)
  }, [slidePaused])

  const activeSlide = HERO_SLIDES[slideIdx] ?? HERO_SLIDES[0]

  const activeTicketId = useMemo(() => getSavedTicket(), [])

  const recommendedDept = useMemo(
    () => departments.find((d) => d.id === profile?.departmentId) ?? departments[0],
    [departments, profile?.departmentId],
  )
  const selectedCoe = useMemo(
    () => departments.find((d) => d.id === activeCoeId) ?? departments[0],
    [departments, activeCoeId],
  )
  const selectedCoeDetail = useMemo(
    () => SPECIALTY_DETAILS.find((s) => s.departmentId === selectedCoe?.id),
    [selectedCoe],
  )
  const selectedCoeWait = useMemo(() => {
    if (!selectedCoe) return { waiting: 0, mins: 5 }
    const waiting = rows.filter(
      (r) => (r.status === 'waiting' || r.status === 'triage') && r.departmentId === selectedCoe.id,
    ).length
    return { waiting, mins: waiting * avgServiceMinutes(rows, selectedCoe.id, departments) }
  }, [rows, selectedCoe, departments])

  function handleSaveProfile(p: VisitorProfile) {
    saveVisitorProfile(p)
    setProfile(p)
    setActiveCoeId(p.departmentId)
    setShowModal(false)
  }

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!searchQuery.trim()) {
      nav('/doctors')
      return
    }
    const q = searchQuery.toLowerCase()
    const matchDept = departments.find((d) => d.name.toLowerCase().includes(q))
    if (matchDept) nav(`/check-in?dept=${matchDept.id}`)
    else nav('/doctors')
  }

  async function handleAiSymptomGuide(customText?: string) {
    const query = (customText ?? searchQuery).trim()
    if (!query) return
    setAiBusy(true)
    try {
      const suggestion = await analyzeSymptomsWithAi(query, 'en')
      setAiTriage(suggestion)
      if (suggestion.departmentId) setActiveCoeId(suggestion.departmentId)
    } finally {
      setAiBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {showModal && (
        <WelcomeIntakeModal
          initial={profile}
          departments={departments}
          onSave={handleSaveProfile}
          onDismiss={() => setShowModal(false)}
        />
      )}

      <HospitalNavbar profile={profile} onOpenIntake={() => setShowModal(true)} />

      {/* Personalized Patient Welcome Strip */}
      {profile && recommendedDept && (
        <section className="border-b border-brand-200 bg-brand-50 px-5 py-3.5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white">
                <UserCheck size={20} />
              </span>
              <div>
                <p className="text-sm font-extrabold text-navy-950">
                  Welcome, {profile.name} ({profile.age} yrs, {profile.gender})
                  {profile.age >= 55 && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-crimson-50 px-2.5 py-0.5 text-xs font-bold text-crimson-700 ring-1 ring-crimson-100">
                      <HeartHandshake size={12} /> Senior Priority Care Enabled
                    </span>
                  )}
                </p>
                <p className="text-xs text-navy-700">
                  Preferred Campus: <b>{profile.campus}</b> · Selected Unit: <b>{recommendedDept.name}</b>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link to={`/check-in?dept=${recommendedDept.id}`} className="btn-crimson !py-2 text-xs">
                Book {recommendedDept.name} Token <ArrowRight size={14} />
              </Link>
              <button type="button" onClick={() => setShowModal(true)} className="btn-secondary !px-3 !py-2 text-xs">
                <Edit3 size={13} /> Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  clearVisitorProfile()
                  setProfile(null)
                }}
                className="text-xs font-semibold text-navy-500 underline"
              >
                Clear
              </button>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 1: Narayana-Style Full-Bleed Slideshow + Floating Search & Quick Care Dock */}
      <header
        className="relative bg-navy-950 text-white"
        onMouseEnter={() => setSlidePaused(true)}
        onMouseLeave={() => setSlidePaused(false)}
      >
        {/* Background Slideshow Layer */}
        <div className="relative min-h-[430px] overflow-hidden sm:min-h-[480px] lg:min-h-[520px]">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ${
                idx === slideIdx ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.caption}
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-brand-900/80 to-navy-950/30" />
            </div>
          ))}

          {/* Narayana-Style Left / Right Vertically Centered Slideshow Arrows */}
          <button
            type="button"
            onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            aria-label="Previous slide"
            className="absolute left-2.5 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-navy-950/45 text-white shadow-lg ring-1 ring-white/30 backdrop-blur-md transition hover:bg-white hover:text-brand-700 sm:left-5 sm:h-11 sm:w-11"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
            aria-label="Next slide"
            className="absolute right-2.5 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-navy-950/45 text-white shadow-lg ring-1 ring-white/30 backdrop-blur-md transition hover:bg-white hover:text-brand-700 sm:right-5 sm:h-11 sm:w-11"
          >
            <ChevronRight size={20} />
          </button>

          {/* Slide Foreground Content */}
          <div className="relative z-10 mx-auto flex min-h-[430px] max-w-7xl flex-col justify-between px-14 pb-20 pt-10 sm:min-h-[480px] sm:px-16 lg:min-h-[520px] lg:pb-24 lg:pt-14 2xl:px-5">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-gold-100 ring-1 ring-white/25 backdrop-blur-sm">
                  <HeartPulse size={14} className="text-crimson-400" />
                  {activeSlide.badge}
                </span>
                <span className="hidden items-center gap-1.5 rounded-full bg-navy-950/50 px-3 py-1 text-[11px] font-semibold text-brand-100 ring-1 ring-white/15 sm:inline-flex">
                  <MapPin size={12} className="text-gold-400" /> {activeSlide.caption}
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-[54px]">
                {activeSlide.title}{' '}
                <span className="block text-gold-400 sm:inline">{activeSlide.highlight}</span>
              </h1>
              <p className="mt-3.5 max-w-2xl text-sm text-brand-100 sm:text-base lg:text-lg">
                {activeSlide.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link to={activeSlide.ctaTo} className="btn-crimson px-6 py-3 text-sm shadow-lg">
                  {activeSlide.ctaLabel} <ArrowRight size={16} />
                </Link>
                <Link
                  to="/specialties"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/25"
                >
                  8 Centers of Excellence
                </Link>
              </div>
            </div>

            {/* Centered Slideshow Dots */}
            <div className="mt-8 flex items-center justify-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`View slide ${idx + 1}: ${s.title}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === slideIdx ? 'w-10 bg-gold-400' : 'w-2.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
              <span className="ml-2 text-xs font-bold tracking-wider text-white/80">
                0{slideIdx + 1} / 0{HERO_SLIDES.length}
              </span>
            </div>
          </div>
        </div>

        {/* Floating Search + AI Symptom Navigator + 4 Quick Care Dock */}
        <div className="bg-white pb-10">
          <div className="relative z-20 mx-auto -mt-12 max-w-7xl px-5">
            <div className="rounded-3xl bg-white p-4 text-navy-950 shadow-2xl ring-1 ring-navy-100 sm:p-5">
            <form onSubmit={handleQuickSearch} className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3.5 top-3.5 text-navy-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Doctor, Specialty, or Symptoms (e.g. chest tightness, migraine, knee pain)…"
                  className="w-full rounded-xl bg-navy-50 py-3 pl-10 pr-4 text-sm font-medium text-navy-950 focus:outline-none focus:ring-2 focus:ring-brand-600"
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  disabled={!searchQuery.trim() || aiBusy}
                  onClick={() => handleAiSymptomGuide()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-50 px-4 py-3 text-xs font-extrabold text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-100 disabled:opacity-50"
                >
                  <Sparkles size={15} /> {aiBusy ? 'Analyzing…' : 'AI Symptom Guide'}
                </button>
                <button type="submit" className="btn-crimson px-5 py-3 text-sm">
                  Find Doctor / Book
                </button>
              </div>
            </form>

            {aiTriage && (
              <div className="mt-4 rounded-2xl bg-brand-50/70 p-4 text-navy-950 ring-1 ring-brand-200">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-brand-600">
                        <Sparkles size={13} /> Recommended Specialty: {aiTriage.departmentName}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          aiTriage.urgency === 'emergency'
                            ? 'bg-crimson-50 text-crimson-700 ring-1 ring-crimson-200'
                            : aiTriage.urgency === 'priority'
                              ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                              : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        }`}
                      >
                        {aiTriage.urgency} care
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-navy-500 ring-1 ring-navy-100">
                        {aiTriage.source === 'gemini' ? 'Gemini 3.5 Flash Lite' : 'Clinical Triage Guide'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-navy-800">{aiTriage.summary}</p>
                    <p className="mt-1 text-xs text-navy-600">
                      <span className="font-bold text-navy-800">Before Your Visit:</span> {aiTriage.prepAdvice}
                    </p>
                    {aiTriage.urgency === 'emergency' && (
                      <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-crimson-50 px-3 py-1.5 text-xs font-bold text-crimson-700">
                        <AlertTriangle size={14} /> Urgent red-flag symptom detected — call 24x7 Emergency Desk {hospital.helpline} or proceed straight to ER.
                      </p>
                    )}
                    <p className="mt-2 text-[11px] text-navy-500">
                      For specialty navigation only, not a clinical diagnosis. Always confirm with an attending physician.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/check-in?dept=${aiTriage.departmentId}`} className="btn-primary !py-2 text-xs">
                      Book {aiTriage.departmentName} <ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setAiTriage(null)}
                      className="rounded-lg p-1.5 text-navy-400 hover:bg-white hover:text-navy-700"
                      aria-label="Close suggestion"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-navy-500">Popular Searches:</span>
              {[
                { label: 'Chest Pain / Cardiac', dept: 'cardiac' },
                { label: 'Neuro & Spine', dept: 'neuro' },
                { label: 'Joint Replacement', dept: 'ortho' },
                { label: 'Blood Lab & Imaging', dept: 'lab' },
              ].map((tag) => (
                <Link
                  key={tag.label}
                  to={`/check-in?dept=${tag.dept}`}
                  className="rounded-full bg-navy-50 px-3 py-1 font-semibold text-navy-700 ring-1 ring-navy-100 hover:bg-brand-50 hover:text-brand-700"
                >
                  {tag.label}
                </Link>
              ))}
            </div>

            <div className="mt-4 grid gap-3 border-t border-navy-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                to="/check-in"
                className="flex items-center gap-3.5 rounded-2xl bg-navy-50 p-3.5 transition hover:bg-crimson-50/70"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-crimson-50 text-crimson-500 ring-1 ring-crimson-100">
                  <CalendarCheck size={20} />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-navy-950">Book Your Appointment</h2>
                  <p className="text-xs text-navy-500">Instant OPD token &amp; slots</p>
                </div>
              </Link>

              <Link
                to="/doctors"
                className="flex items-center gap-3.5 rounded-2xl bg-navy-50 p-3.5 transition hover:bg-brand-50"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Stethoscope size={20} />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-navy-950">Consult a Doctor</h2>
                  <p className="text-xs text-navy-500">{doctors.length} specialists across COEs</p>
                </div>
              </Link>

              <Link
                to={activeTicketId ? `/track/${activeTicketId}` : '/display'}
                className="flex items-center gap-3.5 rounded-2xl bg-navy-50 p-3.5 transition hover:bg-brand-50"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Monitor size={20} />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-navy-950">
                    {activeTicketId ? `Track Token #${activeTicketId}` : 'Live Lobby TV Queue'}
                  </h2>
                  <p className="text-xs text-navy-500">Real-time room status &amp; wait care</p>
                </div>
              </Link>

              <Link
                to="/health-checks"
                className="flex items-center gap-3.5 rounded-2xl bg-navy-50 p-3.5 transition hover:bg-amber-50/70"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-navy-950">Health Checkups</h2>
                  <p className="text-xs text-navy-500">Preventive Cardiac &amp; Full Body</p>
                </div>
              </Link>
            </div>
            </div>
          </div>
        </div>
      </header>

      {/* SECTION 2: Honest Live Clinical Stats Bar */}
      <section className="border-b border-navy-100 bg-navy-50 py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 text-center sm:grid-cols-4">
          {[
            { num: `${departments.filter((d) => d.active).length}`, label: 'Active Medical Departments' },
            { num: `${doctors.length}`, label: 'Specialists & Diagnostic Units' },
            { num: `${rows.filter((r) => r.status === 'waiting' || r.status === 'triage').length}`, label: 'Patients Currently in Live Queue' },
            { num: '100%', label: 'Zero-PII Realtime OPD Transparency' },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-3xl font-extrabold text-brand-600">{item.num}</p>
              <p className="mt-1 text-xs font-semibold text-navy-700">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: Interactive Centers of Excellence Explorer */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Clinical Excellence</p>
            <h2 className="mt-1 text-3xl font-extrabold text-navy-950">Centers of Excellence</h2>
          </div>
          <Link to="/specialties" className="text-sm font-bold text-brand-600 hover:underline">
            Explore All Specialties →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-5 lg:grid-cols-2">
            {departments.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setActiveCoeId(d.id)}
                className={`rounded-2xl p-4 text-left transition ring-1 ${
                  selectedCoe?.id === d.id
                    ? 'bg-brand-600 text-white ring-brand-600 shadow-card'
                    : 'bg-navy-50 text-navy-950 ring-navy-100 hover:bg-brand-50'
                }`}
              >
                <p className="text-sm font-extrabold">{d.name}</p>
                <p className={`mt-1 text-xs ${selectedCoe?.id === d.id ? 'text-brand-100' : 'text-navy-500'}`}>
                  {d.floor}
                </p>
              </button>
            ))}
          </div>

          {selectedCoe && (
            <div className="card flex flex-col justify-between overflow-hidden border-t-4 border-t-crimson-500 lg:col-span-7">
              {selectedCoeDetail?.image && (
                <div className="relative h-44 w-full overflow-hidden bg-navy-100 sm:h-52">
                  <img
                    src={selectedCoeDetail.image}
                    alt={selectedCoe.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/20 to-transparent" />
                  <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-white">
                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                      {selectedCoeDetail.annualConsults}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson-600 px-3 py-1 text-xs font-bold shadow">
                      <Clock size={13} /> Live Queue: {selectedCoeWait.waiting} waiting (
                      {selectedCoeWait.mins === 0 ? '<5 min' : `~${selectedCoeWait.mins} min`})
                    </span>
                  </div>
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-7">
                <div>
                  <h3 className="text-2xl font-extrabold text-navy-950">{selectedCoe.name}</h3>
                  <p className="mt-1 text-sm text-navy-700">{selectedCoeDetail?.headline}</p>

                  {selectedCoeDetail && (
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-navy-500">Procedures &amp; Care</p>
                        <ul className="mt-2 space-y-1.5 text-xs text-navy-800">
                          {selectedCoeDetail.procedures.map((proc) => (
                            <li key={proc} className="flex items-center gap-1.5">
                              <CheckCircle2 size={14} className="shrink-0 text-brand-600" /> {proc}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-navy-500">Location &amp; Prep</p>
                        <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-navy-900">
                          <MapPin size={14} className="text-crimson-500" /> {selectedCoe.floor} · {selectedCoe.defaultRoom}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-navy-600">{selectedCoe.prepTip}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-navy-100 pt-5">
                  <Link to={`/check-in?dept=${selectedCoe.id}`} className="btn-crimson !py-2.5 text-xs">
                    Book {selectedCoe.name} Appointment <ArrowRight size={14} />
                  </Link>
                  <Link to="/doctors" className="btn-secondary !py-2.5 text-xs">
                    View Doctors in This Department
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: Featured Specialists Preview */}
      <section className="border-y border-navy-100 bg-navy-50 py-16">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Medical Team</p>
              <h2 className="mt-1 text-3xl font-extrabold text-navy-950">Consult Our Senior Specialists</h2>
            </div>
            <Link to="/doctors" className="text-sm font-bold text-brand-600 hover:underline">
              View All {doctors.length} Specialists →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {doctors.slice(0, 3).map((doc) => {
              const dept = departments.find((d) => d.id === doc.departmentId)
              const extra = DOCTOR_EXTRA[doc.id]
              const initials = doc.name
                .replace(/^Dr\.\s*/i, '')
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')
              return (
                <div key={doc.id} className="card flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start gap-3.5">
                      {extra?.photo ? (
                        <img
                          src={extra.photo}
                          alt={doc.name}
                          className="h-16 w-16 shrink-0 rounded-2xl object-cover object-top ring-2 ring-brand-100"
                        />
                      ) : (
                        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand-600 text-sm font-extrabold text-white">
                          {initials}
                        </span>
                      )}
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wide text-brand-600">
                          {dept?.name}
                        </span>
                        <h3 className="text-base font-extrabold text-navy-950">{doc.name}</h3>
                        <p className="text-xs text-navy-500">
                          {doc.qualification} · {extra?.experience}
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-navy-700">
                      <MapPin size={13} className="text-crimson-500" /> {doc.room} ({doc.floor})
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-navy-100 pt-4">
                    <span className="text-sm font-extrabold text-navy-950">Rs. {extra?.feeInr ?? 900}</span>
                    <Link to={`/check-in?dept=${doc.departmentId}&doctor=${doc.id}`} className="btn-primary !px-4 !py-2 text-xs">
                      Consult Doctor
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4.5: Hospital Infrastructure & Patient Experience Gallery */}
      <section className="mx-auto max-w-7xl px-5 pt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Inside Our Campus</p>
            <h2 className="mt-1 text-3xl font-extrabold text-navy-950">World-Class Clinical Infrastructure</h2>
          </div>
          <Link to="/specialties" className="text-sm font-bold text-brand-600 hover:underline">
            Tour All Facilities →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_SLIDES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSlideIdx(idx)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="group overflow-hidden rounded-2xl bg-white text-left shadow-card ring-1 ring-navy-100 transition hover:-translate-y-0.5 hover:ring-brand-200"
            >
              <div className="relative h-40 overflow-hidden bg-navy-100">
                <img
                  src={item.image}
                  alt={item.caption}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-3 right-3 text-xs font-extrabold text-white">
                  {item.caption}
                </span>
              </div>
              <div className="p-3.5">
                <p className="text-xs font-bold text-brand-600">{item.badge}</p>
                <p className="mt-1 line-clamp-2 text-xs text-navy-600">{item.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 5: Preventive Health Checkups Preview */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Preventive Care</p>
            <h2 className="mt-1 text-3xl font-extrabold text-navy-950">Popular Health Checkup Packages</h2>
          </div>
          <Link to="/health-checks" className="text-sm font-bold text-brand-600 hover:underline">
            Compare All Packages →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HEALTH_PACKAGES.map((pkg) => (
            <div key={pkg.id} className="card flex flex-col justify-between p-5">
              <div>
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                  {pkg.testsCount} Tests · {pkg.duration}
                </span>
                <h3 className="mt-3 text-base font-extrabold text-navy-950">{pkg.name}</h3>
                <p className="mt-1 text-xs text-navy-500">{pkg.recommendedFor}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-navy-100 pt-3">
                <span className="text-lg font-extrabold text-brand-600">Rs. {pkg.priceInr.toLocaleString('en-IN')}</span>
                <Link to="/health-checks" className="text-xs font-bold text-crimson-600 hover:underline">
                  Book Now →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6: Smart OPD Queue & Age-Tailored Wait Innovation */}
      <section className="border-t border-navy-100 bg-gradient-to-b from-brand-50 to-white py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-brand-600 ring-1 ring-brand-200">
              <Activity size={14} className="text-crimson-500" /> Smart OPD Flow &amp; Patient Experience Suite
            </span>
            <h2 className="text-3xl font-extrabold text-navy-950">
              From Nurse Vitals Triage to Interactive Wait Care
            </h2>
            <p className="text-base text-navy-700">
              Every patient receives a live mobile tracker with exact room navigation, dynamic wait estimates, nurse SOS
              assistance, and age-tailored brain games like <b>Tic-Tac-Toe vs Computer AI</b>, <b>8-Puzzle</b>, and{' '}
              <b>Mini Sudoku</b> that auto-pause when the doctor calls.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: Activity, title: 'Nurse Vitals & Acuity', text: 'BP, SpO2 & urgent triage before consultation' },
                { icon: Gamepad2, title: 'Tic-Tac-Toe AI & Puzzles', text: 'Engaging wait care for Youth, Adults & Seniors' },
                { icon: Volume2, title: 'Voice Lobby Signage', text: 'Audio chime + room announcement on TV screens' },
                { icon: Building2, title: 'Hospital Command Center', text: 'Floor room map, SLA alerts & CSAT analytics' },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl bg-white p-4 ring-1 ring-navy-100">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-navy-950">
                    <Icon size={16} className="text-brand-600" /> {title}
                  </p>
                  <p className="mt-1 text-xs text-navy-500">{text}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/check-in" className="btn-primary">
                Book OPD Appointment &amp; Try Live Tracker <ArrowRight size={16} />
              </Link>
              <Link to="/display" className="btn-secondary">
                <Monitor size={16} /> Open Lobby TV Display
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <InteractivePreview key={profile?.ageGroup ?? 'adult'} defaultAgeGroup={profile?.ageGroup ?? 'adult'} />
          </div>
        </div>
      </section>

      <HospitalFooter />
    </div>
  )
}

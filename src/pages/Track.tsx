import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  Accessibility,
  Activity,
  AlertCircle,
  Bell,
  BellRing,
  Building2,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Droplets,
  Hourglass,
  Info,
  MapPin,
  PauseCircle,
  PhoneCall,
  Printer,
  Star,
  Stethoscope,
  Users,
  Video,
  XCircle,
} from 'lucide-react'
import { Confetti, Plant } from '../components/Plant'
import { MascotSays } from '../components/Mascot'
import { AgePlayHub } from '../components/AgePlayHub'
import {
  AcuityBadge,
  ConnectionPill,
  DepartmentBadge,
  ErrorBox,
  LanguageToggle,
  Logo,
  PriorityBadge,
  Spinner,
  StatusBadge,
} from '../components/ui'
import { COPY } from '../lib/i18n'
import {
  clearSavedTicket,
  estimateWait,
  getSavedLang,
  getSavedTicket,
  requestAssistance,
  saveLang,
  submitFeedback,
  ticketLabel,
  useHospitalStore,
} from '../lib/queue'
import type { AssistanceType, Language } from '../lib/types'

const FEEDBACK_TAGS = ['Fast Consultation', 'Calm Waiting', 'Helpful Nursing Staff', 'Clear Room Info']

export default function Track() {
  const id = Number(useParams().id)
  const [params] = useSearchParams()
  const [lang, setLang] = useState<Language>(getSavedLang)
  const { hospital, departments, doctors, rows, feedback, loading, error, connection, reload } = useHospitalStore()

  const ticket = useMemo(() => rows.find((t) => t.id === id), [rows, id])
  const dept = useMemo(
    () => departments.find((d) => d.id === ticket?.departmentId),
    [departments, ticket?.departmentId],
  )
  const doctor = useMemo(() => doctors.find((d) => d.id === ticket?.doctorId), [doctors, ticket?.doctorId])
  const existingFeedback = useMemo(() => feedback.find((f) => f.ticketId === id), [feedback, id])

  const [dismissed, setDismissed] = useState(false)
  const [rating, setRating] = useState(0)
  const [tag, setTag] = useState('Fast Consultation')
  const [actionError, setActionError] = useState<string | null>(null)
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
  )
  const notifiedCall = useRef(false)

  const copy = COPY[lang]
  const switchLang = (l: Language) => {
    setLang(l)
    saveLang(l)
  }

  useEffect(() => {
    if (!loading && !ticket && !error && getSavedTicket() === id) {
      clearSavedTicket()
    }
  }, [loading, ticket, error, id])

  useEffect(() => {
    if (ticket?.status === 'in_service') {
      navigator.vibrate?.([220, 100, 220])
      if (!notifiedCall.current && notifPermission === 'granted' && 'Notification' in window) {
        notifiedCall.current = true
        const code = ticketLabel(ticket.id, ticket.departmentId, departments)
        const room = ticket.room ?? dept?.defaultRoom ?? 'OPD Room'
        new Notification(`CareBloom: Token ${code} Called!`, {
          body: `Please proceed to ${room}${doctor ? ` (${doctor.name})` : ''}.`,
        })
      }
    }
  }, [ticket?.status, ticket?.id, ticket?.departmentId, ticket?.room, dept?.defaultRoom, doctor, departments, notifPermission])

  async function enableNotifications() {
    if (!('Notification' in window)) return
    const res = await Notification.requestPermission()
    setNotifPermission(res)
  }

  const { ahead, minutes } = ticket ? estimateWait(rows, ticket, departments) : { ahead: 0, minutes: 0 }
  const maxAhead = useRef(0)
  maxAhead.current = Math.max(maxAhead.current, ahead)
  const progress =
    ticket?.status === 'waiting' || ticket?.status === 'triage'
      ? Math.round(((maxAhead.current - ahead + 1) / (maxAhead.current + 1)) * 100)
      : 100

  const isSeniorUI = ticket?.age_group === 'senior'

  const stageIndex =
    ticket?.status === 'completed'
      ? 4
      : ticket?.status === 'in_service'
        ? 3
        : ticket?.status === 'waiting' || ticket?.status === 'hold'
          ? 2
          : ticket?.status === 'triage'
            ? 1
            : 0

  async function sendRating(stars: number) {
    setActionError(null)
    setRating(stars)
    const res = await submitFeedback(id, stars, tag)
    if (!res.ok) setActionError(res.error ?? 'Could not submit rating.')
    reload()
  }

  async function triggerAssist(type: AssistanceType) {
    if (!ticket) return
    setActionError(null)
    const nextType = ticket.assistanceAlert === type ? null : type
    const res = await requestAssistance(ticket.id, nextType)
    if (!res.ok) {
      setActionError(res.error ?? 'Could not notify reception desk.')
      return
    }
    reload()
  }

  return (
    <div className="min-h-screen bg-navy-50">
      <div className="bg-brand-600 px-5 py-2 text-xs font-semibold text-white print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Building2 size={14} className="text-gold-400" />
            {hospital.name} · {hospital.branch}
          </span>
          <span className="flex items-center gap-2">
            <PhoneCall size={13} /> 24x7 Emergency &amp; Helpline: {hospital.helpline}
          </span>
        </div>
      </div>

      <header className="border-b border-navy-100 bg-white print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <Logo subtitle="Live Patient OPD Companion" />
          <div className="flex flex-wrap items-center gap-2.5">
            {notifPermission === 'default' && (
              <button
                type="button"
                onClick={enableNotifications}
                className="inline-flex items-center gap-1.5 rounded-full bg-crimson-50 px-3 py-1 text-xs font-bold text-crimson-700 ring-1 ring-crimson-100 hover:bg-crimson-100"
              >
                <Bell size={13} /> Enable Turn Alerts
              </button>
            )}
            {notifPermission === 'granted' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                <BellRing size={13} /> Alerts On
              </span>
            )}
            <LanguageToggle lang={lang} onChange={switchLang} />
            <ConnectionPill state={connection} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-7">
        {loading && <Spinner label="Finding your hospital token…" />}
        {error && <ErrorBox message="Unable to reach hospital servers. Retrying automatically…" />}
        {actionError && <div className="mb-4"><ErrorBox message={actionError} /></div>}

        {!loading && !ticket && !error && (
          <div className="card mx-auto max-w-md p-8 text-center">
            <XCircle className="mx-auto text-navy-500" size={36} />
            <h1 className="mt-3 text-xl font-bold">Token not found</h1>
            <p className="mt-1 text-navy-500">This token may be from an earlier session.</p>
            <Link to="/check-in" onClick={() => clearSavedTicket()} className="btn-primary mt-5 w-full">
              Book Appointment / Check-in
            </Link>
          </div>
        )}

        {ticket && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left 7 Cols */}
            <div className="space-y-5 lg:col-span-7">
              {params.get('new') && (ticket.status === 'waiting' || ticket.status === 'triage') && (
                <div className="animate-rise rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700 ring-1 ring-brand-200 print:hidden">
                  <CheckCircle2 className="mr-1.5 inline" size={16} />
                  OPD token active at <b>{hospital.name}</b>. Room call updates appear here automatically.
                </div>
              )}

              {ticket.status === 'in_service' && !dismissed && <Confetti />}
              {ticket.status === 'in_service' && !dismissed && (
                <div
                  role="alert"
                  className="animate-ring rounded-2xl bg-crimson-500 p-6 text-center text-white shadow-card print:hidden"
                >
                  <BellRing className="mx-auto" size={36} />
                  <p className="mt-2 text-2xl font-extrabold">{copy.yourTurn}</p>
                  <p className="mt-1 text-crimson-50">
                    {ticket.consultChannel === 'video'
                      ? 'Your Video Consultation Room is ready!'
                      : (
                        <>
                          {copy.headTo} <b>{ticket.room ?? dept?.defaultRoom}</b> ({ticket.floor ?? dept?.floor})
                        </>
                      )}
                  </p>
                  {doctor && <p className="mt-0.5 text-xs font-semibold text-white/90">{doctor.name}</p>}
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {ticket.consultChannel === 'video' && ticket.videoRoomUrl && (
                      <a
                        href={ticket.videoRoomUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-1.5 text-sm font-bold text-brand-700"
                      >
                        <Video size={16} /> Join Video Call Now
                      </a>
                    )}
                    <button
                      type="button"
                      className="rounded-lg bg-white/15 px-5 py-1.5 text-sm font-bold text-white"
                      onClick={() => setDismissed(true)}
                    >
                      {copy.gotIt}
                    </button>
                  </div>
                </div>
              )}

              {/* Primary Token Card */}
              <div className="card animate-rise border-t-4 border-t-brand-600 p-6 sm:p-8">
                <div className="flex items-center justify-between text-xs font-semibold text-navy-500">
                  <span>{hospital.name}</span>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-brand-600 hover:bg-brand-50 print:hidden"
                  >
                    <Printer size={14} /> Print OPD Slip
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-navy-500">OPD Token Number</p>
                    <p className={`mt-1 font-extrabold tracking-tight text-brand-600 ${isSeniorUI ? 'text-5xl sm:text-7xl' : 'text-5xl sm:text-6xl'}`}>
                      {ticketLabel(ticket.id, ticket.departmentId, departments)}
                    </p>
                    {(ticket.patientLabel || ticket.visitReason) && (
                      <p className="mt-1 text-sm font-semibold text-navy-600">
                        {ticket.patientLabel ? `${ticket.patientLabel} · ` : ''}
                        {ticket.visitReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <StatusBadge status={ticket.status} />
                    <DepartmentBadge deptId={ticket.departmentId} departments={departments} />
                    <PriorityBadge priority={ticket.priority} />
                    {ticket.vitals && <AcuityBadge acuity={ticket.vitals.acuity} />}
                  </div>
                </div>

                {/* 5-Stage Stepper */}
                <div className="mt-6 grid grid-cols-5 gap-1 text-center text-[10px] font-bold sm:gap-1.5 sm:text-[11px]">
                  {['Check-In', 'Vitals', 'Queue', 'Doctor', 'Complete'].map((lbl, idx) => (
                    <div key={lbl} className="space-y-1.5">
                      <div className={`h-2 rounded-full ${idx <= stageIndex ? 'bg-brand-600' : 'bg-navy-100'}`} />
                      <span className={idx <= stageIndex ? 'text-brand-600' : 'text-navy-500'}>{lbl}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-navy-700">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1.5 ring-1 ring-navy-100">
                    <MapPin size={14} className="text-crimson-500" /> {ticket.floor ?? dept?.floor}
                  </span>
                  {doctor && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1.5 ring-1 ring-navy-100">
                      <Stethoscope size={14} className="text-brand-600" /> {doctor.name} ({doctor.qualification})
                    </span>
                  )}
                  {ticket.consultChannel === 'video' && ticket.videoRoomUrl && (
                    <a
                      href={ticket.videoRoomUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1.5 text-white hover:bg-brand-700"
                    >
                      <Video size={14} /> Join Video Room
                    </a>
                  )}
                </div>

                {ticket.status === 'triage' && (
                  <div className="mt-4 rounded-xl bg-brand-50 p-3.5 text-sm font-semibold text-brand-700 ring-1 ring-brand-200">
                    <Activity size={16} className="mr-1.5 inline text-brand-600" />
                    {copy.triageActive}
                  </div>
                )}

                {ticket.vitals && (
                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-navy-50 p-3.5 text-xs ring-1 ring-navy-100 sm:grid-cols-4">
                    <div>
                      <span className="text-navy-500">BP</span>
                      <p className="font-bold text-navy-950">{ticket.vitals.bp}</p>
                    </div>
                    <div>
                      <span className="text-navy-500">Pulse</span>
                      <p className="font-bold text-navy-950">{ticket.vitals.pulse} bpm</p>
                    </div>
                    <div>
                      <span className="text-navy-500">SpO₂</span>
                      <p className="font-bold text-navy-950">{ticket.vitals.spo2}</p>
                    </div>
                    <div>
                      <span className="text-navy-500">Temp</span>
                      <p className="font-bold text-navy-950">{ticket.vitals.temp}</p>
                    </div>
                  </div>
                )}

                {(ticket.status === 'waiting' || ticket.status === 'triage') && (
                  <>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-brand-50/70 p-4 ring-1 ring-brand-100">
                        <Users size={18} className="text-brand-600" />
                        <p className={`mt-2 font-extrabold text-navy-950 ${isSeniorUI ? 'text-4xl' : 'text-3xl'}`}>
                          {ahead}
                        </p>
                        <p className={`${isSeniorUI ? 'text-sm' : 'text-xs'} text-navy-600`}>
                          {ahead === 1 ? copy.personAhead : copy.peopleAhead}
                        </p>
                      </div>
                      <div className="rounded-xl bg-brand-50/70 p-4 ring-1 ring-brand-100">
                        <Clock size={18} className="text-brand-600" />
                        <p className={`mt-2 font-extrabold text-navy-950 ${isSeniorUI ? 'text-4xl' : 'text-3xl'}`}>
                          {minutes === 0 ? '<5' : `~${minutes}`}
                        </p>
                        <p className={`${isSeniorUI ? 'text-sm' : 'text-xs'} text-navy-600`}>{copy.estWait}</p>
                      </div>
                    </div>
                    <div className="mt-4" aria-label="Queue progress">
                      <div className="h-2.5 overflow-hidden rounded-full bg-navy-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-500 transition-all duration-700"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs font-medium text-navy-500">
                        {ahead === 0 ? copy.youreNext : copy.movingUp} · {copy.dynamicNote}
                      </p>
                    </div>
                  </>
                )}

                {ticket.status === 'in_service' && (
                  <p className="mt-5 flex items-center gap-2 text-base font-bold text-brand-700">
                    <Hourglass size={18} />
                    Proceed to <b>{ticket.room ?? dept?.defaultRoom}</b>
                  </p>
                )}

                {ticket.status === 'hold' && (
                  <p className="mt-5 flex items-center gap-2 text-sm font-medium text-purple-700">
                    <PauseCircle size={18} /> {copy.onHold}
                  </p>
                )}

                {ticket.status === 'completed' && (
                  <div className="mt-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="text-brand-600" size={32} />
                      <div>
                        <p className="font-bold text-navy-950">Consultation completed. Thank you!</p>
                        <p className="text-xs text-navy-500">Need a follow-up visit? Book your next slot anytime.</p>
                      </div>
                    </div>

                    {!existingFeedback ? (
                      <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
                        <p className="text-sm font-bold text-navy-900">{copy.rateVisit}</p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {FEEDBACK_TAGS.map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setTag(t)}
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                tag === t ? 'bg-brand-600 text-white' : 'bg-white text-navy-700 ring-1 ring-navy-100'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                        <div className="mt-3 flex gap-2">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => sendRating(s)}
                              aria-label={`Rate ${s} stars`}
                              className="rounded-lg p-1.5 transition hover:scale-110"
                            >
                              <Star
                                size={26}
                                className={
                                  s <= rating ? 'fill-gold-400 text-gold-500' : 'text-slate-300 hover:text-gold-400'
                                }
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700 ring-1 ring-brand-200">
                        <Star size={16} className="fill-gold-400 text-gold-500" />
                        {existingFeedback.rating}/5 · {copy.rateThanks}
                      </p>
                    )}
                  </div>
                )}

                {ticket.status === 'cancelled' && (
                  <p className="mt-5 text-navy-700">
                    This token was cancelled. Please contact the OPD reception desk if needed.
                  </p>
                )}
              </div>

              {/* Assistance + Clinical Prep Row */}
              {(ticket.status === 'waiting' || ticket.status === 'triage' || ticket.status === 'hold') && (
                <div className="card p-5 print:hidden">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy-500">
                    Need Assistance in the Waiting Area?
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => triggerAssist('wheelchair')}
                      className={`flex items-center justify-center gap-2 rounded-xl p-3 text-xs font-bold ring-1 transition ${
                        ticket.assistanceAlert === 'wheelchair'
                          ? 'bg-brand-600 text-white ring-brand-600'
                          : 'bg-navy-50 text-navy-800 ring-navy-100 hover:bg-brand-50'
                      }`}
                    >
                      <Accessibility size={16} /> Wheelchair
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerAssist('water')}
                      className={`flex items-center justify-center gap-2 rounded-xl p-3 text-xs font-bold ring-1 transition ${
                        ticket.assistanceAlert === 'water'
                          ? 'bg-brand-600 text-white ring-brand-600'
                          : 'bg-navy-50 text-navy-800 ring-navy-100 hover:bg-brand-50'
                      }`}
                    >
                      <Droplets size={16} /> Escort / Water
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerAssist('unwell')}
                      className={`flex items-center justify-center gap-2 rounded-xl p-3 text-xs font-bold ring-1 transition ${
                        ticket.assistanceAlert === 'unwell'
                          ? 'bg-crimson-500 text-white ring-crimson-500'
                          : 'bg-crimson-50 text-crimson-700 ring-crimson-100 hover:bg-crimson-100'
                      }`}
                    >
                      <AlertCircle size={16} /> Feel Unwell
                    </button>
                  </div>
                  {ticket.assistanceAlert && (
                    <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-bold text-crimson-600">
                      <CheckCircle2 size={14} /> Alert sent to Nursing &amp; Reception Desk. Tap again to cancel.
                    </p>
                  )}
                </div>
              )}

              {(ticket.status === 'waiting' || ticket.status === 'triage') && dept && (
                <div className="card p-5 print:hidden">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-600">
                    <Info size={14} /> {copy.prepTipTitle} ({lang === 'hi' ? dept.nameHi : dept.name})
                  </p>
                  <p className="mt-1 text-sm text-navy-700">{lang === 'hi' ? dept.prepTipHi : dept.prepTip}</p>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2 print:hidden">
                <Link to="/check-in" className="card flex items-center justify-between p-4 transition hover:ring-brand-200">
                  <div>
                    <p className="text-sm font-bold text-navy-950">Book Your Appointment</p>
                    <p className="text-xs text-navy-500">Schedule follow-up or family slot</p>
                  </div>
                  <CalendarPlus size={20} className="text-brand-600" />
                </Link>
                <Link to="/doctors" className="card flex items-center justify-between p-4 transition hover:ring-brand-200">
                  <div>
                    <p className="text-sm font-bold text-navy-950">Consult a Doctor</p>
                    <p className="text-xs text-navy-500">Browse specialists across COEs</p>
                  </div>
                  <Stethoscope size={20} className="text-crimson-500" />
                </Link>
              </div>
            </div>

            {/* Right 5 Cols */}
            <div className="space-y-5 lg:col-span-5 print:hidden">
              {(ticket.status === 'waiting' || ticket.status === 'triage' || ticket.status === 'in_service') && (
                <div className="card animate-rise p-5 text-center">
                  <div className="flex justify-center">
                    <Plant growth={Math.min(progress / 100, 0.95)} bloom={ticket.status === 'in_service'} size={140} />
                  </div>
                  <div className="flex justify-center">
                    <MascotSays mood={ticket.status === 'in_service' ? 'cheer' : 'wave'}>
                      {ticket.status === 'in_service'
                        ? `It's your turn! Proceed to ${ticket.room ?? dept?.defaultRoom}.`
                        : ahead === 0
                          ? "You're next! Almost there…"
                          : `${ahead} ahead in ${dept?.name ?? 'your department'}.`}
                    </MascotSays>
                  </div>
                </div>
              )}

              {(ticket.status === 'waiting' || ticket.status === 'triage') && (
                <AgePlayHub
                  initialAge={ticket.age_group}
                  title={copy.agePlayTitle}
                  seniorBadge={copy.seniorModeBadge}
                  almostReadyHint={copy.wrapUpHint}
                  isAlmostReady={ahead <= 1}
                />
              )}

              {(ticket.status === 'completed' || ticket.status === 'cancelled') && getSavedTicket() === id && (
                <Link to="/check-in" onClick={clearSavedTicket} className="btn-primary w-full">
                  Book New Appointment / Check In
                </Link>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

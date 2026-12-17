import { useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Clock, Maximize2, Megaphone, Volume2, VolumeX } from 'lucide-react'
import { ConnectionPill, DepartmentBadge, Logo, PriorityBadge, checkInUrl } from '../components/ui'
import { queueStats, sortWaitingQueue, ticketLabel, useHospitalStore, useTick } from '../lib/queue'

function playChimeAndSpeak(text: string) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (AudioCtx) {
      const ctx = new AudioCtx()
      const now = ctx.currentTime
      ;[587.33, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.08, now + idx * 0.18)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.18 + 0.45)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now + idx * 0.18)
        osc.stop(now + idx * 0.18 + 0.46)
      })
    }
  } catch {
    /* ignore */
  }
  try {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.94
    setTimeout(() => window.speechSynthesis.speak(u), 400)
  } catch {
    /* ignore */
  }
}

export default function Display() {
  const { hospital, departments, doctors, rows, connection } = useHospitalStore()
  useTick(15000)

  const stats = queueStats(rows, departments)
  const serving = rows.filter((t) => t.status === 'in_service')
  const upcoming = sortWaitingQueue(rows.filter((t) => t.status === 'waiting' || t.status === 'triage')).slice(0, 9)
  const [voiceOn, setVoiceOn] = useState(false)
  const announcedIds = useRef<Set<number>>(new Set())

  useEffect(() => {
    if (!voiceOn) {
      announcedIds.current = new Set(serving.map((t) => t.id))
      return
    }
    for (const t of serving) {
      if (!announcedIds.current.has(t.id)) {
        announcedIds.current.add(t.id)
        const code = ticketLabel(t.id, t.departmentId, departments).split('').join(' ')
        const dept = departments.find((d) => d.id === t.departmentId)
        const room = t.room ?? dept?.defaultRoom ?? 'OPD 201'
        playChimeAndSpeak(`Token ${code}, please proceed to ${room}`)
      }
    }
  }, [serving, voiceOn, departments])

  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="flex min-h-screen flex-col justify-between bg-navy-950 p-4 text-white sm:p-6 lg:p-9">
      <div>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <Logo light subtitle={`${hospital.name} · ${hospital.branch}`} />
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-slate-200">
              <Clock size={14} className="text-gold-400" /> Synced {nowTime}
            </span>
            <button
              type="button"
              onClick={() => {
                if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
                else document.documentElement.requestFullscreen().catch(() => {})
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-slate-200 ring-1 ring-white/20 hover:bg-white/20"
            >
              <Maximize2 size={13} /> Fullscreen
            </button>
            <button
              type="button"
              onClick={() => setVoiceOn((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ring-1 transition ${
                voiceOn
                  ? 'bg-crimson-500 text-white ring-crimson-500'
                  : 'bg-white/10 text-slate-200 ring-white/20 hover:bg-white/20'
              }`}
            >
              {voiceOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
              {voiceOn ? 'Chime + Voice Active' : 'Enable Chime & Voice'}
            </button>
            <ConnectionPill state={connection} />
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Left 2 Columns: Now Serving + Up Next */}
          <section className="flex flex-col rounded-3xl bg-gradient-to-br from-brand-600 to-brand-700 p-5 shadow-card sm:p-7 lg:col-span-2 lg:p-9">
            <div className="flex items-center justify-between">
              <p className="text-base font-extrabold uppercase tracking-widest text-brand-100">Now Serving</p>
              <span className="rounded-full bg-crimson-500 px-3 py-1 text-xs font-bold text-white">LIVE CALLS</span>
            </div>

            <div className="mt-4 grid flex-1 gap-4 sm:grid-cols-2">
              {serving.length ? (
                serving.map((t) => {
                  const dept = departments.find((d) => d.id === t.departmentId)
                  const doc = doctors.find((d) => d.id === t.doctorId)
                  return (
                    <div key={t.id} className="animate-rise rounded-3xl bg-white p-6 text-navy-950 shadow-lg">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-4xl font-extrabold leading-none tracking-tight text-brand-600 sm:text-6xl">
                          {ticketLabel(t.id, t.departmentId, departments)}
                        </span>
                        <span className="rounded-xl bg-crimson-500 px-3 py-1.5 text-sm font-extrabold text-white">
                          {t.room ?? dept?.defaultRoom}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-extrabold text-navy-900">{dept?.name}</p>
                      <p className="text-xs font-semibold text-navy-500">
                        {t.floor ?? dept?.floor} {doc ? `· ${doc.name}` : ''}
                      </p>
                    </div>
                  )
                })
              ) : (
                <div className="col-span-2 flex items-center text-3xl font-bold text-brand-100">
                  Please wait for your token to be announced
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-white/20 pt-5">
              <p className="text-sm font-bold uppercase tracking-widest text-brand-100">Up Next in Outpatient Queue</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {upcoming.length ? (
                  upcoming.map((t) => (
                    <div key={t.id} className="flex items-center gap-2.5 rounded-2xl bg-navy-950/40 px-4 py-2.5 ring-1 ring-white/15">
                      <span className="text-2xl font-extrabold text-white">
                        {ticketLabel(t.id, t.departmentId, departments)}
                      </span>
                      <div className="flex flex-col items-start gap-1">
                        <DepartmentBadge deptId={t.departmentId} departments={departments} />
                        <PriorityBadge priority={t.priority} />
                      </div>
                    </div>
                  ))
                ) : (
                  <span className="text-lg text-brand-100">No patients waiting</span>
                )}
              </div>
            </div>
          </section>

          {/* Right Column: COE Load + QR */}
          <aside className="flex flex-col items-center justify-between gap-4 rounded-3xl bg-white p-6 text-center text-navy-900">
            <div>
              <p className="text-5xl font-extrabold text-brand-600 sm:text-6xl">{stats.waiting}</p>
              <p className="text-xs font-extrabold uppercase tracking-wider text-navy-500">Patients Waiting Across COEs</p>
            </div>

            <div className="w-full space-y-1.5 text-left">
              {departments
                .filter((d) => d.active)
                .slice(0, 6)
                .map((d) => {
                  const count = rows.filter(
                    (r) => (r.status === 'waiting' || r.status === 'triage') && r.departmentId === d.id,
                  ).length
                  return (
                    <div key={d.id} className="flex items-center justify-between rounded-xl bg-navy-50 px-3 py-1.5 text-xs">
                      <span className="font-semibold text-navy-900">{d.name}</span>
                      <span className="rounded-full bg-brand-50 px-2 py-0.5 font-extrabold text-brand-600">{count}</span>
                    </div>
                  )
                })}
            </div>

            <div className="rounded-2xl p-2.5 ring-1 ring-navy-100">
              <QRCodeSVG value={checkInUrl()} size={145} fgColor="#034ea2" />
            </div>
            <div>
              <p className="text-base font-extrabold text-navy-950">Scan for Mobile Check-in</p>
              <p className="text-xs text-navy-500">Track room calls &amp; age-friendly activities</p>
            </div>
          </aside>
        </div>
      </div>

      <footer className="mt-6 flex items-center gap-3 rounded-2xl bg-brand-600/30 px-4 py-3 text-xs text-slate-100 ring-1 ring-brand-500/40 sm:px-5 sm:text-sm">
        <Megaphone size={18} className="shrink-0 text-gold-400" />
        <p className="font-medium sm:truncate">{hospital.tickerMessage}</p>
      </footer>
    </div>
  )
}

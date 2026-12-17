import { useState } from 'react'
import { AlertTriangle, Download, RefreshCw, Sparkles, Star, TrendingUp, Users } from 'lucide-react'
import { generateOpsInsightsWithAi, type OpsAiSummary } from '../../lib/ai'
import { avgServiceMinutes, minutesBetween, queueStats, ticketLabel } from '../../lib/queue'
import { detectBottlenecks } from '../../lib/simulator'
import { AGE_GROUPS, DEFAULT_DOCTORS, type AgeGroup, type Department, type Feedback, type Ticket } from '../../lib/types'

export function AnalyticsPanel({
  rows,
  departments,
  feedback,
}: {
  rows: Ticket[]
  departments: Department[]
  feedback: Feedback[]
}) {
  const avgCsat = feedback.length
    ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
    : '—'

  const ageCounts = (Object.keys(AGE_GROUPS) as AgeGroup[]).map((g) => ({
    group: g,
    meta: AGE_GROUPS[g],
    count: rows.filter((r) => r.age_group === g).length,
  }))
  const totalPatients = Math.max(1, rows.length)

  // Hourly check-in distribution across last 6 hours
  const nowHour = new Date().getHours()
  const hours = Array.from({ length: 6 }, (_, i) => (nowHour - 5 + i + 24) % 24)
  const hourlyBuckets = hours.map((h) => ({
    label: `${String(h).padStart(2, '0')}:00`,
    count: rows.filter((r) => new Date(r.created_at).getHours() === h).length,
  }))
  const maxHourCount = Math.max(1, ...hourlyBuckets.map((b) => b.count))
  const opsStats = queueStats(rows, departments)
  const bottlenecks = detectBottlenecks(rows, departments, DEFAULT_DOCTORS)

  const [aiBrief, setAiBrief] = useState<OpsAiSummary | null>(null)
  const [aiLoading, setAiLoading] = useState(false)

  async function runOpsCoPilot() {
    setAiLoading(true)
    const waitingTickets = rows.filter((r) => r.status === 'waiting')
    const triageTickets = rows.filter((r) => r.status === 'triage')
    const inServiceTickets = rows.filter((r) => r.status === 'in_service')
    const slaMap = new Map(departments.map((d) => [d.id, d.slaMinutes]))
    const activeWaiting = rows.filter((r) => r.status === 'waiting' || r.status === 'triage')
    const slaBreaches = activeWaiting.filter(
      (r) => minutesBetween(r.created_at) > (slaMap.get(r.departmentId) ?? 20),
    ).length
    const called = rows.filter((r) => r.called_at)
    const avgWait = called.length
      ? Math.round(called.reduce((acc, r) => acc + minutesBetween(r.created_at, r.called_at!), 0) / called.length)
      : null
    const deptBreakdown = departments.map((d) => ({
      name: d.name,
      waiting: activeWaiting.filter((r) => r.departmentId === d.id).length,
      slaMinutes: d.slaMinutes,
    }))
    try {
      const res = await generateOpsInsightsWithAi({
        waiting: waitingTickets.length,
        triageCount: triageTickets.length,
        inService: inServiceTickets.length,
        slaBreaches,
        avgWait,
        deptBreakdown,
      })
      setAiBrief(res)
    } finally {
      setAiLoading(false)
    }
  }

  function exportCsv() {
    const header = 'Token,Department,AgeGroup,Priority,Status,Room,WaitMinutes,CreatedAt\n'
    const body = rows
      .map((r) => {
        const wait = r.called_at ? minutesBetween(r.created_at, r.called_at) : minutesBetween(r.created_at)
        return [
          ticketLabel(r.id, r.departmentId, departments),
          r.departmentId,
          r.age_group,
          r.priority,
          r.status,
          r.room ?? '',
          wait,
          r.created_at,
        ].join(',')
      })
      .join('\n')
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `carebloom-report-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-navy-950">Hospital SLA &amp; Patient Experience Analytics</h2>
          <p className="text-sm text-navy-500">Department throughput, hourly patient flow, and CSAT feedback.</p>
        </div>
        <button type="button" onClick={exportCsv} className="btn-secondary">
          <Download size={16} /> Export CSV Report
        </button>
      </div>

      {/* Extended Statistical KPI Row (Median, P90, MAE Accuracy, Missed/Hold Rate) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-navy-500">Median Wait</p>
          <p className="mt-1 text-2xl font-extrabold text-navy-950">
            {opsStats.medianWait !== null ? `${opsStats.medianWait}m` : '—'}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-navy-500">90th Percentile Wait</p>
          <p className="mt-1 text-2xl font-extrabold text-navy-950">
            {opsStats.p90Wait !== null ? `${opsStats.p90Wait}m` : '—'}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-navy-500">Prediction MAE</p>
          <p className="mt-1 text-2xl font-extrabold text-brand-600">
            {opsStats.maeMinutes !== null ? `±${opsStats.maeMinutes}m` : '—'}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-navy-500">Hold / Missed Rate</p>
          <p className="mt-1 text-2xl font-extrabold text-navy-950">{opsStats.missedRate}%</p>
        </div>
      </div>

      {/* Advisory-Only Bottleneck Detection Engine */}
      {bottlenecks.length > 0 && (
        <div className="space-y-2">
          {bottlenecks.map((b) => (
            <div
              key={b.departmentId}
              className={`flex items-start gap-3 rounded-2xl p-4 text-xs ring-1 ${
                b.severity === 'critical'
                  ? 'bg-crimson-50 text-crimson-800 ring-crimson-200'
                  : 'bg-amber-50 text-amber-900 ring-amber-200'
              }`}
            >
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-extrabold uppercase tracking-wider">
                  Advisory Bottleneck Alert · {b.departmentName}
                </p>
                <p className="mt-0.5 font-medium">{b.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CareBloom AI Hospital Operations Co-Pilot */}
      <section className="rounded-2xl bg-gradient-to-r from-brand-900 via-brand-700 to-navy-900 p-6 text-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-400">
              <Sparkles size={14} /> AI Hospital Operations Co-Pilot
            </p>
            <h3 className="mt-1 text-lg font-extrabold">Live OPD Bottleneck &amp; Staffing Advisor</h3>
          </div>
          <button
            type="button"
            disabled={aiLoading}
            onClick={runOpsCoPilot}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-brand-700 shadow-sm transition hover:bg-brand-50 disabled:opacity-60"
          >
            <RefreshCw size={14} className={aiLoading ? 'animate-spin' : ''} />
            {aiLoading ? 'Analyzing Queue Telemetry…' : aiBrief ? 'Refresh Shift Brief' : 'Generate Shift Brief'}
          </button>
        </div>

        {aiBrief ? (
          <div className="mt-4 rounded-xl bg-white/10 p-4 ring-1 ring-white/15">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-white">{aiBrief.headline}</p>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-gold-200">
                {aiBrief.source === 'gemini' ? 'Powered by Gemini 3.5 Flash Lite' : 'Smart Ops Rules'}
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-brand-100">
              {aiBrief.actions.map((action, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-3 text-xs text-brand-100">
            Click &ldquo;Generate Shift Brief&rdquo; to evaluate waiting load, triage bottlenecks, and SLA breach risks
            across all active Centers of Excellence.
          </p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Department SLA & Wait Pace */}
        <section className="card p-6">
          <h3 className="flex items-center gap-2 font-bold text-navy-950">
            <TrendingUp size={18} className="text-brand-600" /> Department SLA Performance
          </h3>
          <div className="mt-4 space-y-4">
            {departments.map((d) => {
              const deptRows = rows.filter((r) => r.departmentId === d.id)
              const completed = deptRows.filter((r) => r.status === 'completed' && r.called_at)
              const withinSla = completed.filter(
                (r) => minutesBetween(r.created_at, r.called_at!) <= d.slaMinutes,
              ).length
              const pct = completed.length ? Math.round((withinSla / completed.length) * 100) : 100
              const pace = avgServiceMinutes(rows, d.id, departments)
              return (
                <div key={d.id}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-navy-900">{d.name}</span>
                    <span className="text-navy-500">
                      {pct}% within {d.slaMinutes}m SLA · ~{pace}m/visit
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${pct >= 85 ? 'bg-brand-600' : pct >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Hourly Check-In Bar Chart */}
        <section className="card p-6">
          <h3 className="font-bold text-navy-950">Hourly Patient Inflow (Last 6 Hours)</h3>
          <div className="mt-6 flex h-44 items-end gap-3">
            {hourlyBuckets.map((b) => {
              const heightPct = Math.round((b.count / maxHourCount) * 100)
              return (
                <div key={b.label} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-bold text-navy-700">{b.count}</span>
                  <div className="flex h-32 w-full items-end rounded-xl bg-slate-50 p-1">
                    <div
                      className="w-full rounded-lg bg-gradient-to-t from-brand-600 to-emerald-400 transition-all"
                      style={{ height: `${Math.max(8, heightPct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-navy-500">{b.label}</span>
                </div>
              )
            })}
          </div>
        </section>

        {/* Age Demographic Engagement */}
        <section className="card p-6">
          <h3 className="flex items-center gap-2 font-bold text-navy-950">
            <Users size={18} className="text-brand-600" /> Age-Adaptive Activity Usage
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {ageCounts.map(({ group, meta, count }) => (
              <div key={group} className="rounded-xl bg-slate-50 p-4 ring-1 ring-navy-100">
                <p className="text-sm font-bold text-navy-900">{meta.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-navy-950">{count}</p>
                <p className="text-xs text-navy-500">{Math.round((count / totalPatients) * 100)}% of visitors</p>
              </div>
            ))}
          </div>
        </section>

        {/* Patient CSAT Feedback */}
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-bold text-navy-950">
              <Star size={18} className="fill-amber-400 text-amber-500" /> Patient CSAT Score
            </h3>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-extrabold text-amber-800 ring-1 ring-amber-200">
              {avgCsat} / 5.0 ({feedback.length} ratings)
            </span>
          </div>
          <div className="mt-4 space-y-2.5">
            {feedback.length ? (
              feedback
                .slice(-5)
                .reverse()
                .map((f) => (
                  <div key={f.ticketId} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm">
                    <span className="font-semibold text-navy-800">
                      Token #{f.ticketId} · {f.tag}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                      <Star size={14} className="fill-gold-400 text-gold-500" /> {f.rating}/5
                    </span>
                  </div>
                ))
            ) : (
              <p className="text-sm text-navy-500">Completed visits rated by patients appear here.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

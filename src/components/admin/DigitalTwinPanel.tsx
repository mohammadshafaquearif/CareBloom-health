import { useMemo, useState } from 'react'
import { Activity, Cpu, Info, RotateCcw, Users } from 'lucide-react'
import { runDigitalTwinSimulation, type TwinScenarioInput } from '../../lib/simulator'

const DEFAULT_BASELINE: TwinScenarioInput = {
  doctorsCount: 2,
  countersCount: 1,
  avgConsultMins: 10,
  arrivalsPerHour: 14,
  urgentPerHour: 1,
}

export function DigitalTwinPanel() {
  const [baseline] = useState<TwinScenarioInput>(DEFAULT_BASELINE)
  const [proposed, setProposed] = useState<TwinScenarioInput>({
    doctorsCount: 3,
    countersCount: 2,
    avgConsultMins: 9,
    arrivalsPerHour: 14,
    urgentPerHour: 1,
  })

  const result = useMemo(() => runDigitalTwinSimulation(baseline, proposed), [baseline, proposed])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-600">
            <Cpu size={14} /> Hospital Digital Twin · Queueing Simulator
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-navy-950">
            Interactive Staffing &amp; Congestion Simulation
          </h2>
          <p className="text-sm text-navy-500">
            Adjust doctors, counters, consultation speed, and patient arrivals to compare baseline vs proposed operations.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setProposed({
              doctorsCount: 3,
              countersCount: 2,
              avgConsultMins: 9,
              arrivalsPerHour: 14,
              urgentPerHour: 1,
            })
          }
          className="btn-secondary !py-2 text-xs"
        >
          <RotateCcw size={14} /> Reset Scenario
        </button>
      </div>

      {/* Interactive Controls */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Active Doctors', key: 'doctorsCount' as const, min: 1, max: 6, unit: 'cabins' },
          { label: 'Registration Counters', key: 'countersCount' as const, min: 1, max: 4, unit: 'desks' },
          { label: 'Avg Consult Duration', key: 'avgConsultMins' as const, min: 5, max: 20, unit: 'min' },
          { label: 'Arrivals / Hour', key: 'arrivalsPerHour' as const, min: 6, max: 30, unit: 'pts/hr' },
          { label: 'Urgent Cases / Hour', key: 'urgentPerHour' as const, min: 0, max: 4, unit: 'urgent' },
        ].map((ctrl) => (
          <div key={ctrl.key} className="card p-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-navy-700">{ctrl.label}</span>
              <span className="text-brand-600">
                {proposed[ctrl.key]} {ctrl.unit}
              </span>
            </div>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              value={proposed[ctrl.key]}
              onChange={(e) => setProposed((p) => ({ ...p, [ctrl.key]: Number(e.target.value) }))}
              aria-label={ctrl.label}
              className="mt-3 w-full accent-brand-600"
            />
            <p className="mt-1 text-[10px] text-navy-400">
              Baseline: {baseline[ctrl.key]} {ctrl.unit}
            </p>
          </div>
        ))}
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card border-t-4 border-t-slate-400 p-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-navy-500">
            Baseline Scenario (Current)
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-navy-50 p-3">
              <span className="text-navy-500">Est. Avg Wait</span>
              <p className="mt-1 text-2xl font-extrabold text-navy-950">{result.baseline.avgWaitMinutes}m</p>
            </div>
            <div className="rounded-xl bg-navy-50 p-3">
              <span className="text-navy-500">P90 Tail Wait</span>
              <p className="mt-1 text-2xl font-extrabold text-navy-950">{result.baseline.p90WaitMinutes}m</p>
            </div>
            <div className="rounded-xl bg-navy-50 p-3">
              <span className="text-navy-500">Doctor Utilization</span>
              <p className="mt-1 text-xl font-extrabold text-navy-950">{result.baseline.utilizationPct}%</p>
            </div>
            <div className="rounded-xl bg-navy-50 p-3">
              <span className="text-navy-500">Counter Load</span>
              <p className="mt-1 text-xl font-extrabold text-navy-950">{result.baseline.counterCongestion}</p>
            </div>
          </div>
        </section>

        <section className="card border-t-4 border-t-brand-600 p-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
            Simulated Scenario (Proposed)
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-brand-50 p-3">
              <span className="text-brand-700">Projected Avg Wait</span>
              <p className="mt-1 text-2xl font-extrabold text-brand-700">{result.proposed.avgWaitMinutes}m</p>
            </div>
            <div className="rounded-xl bg-brand-50 p-3">
              <span className="text-brand-700">Projected P90 Wait</span>
              <p className="mt-1 text-2xl font-extrabold text-brand-700">{result.proposed.p90WaitMinutes}m</p>
            </div>
            <div className="rounded-xl bg-brand-50 p-3">
              <span className="text-brand-700">Doctor Utilization</span>
              <p className="mt-1 text-xl font-extrabold text-brand-700">{result.proposed.utilizationPct}%</p>
            </div>
            <div className="rounded-xl bg-brand-50 p-3">
              <span className="text-brand-700">Throughput</span>
              <p className="mt-1 text-xl font-extrabold text-brand-700">{result.proposed.throughputPerHour}/hr</p>
            </div>
          </div>
        </section>

        <section className="card flex flex-col justify-between bg-brand-700 p-5 text-white">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-400">
              <Activity size={14} /> Projected Daily Shift Gain
            </p>
            <p className="mt-3 text-4xl font-extrabold">{result.patientHoursSavedDaily} hrs</p>
            <p className="mt-1 text-xs text-brand-100">
              Estimated patient waiting hours saved over an 8-hour shift with {proposed.arrivalsPerHour} arrivals/hr.
            </p>
          </div>
          <div className="mt-4 rounded-xl bg-white/10 p-3 text-[11px] text-brand-100">
            <Users size={13} className="mr-1 inline" /> Projected Queue Depth: <b>{result.proposed.projectedQueueLength} patients</b> vs{' '}
            <b>{result.baseline.projectedQueueLength}</b> baseline.
          </div>
        </section>
      </div>

      <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
        <Info size={15} className="mt-0.5 shrink-0" />
        <span>{result.assumptionsNote}</span>
      </p>
    </div>
  )
}

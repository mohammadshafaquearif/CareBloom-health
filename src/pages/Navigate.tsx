import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Accessibility, ArrowRight, Compass, Info, MapPin, Navigation, QrCode } from 'lucide-react'
import { HospitalFooter, HospitalNavbar } from '../components/HospitalChrome'
import { getVisitorProfile } from '../lib/queue'
import { findShortestHospitalRoute, HOSPITAL_NODES } from '../lib/wayfinder'

export default function Navigate() {
  const [params] = useSearchParams()
  const profile = useMemo(() => getVisitorProfile(), [])

  const [fromId, setFromId] = useState(() => params.get('from') || 'main-lobby')
  const [toId, setToId] = useState(() => params.get('to') || 'cardiac')
  const [wheelchairOnly, setWheelchairOnly] = useState(true)

  const route = useMemo(
    () => findShortestHospitalRoute(fromId, toId, wheelchairOnly),
    [fromId, toId, wheelchairOnly],
  )

  const routeNodeIds = useMemo(() => new Set(route.nodes.map((n) => n.id)), [route.nodes])

  return (
    <div className="min-h-screen bg-navy-50">
      <HospitalNavbar profile={profile} />

      <header className="bg-brand-600 px-5 py-9 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-100">
            <Compass size={14} /> Smart Hospital Indoor Wayfinder
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold sm:text-4xl">
            Interactive Floor Plan &amp; Wheelchair Navigation
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100">
            Select where you are standing (or scan a corridor QR checkpoint) to get shortest-path floor-by-floor
            directions across CareBloom Health City.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-5 py-8">
        {/* Controls */}
        <section className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs font-bold text-navy-600">
            Starting Location (Or QR Scan Point)
            <select
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-0 bg-navy-50 px-3.5 py-2.5 text-sm font-semibold text-navy-950 ring-1 ring-navy-100"
            >
              {HOSPITAL_NODES.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label} ({n.floor})
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-navy-600">
            Destination Wing / Room
            <select
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border-0 bg-navy-50 px-3.5 py-2.5 text-sm font-semibold text-navy-950 ring-1 ring-navy-100"
            >
              {HOSPITAL_NODES.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label} ({n.floor})
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col justify-end">
            <button
              type="button"
              onClick={() => setWheelchairOnly((w) => !w)}
              aria-pressed={wheelchairOnly}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold ring-1 transition ${
                wheelchairOnly
                  ? 'bg-brand-600 text-white ring-brand-600'
                  : 'bg-navy-50 text-navy-800 ring-navy-100 hover:bg-brand-50'
              }`}
            >
              <Accessibility size={16} />
              {wheelchairOnly ? 'Wheelchair Step-Free Route: ON' : 'Include Stairs (Standard)'}
            </button>
          </div>

          <div className="flex flex-col justify-end">
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                { id: 'cafeteria', label: 'QR: Cafeteria' },
                { id: 'main-lobby', label: 'QR: Lobby' },
              ].map((qr) => (
                <button
                  key={qr.id}
                  type="button"
                  onClick={() => setFromId(qr.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 font-bold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-100"
                >
                  <QrCode size={12} /> {qr.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive 2D SVG Hospital Floor Schematic */}
          <section className="card p-5 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wider text-navy-800">
                <MapPin size={15} className="text-crimson-500" /> Hospital Multi-Floor Schematic (BFS Graph)
              </h2>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                {route.totalMeters}m · ~{route.estMinutes} min walk
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-navy-100 bg-slate-50 p-3">
              <svg viewBox="0 0 100 94" className="h-[340px] w-full sm:h-[390px]" role="img" aria-label="Hospital navigation map">
                {/* Floor Band Labels */}
                <rect x="2" y="4" width="96" height="19" rx="3" fill="#eff6ff" stroke="#dbeafe" strokeWidth="0.4" />
                <text x="4" y="9" fontSize="2.7" fontWeight="700" fill="#1e40af">2nd &amp; 3rd FLOORS (Cardio / Neuro)</text>
                <rect x="2" y="25" width="96" height="18" rx="3" fill="#f0fdf4" stroke="#dcfce7" strokeWidth="0.4" />
                <text x="4" y="30" fontSize="2.7" fontWeight="700" fill="#166534">1st FLOOR (Ortho / Gynae / Oncology)</text>
                <rect x="2" y="45" width="96" height="46" rx="3" fill="#ffffff" stroke="#e2e8f0" strokeWidth="0.4" />
                <text x="4" y="50" fontSize="2.7" fontWeight="700" fill="#334155">GROUND FLOOR (Lobby / ER / Lab / MRI / Pharmacy / Cafe)</text>

                {/* Highlighted BFS Route Path */}
                {route.nodes.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#034EA2"
                    strokeWidth="1.6"
                    strokeDasharray="2 1"
                    points={route.nodes.map((n) => `${n.x},${n.y}`).join(' ')}
                  />
                )}

                {/* All Waypoint Nodes */}
                {HOSPITAL_NODES.map((node) => {
                  const isStart = node.id === fromId
                  const isEnd = node.id === toId
                  const onRoute = routeNodeIds.has(node.id)
                  const fill = isStart
                    ? '#16a34a'
                    : isEnd
                      ? '#ED1C24'
                      : onRoute
                        ? '#034EA2'
                        : '#64748b'
                  return (
                    <g
                      key={node.id}
                      onClick={() => setToId(node.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isStart || isEnd ? 2.6 : 1.9}
                        fill={fill}
                        stroke="#ffffff"
                        strokeWidth="0.6"
                      />
                      <text
                        x={node.x}
                        y={node.y + 4.3}
                        textAnchor="middle"
                        fontSize="2.3"
                        fontWeight={isStart || isEnd || onRoute ? '700' : '500'}
                        fill={isStart || isEnd ? '#0b2545' : '#475569'}
                      >
                        {node.label.split(' (')[0]}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>

            <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-[11px] font-medium text-amber-900 ring-1 ring-amber-200">
              <Info size={14} className="mt-0.5 shrink-0" />
              <span>
                Architectural demonstration floor plan routed via BFS shortest-path graph. Does not claim live indoor GPS/BLE tracking.
              </span>
            </p>
          </section>

          {/* Step-by-Step Turn Instructions */}
          <section className="card flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold text-navy-950">
                <Navigation size={17} className="text-brand-600" /> Step-by-Step Directions
              </h2>
              <p className="mt-1 text-xs text-navy-500">
                {route.wheelchairSafe
                  ? 'Step-free elevator route active (wheelchair & senior friendly).'
                  : 'Fastest mixed route (includes stairs).'}
              </p>

              {route.found ? (
                <ol className="mt-5 space-y-3">
                  {route.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3 rounded-xl bg-navy-50 p-3.5 text-xs text-navy-800 ring-1 ring-navy-100">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-[11px] font-extrabold text-white">
                        {idx + 1}
                      </span>
                      <span className="pt-0.5 font-medium leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 rounded-xl bg-crimson-50 p-4 text-xs font-bold text-crimson-700">
                  No accessible path matched that pair — switch to Standard mode or pick another starting point.
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2 border-t border-navy-100 pt-4">
              <Link to="/check-in" className="btn-primary !py-2.5 text-xs">
                Book OPD Check-In <ArrowRight size={14} />
              </Link>
              <Link to="/doctors" className="btn-secondary !py-2.5 text-xs">
                Consult a Doctor
              </Link>
            </div>
          </section>
        </div>
      </main>

      <HospitalFooter />
    </div>
  )
}

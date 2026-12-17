import { useState } from 'react'
import { Building2, Plus, RotateCcw, Save, Stethoscope } from 'lucide-react'
import { isSupabaseConfigured } from '../../lib/supabase'
import {
  addDepartment,
  addDoctor,
  resetEnterpriseDemo,
  saveHospitalConfig,
  seedWalkInBurst,
  toggleDepartmentActive,
} from '../../lib/queue'
import { CAMPUSES, type Department, type Doctor, type HospitalConfig } from '../../lib/types'

export function SettingsPanel({
  hospital,
  departments,
  doctors,
  onReload,
}: {
  hospital: HospitalConfig
  departments: Department[]
  doctors: Doctor[]
  onReload: () => void
}) {
  const [name, setName] = useState(hospital.name)
  const [branch, setBranch] = useState(hospital.branch)
  const [helpline, setHelpline] = useState(hospital.helpline)
  const [ticker, setTicker] = useState(hospital.tickerMessage)
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const [deptName, setDeptName] = useState('')
  const [deptPrefix, setDeptPrefix] = useState('E')
  const [deptFloor, setDeptFloor] = useState('Tower A · 3rd Floor')
  const [deptRoom, setDeptRoom] = useState('OPD 301')

  const [docName, setDocName] = useState('')
  const [docQual, setDocQual] = useState('MD, Consultant')
  const [docDept, setDocDept] = useState(departments[0]?.id ?? 'cardiac')
  const [docRoom, setDocRoom] = useState('OPD 205')

  function notify(ok: boolean, text: string) {
    setStatusMsg({ ok, text })
    setTimeout(() => setStatusMsg(null), 3500)
  }

  async function saveConfig(e: React.FormEvent) {
    e.preventDefault()
    const res = await saveHospitalConfig({ ...hospital, name, branch, helpline, tickerMessage: ticker })
    if (!res.ok) return notify(false, res.error ?? 'Failed to save hospital settings')
    notify(true, 'Hospital settings synced across Kiosk, TV & Patient screens!')
    onReload()
  }

  async function createDept(e: React.FormEvent) {
    e.preventDefault()
    if (!deptName.trim()) return
    const id = deptName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const res = await addDepartment({
      id,
      name: deptName.trim(),
      nameHi: deptName.trim(),
      prefix: deptPrefix.trim().slice(0, 1).toUpperCase() || 'E',
      floor: deptFloor.trim() || 'Main Wing',
      defaultRoom: deptRoom.trim() || 'OPD 101',
      defaultMinutes: 9,
      slaMinutes: 20,
      prepTip: 'Keep your hospital registration and prior reports ready.',
      prepTipHi: 'अपना पंजीकरण कार्ड और पिछली रिपोर्ट तैयार रखें।',
      active: true,
      color: 'bg-brand-50 text-brand-700 ring-brand-200',
    })
    if (!res.ok) return notify(false, res.error ?? 'Could not add department')
    setDeptName('')
    notify(true, 'Department added to live database.')
    onReload()
  }

  async function createDoctor(e: React.FormEvent) {
    e.preventDefault()
    if (!docName.trim()) return
    const dept = departments.find((d) => d.id === docDept)
    const res = await addDoctor({
      id: `doc-${Date.now()}`,
      name: docName.trim(),
      qualification: docQual.trim() || 'MD Specialist',
      departmentId: docDept,
      room: docRoom.trim() || dept?.defaultRoom || 'OPD 101',
      floor: dept?.floor ?? 'Main Wing',
      status: 'available',
    })
    if (!res.ok) return notify(false, res.error ?? 'Could not add doctor')
    setDocName('')
    notify(true, 'Specialist added to live directory.')
    onReload()
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-navy-950">Hospital White-Label Setup &amp; Campus Directory</h2>
        <p className="text-sm text-navy-500">
          Updates persist to Supabase Postgres and sync live across Kiosk, Lobby TV, and Patient screens.
        </p>
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-semibold ring-1 ${
            statusMsg.ok
              ? 'bg-brand-50 text-brand-700 ring-brand-200'
              : 'bg-crimson-50 text-crimson-700 ring-crimson-100'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={saveConfig} className="card space-y-4 p-6">
          <h3 className="flex items-center gap-2 font-bold text-navy-950">
            <Building2 size={18} className="text-brand-600" /> Hospital Group &amp; Campus Profile
          </h3>
          <label className="block text-xs font-bold text-navy-600">
            Hospital Group Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm ring-1 ring-navy-100"
            />
          </label>
          <label className="block text-xs font-bold text-navy-600">
            Active Campus / Location
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm font-semibold ring-1 ring-navy-100"
            >
              {CAMPUSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-bold text-navy-600">
            24x7 Emergency Helpline
            <input
              type="text"
              value={helpline}
              onChange={(e) => setHelpline(e.target.value)}
              className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2.5 text-sm ring-1 ring-navy-100"
            />
          </label>
          <label className="block text-xs font-bold text-navy-600">
            Lobby TV Ticker Notice
            <textarea
              rows={2}
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              className="mt-1 w-full rounded-xl border-0 bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100"
            />
          </label>
          <button type="submit" className="btn-primary">
            <Save size={15} /> Save Hospital Settings
          </button>
        </form>

        <div className="card flex flex-col justify-between p-6">
          <div>
            <h3 className="font-bold text-navy-950">Outpatient Load Simulation</h3>
            <p className="mt-1 text-sm text-navy-500">
              Generate 4 realistic synthetic OPD check-ins across Cardiac, Gynaecology, Imaging, and Lab for testing.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={async () => {
                await seedWalkInBurst()
                notify(true, '4 synthetic OPD patients added.')
                onReload()
              }}
              className="btn-crimson"
            >
              <Plus size={16} /> Simulate 4 New OPD Walk-ins
            </button>
            {!isSupabaseConfigured && (
              <button
                type="button"
                onClick={() => {
                  resetEnterpriseDemo()
                  onReload()
                }}
                className="btn-secondary"
              >
                <RotateCcw size={16} /> Reset Local Demo Seed
              </button>
            )}
          </div>
        </div>

        <div className="card space-y-4 p-6">
          <h3 className="font-bold text-navy-950">Centers of Excellence ({departments.length})</h3>
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {departments.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-xl bg-navy-50 px-3.5 py-2.5 text-sm">
                <div>
                  <p className="font-bold text-navy-900">
                    [{d.prefix}] {d.name}
                  </p>
                  <p className="text-xs text-navy-500">
                    {d.floor} · {d.defaultRoom} · SLA {d.slaMinutes}m
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await toggleDepartmentActive(d.id, d.active)
                    if (!res.ok) notify(false, res.error ?? 'Update failed')
                    onReload()
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    d.active ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {d.active ? 'Active' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={createDept} className="grid grid-cols-2 gap-2 pt-2">
            <input
              type="text"
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="New COE (e.g. Renal Sciences)"
              className="col-span-2 rounded-xl border-0 bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100"
            />
            <input
              type="text"
              maxLength={1}
              value={deptPrefix}
              onChange={(e) => setDeptPrefix(e.target.value)}
              placeholder="Prefix"
              className="rounded-xl border-0 bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100"
            />
            <input
              type="text"
              value={deptFloor}
              onChange={(e) => setDeptFloor(e.target.value)}
              placeholder="Floor"
              className="rounded-xl border-0 bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100"
            />
            <input
              type="text"
              value={deptRoom}
              onChange={(e) => setDeptRoom(e.target.value)}
              placeholder="Default Room"
              className="col-span-2 rounded-xl border-0 bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100"
            />
            <button type="submit" className="btn-secondary col-span-2 !py-2">
              <Plus size={15} /> Add Center of Excellence
            </button>
          </form>
        </div>

        <div className="card space-y-4 p-6">
          <h3 className="flex items-center gap-2 font-bold text-navy-950">
            <Stethoscope size={18} className="text-brand-600" /> Specialists &amp; Units ({doctors.length})
          </h3>
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {doctors.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between rounded-xl bg-navy-50 px-3.5 py-2.5 text-sm">
                <div>
                  <p className="font-bold text-navy-900">{doc.name}</p>
                  <p className="text-xs text-navy-500">
                    {doc.qualification} · {doc.room}
                  </p>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold capitalize text-navy-700 ring-1 ring-navy-100">
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={createDoctor} className="grid grid-cols-2 gap-2 pt-2">
            <input
              type="text"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder="Dr. Name"
              className="rounded-xl border-0 bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100"
            />
            <input
              type="text"
              value={docQual}
              onChange={(e) => setDocQual(e.target.value)}
              placeholder="Qualification (e.g. DM Neuro)"
              className="rounded-xl border-0 bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100"
            />
            <select
              value={docDept}
              onChange={(e) => setDocDept(e.target.value)}
              className="rounded-xl border-0 bg-navy-50 px-2 py-2 text-xs font-semibold ring-1 ring-navy-100"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={docRoom}
              onChange={(e) => setDocRoom(e.target.value)}
              placeholder="Room"
              className="rounded-xl border-0 bg-navy-50 px-3 py-2 text-sm ring-1 ring-navy-100"
            />
            <button type="submit" className="btn-secondary col-span-2 !py-2">
              <Plus size={15} /> Add Specialist / Unit
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

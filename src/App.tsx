import { Suspense, lazy } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AiConcierge } from './components/AiConcierge'
import { Spinner } from './components/ui'

const Landing = lazy(() => import('./pages/Landing'))
const CheckIn = lazy(() => import('./pages/CheckIn'))
const Track = lazy(() => import('./pages/Track'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Display = lazy(() => import('./pages/Display'))
const Doctors = lazy(() => import('./pages/Doctors'))
const Specialties = lazy(() => import('./pages/Specialties'))
const HealthChecks = lazy(() => import('./pages/HealthChecks'))
const Login = lazy(() => import('./pages/Login'))
const MyVisits = lazy(() => import('./pages/MyVisits'))
const Navigate = lazy(() => import('./pages/Navigate'))
const Impact = lazy(() => import('./pages/Impact'))

export default function App() {
  const { pathname } = useLocation()
  const hideConcierge = pathname === '/display' || pathname.startsWith('/admin') || pathname === '/staff-login'

  return (
    <>
      <Suspense fallback={<div className="grid min-h-screen place-items-center"><Spinner label="Loading CareBloom…" /></div>}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/my-visits" element={<MyVisits />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/specialties" element={<Specialties />} />
          <Route path="/health-checks" element={<HealthChecks />} />
          <Route path="/navigate" element={<Navigate />} />
          <Route path="/impact" element={<Impact />} />
          <Route path="/check-in" element={<CheckIn />} />
          <Route path="/track/:id" element={<Track />} />
          <Route path="/display" element={<Display />} />
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/staff-login" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Landing />} />
        </Routes>
      </Suspense>
      {!hideConcierge && <AiConcierge />}
    </>
  )
}

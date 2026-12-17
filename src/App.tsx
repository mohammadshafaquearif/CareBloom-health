import { Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import CheckIn from './pages/CheckIn'
import Track from './pages/Track'
import Dashboard from './pages/Dashboard'
import Display from './pages/Display'
import Doctors from './pages/Doctors'
import Specialties from './pages/Specialties'
import HealthChecks from './pages/HealthChecks'
import Login from './pages/Login'
import MyVisits from './pages/MyVisits'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/my-visits" element={<MyVisits />} />
      <Route path="/doctors" element={<Doctors />} />
      <Route path="/specialties" element={<Specialties />} />
      <Route path="/health-checks" element={<HealthChecks />} />
      <Route path="/check-in" element={<CheckIn />} />
      <Route path="/track/:id" element={<Track />} />
      <Route path="/display" element={<Display />} />
      {/* Dedicated Staff / Admin Routes */}
      <Route path="/admin" element={<Dashboard />} />
      <Route path="/staff-login" element={<Dashboard />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="*" element={<Landing />} />
    </Routes>
  )
}

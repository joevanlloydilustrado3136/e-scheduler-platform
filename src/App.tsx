import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Placeholder from './pages/Placeholder'
import PortalSelect from './pages/PortalSelect'
import SigningIn from './pages/SigningIn'
import Welcome from './pages/Welcome'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PortalSelect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Placeholder title="Access denied" />} />

      <Route element={<ProtectedRoute allowed={['student', 'faculty', 'chairperson', 'dean']} />}>
        <Route path="/signing-in" element={<SigningIn />} />
        <Route path="/welcome" element={<Welcome />} />
      </Route>

      <Route element={<ProtectedRoute allowed={['chairperson']} />}>
        <Route path="/chairperson/dashboard" element={<Placeholder title="Chairperson Dashboard" />} />
      </Route>
      <Route element={<ProtectedRoute allowed={['dean']} />}>
        <Route path="/dean/dashboard" element={<Placeholder title="Dean Dashboard" />} />
      </Route>
      <Route element={<ProtectedRoute allowed={['faculty']} />}>
        <Route path="/faculty/dashboard" element={<Placeholder title="Faculty Dashboard" />} />
      </Route>
      <Route element={<ProtectedRoute allowed={['student']} />}>
        <Route path="/student/schedule" element={<Placeholder title="Student: My Schedule" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
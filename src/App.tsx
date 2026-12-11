import type { ComponentType } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import { navByRole, profilePath } from './config/navigation'
import Login from './pages/Login'
import ModulePage from './pages/ModulePage'
import Placeholder from './pages/Placeholder'
import PortalSelect from './pages/PortalSelect'
import ProfileSettings from './pages/ProfileSettings'
import SigningIn from './pages/SigningIn'
import Welcome from './pages/Welcome'
import { chairpersonRoutes } from './routes/chairpersonRoutes'
import { chairpersonSupportRoutes } from './routes/chairpersonSupportRoutes'
import { deanRoutes } from './routes/deanRoutes'
import { facultyRoutes } from './routes/facultyRoutes'
import { studentRoutes } from './routes/studentRoutes'
import type { Role } from './types'

const roles: Role[] = ['chairperson', 'dean', 'faculty', 'student']

// Every finished page is registered in a file inside src/routes. Pages not registered yet show "coming next".
const built: Record<string, ComponentType> = {
  ...studentRoutes,
  ...facultyRoutes,
  ...chairpersonRoutes,
  ...chairpersonSupportRoutes,
  ...deanRoutes,
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PortalSelect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Placeholder title="Access denied" />} />

      <Route element={<ProtectedRoute allowed={roles} />}>
        <Route path="/signing-in" element={<SigningIn />} />
        <Route path="/welcome" element={<Welcome />} />
      </Route>

      {roles.map((role) => (
        <Route key={role} element={<ProtectedRoute allowed={[role]} />}>
          <Route element={<AppShell />}>
            {navByRole[role].map((item) => {
              const Page = built[item.path]
              return (
                <Route
                  key={item.path}
                  path={item.path}
                  element={Page ? <Page /> : <ModulePage title={item.label} />}
                />
              )
            })}
            <Route path={profilePath[role]} element={<ProfileSettings />} />
          </Route>
        </Route>
      ))}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
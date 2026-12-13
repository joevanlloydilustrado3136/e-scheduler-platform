
import type { ReactElement } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import { navByRole, profilePath } from './config/navigation'

import { ReviewPage, RoleState } from './dean'
import { deanPage } from './dean/deanPage'
import { deanPaths } from './dean/paths'

import FacultyDashboard from './pages/faculty/Dashboard'
import TeachingSchedule from './pages/faculty/TeachingSchedule'
import Unpublished from './pages/faculty/Unpublished'

import Login from './pages/Login'
import ModulePage from './pages/ModulePage'
import NotificationsPage from './pages/NotificationsPage'
import Placeholder from './pages/Placeholder'
import PortalSelect from './pages/PortalSelect'
import ProfileSettings from './pages/ProfileSettings'
import SigningIn from './pages/SigningIn'
import MySchedule from './pages/student/MySchedule'
import Welcome from './pages/Welcome'

import { chairpersonSupportRoutes } from './routes/chairpersonSupportRoutes'

import type { Role } from './types'

const roles: Role[] = ['chairperson', 'dean', 'faculty', 'student']

// Chairperson page components from PR #14
const ChairpersonDashboard =
  chairpersonSupportRoutes['/chairperson/dashboard']

const ChairpersonFacultySections =
  chairpersonSupportRoutes['/chairperson/faculty']

const ChairpersonRooms =
  chairpersonSupportRoutes['/chairperson/rooms']

const ChairpersonProspectus =
  chairpersonSupportRoutes['/chairperson/prospectus']

// Pages that are already built
const built: Record<string, ReactElement> = {
  // Student
  '/student/schedule': <MySchedule />,
  '/student/notifications': <NotificationsPage />,

  // Faculty
  '/faculty/dashboard': <FacultyDashboard />,
  '/faculty/schedule': <TeachingSchedule />,
  '/faculty/unpublished': <Unpublished />,
  '/faculty/notifications': <NotificationsPage />,

  // Chairperson - PR #14
  '/chairperson/dashboard': <ChairpersonDashboard />,
  '/chairperson/faculty': <ChairpersonFacultySections />,
  '/chairperson/rooms': <ChairpersonRooms />,
  '/chairperson/prospectus': <ChairpersonProspectus />,
  '/chairperson/notifications': <NotificationsPage />,

  // Dean - PR #16
  '/dean/notifications': <NotificationsPage />,
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PortalSelect />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/unauthorized"
        element={<Placeholder title="Access denied" />}
      />

      <Route element={<ProtectedRoute allowed={roles} />}>
        <Route path="/signing-in" element={<SigningIn />} />
        <Route path="/welcome" element={<Welcome />} />
      </Route>

      {roles.map((role) => (
        <Route key={role} element={<ProtectedRoute allowed={[role]} />}>
          <Route element={<RoleState role={role} />}>
            <Route element={<AppShell />}>
              {navByRole[role].map((item) => (
                <Route
                  key={item.path}
                  path={item.path}
                  element={
                    built[item.path] ??
                    (role === 'dean'
                      ? deanPage(item.label)
                      : undefined) ??
                    <ModulePage title={item.label} />
                  }
                />
              ))}

              {role === 'dean' && (
                <>
                  <Route
                    path={`${deanPaths.pending}/:ref`}
                    element={<ReviewPage />}
                  />
                  <Route
                    path={`${deanPaths.completed}/:ref`}
                    element={<ReviewPage />}
                  />
                </>
              )}

              <Route
                path={profilePath[role]}
                element={<ProfileSettings />}
              />
            </Route>
          </Route>
        </Route>
      ))}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

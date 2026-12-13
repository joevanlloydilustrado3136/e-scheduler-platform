import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import './index.css'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { FtlProvider } from './context/FtlContext'
import { NotificationsProvider } from './context/NotificationsContext'
import { ScheduleProvider } from './context/scheduleContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <NotificationsProvider>
          <FtlProvider>
            <ScheduleProvider>
                <App />
            </ScheduleProvider>
          </FtlProvider>
        </NotificationsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
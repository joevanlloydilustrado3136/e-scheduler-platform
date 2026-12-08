import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { accessNote, navByRole, profilePath } from '../config/navigation'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import { roleLabel } from '../lib/roles'
import type { User } from '../types'

const deptName: Record<string, string> = {
  DIT: 'Information Technology',
  DABM: 'Accountancy and Business Management',
  DHM: 'Hospitality Management',
}

function initials(name: string) {
  const parts = name.split(' ').filter(Boolean)
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function Sidebar({ user, onNavigate }: { user: User; onNavigate: () => void }) {
  const { logout } = useAuth()
  const { unread } = useNotifications()
  const items = navByRole[user.role]
  const note = accessNote[user.role]

  return (
    <nav aria-label="Main navigation" className="flex h-full w-[220px] flex-col bg-blue-950 text-white">
      <div className="flex items-center gap-3 px-4 py-5">
        <img src="/msu-logo.png" alt="" className="h-9 w-9" />
        <div>
          <p className="text-[13px] font-bold leading-tight">E-Scheduler Platform</p>
          <p className="text-[8.5px] font-bold text-amber-400">MSU-NAAWAN · CBIT</p>
        </div>
      </div>

      <p className="mt-2 px-[22px] text-[9.5px] font-bold tracking-wide text-blue-300">WORKSPACE</p>
      <ul className="mt-3 space-y-2 px-3.5">
        {items.map((item) => {
          const count = item.label === 'Notifications' ? unread(user.role) : 0
          return (
            <li key={item.path}>
              <NavLink
                to={item.path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex h-[34px] items-center justify-between rounded-lg pl-9 pr-3 text-[12.5px] ${
                    isActive
                      ? 'bg-blue-900 font-bold text-white shadow-[inset_3px_0_0_#fbbf24]'
                      : 'text-blue-100 hover:bg-blue-900/60'
                  }`
                }
              >
                {item.label}
                {count > 0 ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-blue-950">
                    {count}
                  </span>
                ) : null}
              </NavLink>
            </li>
          )
        })}
      </ul>

      <div className="mt-auto">
        <div className="mx-3.5 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <p className="text-[10.5px] font-bold text-blue-950">{note.title}</p>
          <p className="mt-1 text-[9.5px] leading-snug text-slate-700">{note.text}</p>
        </div>

        <Link
          to={profilePath[user.role]}
          onClick={onNavigate}
          className="mt-3 flex items-center gap-3 px-4 py-3 hover:bg-blue-900/60"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-amber-400 text-[11.5px] font-bold text-blue-950">
            {initials(user.name)}
          </span>
          <span>
            <span className="block text-[11.5px] font-bold">{user.name}</span>
            <span className="block text-[10px] text-amber-400">{roleLabel[user.role]}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={logout}
          className="mb-4 ml-[60px] text-[10.5px] text-blue-200 underline hover:text-white"
        >
          Sign Out
        </button>
      </div>
    </nav>
  )
}

export default function AppShell() {
  const { user } = useAuth()
  const { unread } = useNotifications()
  const [open, setOpen] = useState(false)

  if (!user) return null

  const notifications = navByRole[user.role].find((i) => i.label === 'Notifications')
  const dept = user.role === 'dean' ? 'All departments' : (deptName[user.department ?? ''] ?? '')
  const unreadCount = unread(user.role)

  return (
    <div className="min-h-screen bg-[#f0eee9]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden lg:block">
        <Sidebar user={user} onNavigate={() => setOpen(false)} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0">
            <Sidebar user={user} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-[220px]">
        <header className="flex h-16 items-center justify-between gap-3 bg-[linear-gradient(90deg,#fbbf24,#f59e0b_50%,#fbbf24)] px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/70 text-blue-950 lg:hidden"
            >
              ☰
            </button>
            <p className="truncate text-[12.5px] font-bold text-blue-950">
              College of Business and Information Technology / {dept}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-[11.5px] font-bold text-blue-950 md:block">1st semester · AY 2026–2027</span>
            {notifications && (
              <Link
                to={notifications.path}
                aria-label={`Notifications, ${unreadCount} unread`}
                className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-bold text-blue-950"
              >
                🔔 {unreadCount}
              </Link>
            )}
            <span className="rounded-full bg-white px-4 py-1.5 text-[11px] font-bold text-blue-950">
              {roleLabel[user.role]}
            </span>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
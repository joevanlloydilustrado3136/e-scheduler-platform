import { useState } from 'react'
import ChangePasswordModal from '../components/ChangePasswordModal'
import { useAuth } from '../context/AuthContext'
import { getProfilePrefs } from '../data/mockUsers'
import { roleLabel } from '../lib/roles'
import type { User } from '../types'

const deptFull: Record<string, string> = {
  DIT: 'Information Technology',
  DABM: 'Accountancy and Business Management',
  DHM: 'Hospitality Management',
}

function initials(name: string) {
  const parts = name.split(' ').filter(Boolean)
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function subtitle(u: User) {
  if (u.role === 'dean') return 'Dean · College of Business and Information Technology'
  const dept = deptFull[u.department ?? ''] ?? ''
  if (u.role === 'student') return `Student · ${u.program} · ${dept} · CBIT`
  return `${roleLabel[u.role]} · ${dept} · CBIT`
}

const box = 'h-11 w-full rounded-lg border px-3 text-sm outline-none'
const label = 'mb-1 block text-[11px] font-bold text-blue-950'

export default function ProfileSettings() {
  const { user, logout, updateProfile } = useAuth()
  const prefs = user ? getProfilePrefs(user.id) : {}
  const [fullName, setFullName] = useState(user?.name ?? '')
  const [year, setYear] = useState(prefs.year ?? 'AY 2026–2027')
  const [semester, setSemester] = useState(prefs.semester ?? '1st Semester')
  const [showPassword, setShowPassword] = useState(false)
  const [saved, setSaved] = useState(false)
  const [nameError, setNameError] = useState('')

  if (!user) return null

  const roleField =
    user.role === 'student'
      ? { label: 'Program / Year & Section', value: `Student · ${user.program} (CBIT)` }
      : { label: 'Role / Department', value: `${roleLabel[user.role]} · ${user.department ?? 'CBIT'}` }

  const save = () => {
    const name = fullName.trim().replace(/\s+/g, ' ')
    if (!name) {
      setNameError('Full name is required.')
      return
    }
    if (name.length > 60) {
      setNameError('Full name must be 60 characters or fewer.')
      return
    }
    setNameError('')
    setFullName(name)
    updateProfile({ name, year, semester })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 3000)
  }

  const cancel = () => {
    const stored = getProfilePrefs(user.id)
    setFullName(user.name)
    setYear(stored.year ?? 'AY 2026–2027')
    setSemester(stored.semester ?? '1st Semester')
    setNameError('')
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold text-blue-950">Profile & Settings</h1>
          <p className="text-sm text-slate-500">
            Manage your {roleLabel[user.role]} account details, active academic term, and notification alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={save}
          className="rounded-lg bg-blue-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
        >
          Save Changes
        </button>
      </div>

      {saved && (
        <p role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800">
          ✓ Changes saved
        </p>
      )}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-slate-200 pb-5">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-amber-500 text-lg font-bold text-blue-950">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold text-blue-950">{user.name}</p>
            <p className="text-xs text-slate-500">{subtitle(user)}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-red-200 bg-red-50 px-5 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
          >
            Sign Out
          </button>
        </div>

        <p className="mt-5 text-[10.5px] font-bold tracking-wide text-blue-900">ACCOUNT INFORMATION</p>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="pf-name" className={label}>Full Name</label>
            <input
              id="pf-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              aria-invalid={nameError ? true : undefined}
              className={`${box} bg-white font-bold text-blue-950 ${nameError ? 'border-red-500' : 'border-slate-200'}`}
            />
            {nameError && <p className="mt-1 text-xs text-red-600">{nameError}</p>}
          </div>
          <div>
            <label htmlFor="pf-role" className={label}>{roleField.label}</label>
            <input id="pf-role" readOnly value={roleField.value} className={`${box} border-slate-200 bg-slate-50 text-slate-500`} />
          </div>
          <div>
            <label htmlFor="pf-email" className={label}>MSU-Naawan Email Address</label>
            <input id="pf-email" readOnly value={user.email} className={`${box} border-slate-200 bg-slate-50 text-slate-500`} />
          </div>
          <div>
            <label htmlFor="pf-pass" className={label}>Password</label>
            <div className="relative">
              <input id="pf-pass" readOnly value="••••••••••••" className={`${box} border-blue-200 bg-white pr-36`} />
              <button
                type="button"
                onClick={() => setShowPassword(true)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-900 hover:underline"
              >
                Change Password
              </button>
            </div>
          </div>
        </div>

        <hr className="my-6 border-slate-200" />

        <p className="text-[10.5px] font-bold tracking-wide text-blue-900">ACTIVE TERM & ALERTS</p>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="pf-year" className={label}>Academic Year</label>
            <select id="pf-year" value={year} onChange={(e) => setYear(e.target.value)} className={`${box} border-slate-200 bg-white font-bold text-blue-950`}>
              <option>AY 2025–2026</option>
              <option>AY 2026–2027</option>
            </select>
          </div>
          <div>
            <label htmlFor="pf-sem" className={label}>Semester</label>
            <select id="pf-sem" value={semester} onChange={(e) => setSemester(e.target.value)} className={`${box} border-blue-200 bg-blue-50 font-bold text-blue-950`}>
              <option>1st Semester</option>
              <option>2nd Semester</option>
              <option>Midyear</option>
            </select>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
          <p className="text-xs text-slate-500">Changes apply across your MSU-Naawan E-Scheduler workspace.</p>
          <div className="flex gap-2">
            <button type="button" onClick={cancel} className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-bold text-blue-950 hover:bg-slate-50">
              Cancel
            </button>
            <button type="button" onClick={save} className="rounded-lg bg-blue-900 px-5 py-2 text-sm font-bold text-white hover:bg-blue-800">
              Save Changes
            </button>
          </div>
        </div>
      </section>

      {showPassword && <ChangePasswordModal onClose={() => setShowPassword(false)} />}
    </div>
  )
}
import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'
import { findByEmail } from '../data/mockUsers'
import { afterLoginPath, clearPortal, getPortal } from '../lib/portal'
import { badgeText, roleLabel } from '../lib/roles'
import { wasTimedOut } from '../lib/session'

export default function Login() {
  const { user, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState(() =>
    wasTimedOut() ? 'Your session ended after 30 minutes of inactivity. Please sign in again.' : '',
  )

  const portal = getPortal()
  const matched = findByEmail(email)

  if (user) return <Navigate to={afterLoginPath(user.role)} replace />
  if (!portal) return <Navigate to="/" replace />

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setInfo('')
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    const res = login(email, password, portal ?? undefined)
    setError(res.ok ? '' : res.error)
  }

  const field =
    'h-10 w-full rounded-full border bg-stone-200 px-4 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-800'

  return (
    <AuthLayout>
      <form
        onSubmit={onSubmit}
        noValidate
        className="mx-auto w-full max-w-[410px] rounded-[28px] bg-neutral-200 p-6 shadow-xl"
      >
        <div className="flex items-center gap-3">
          <img src="/escheduler-logo.png" alt="" className="h-16 w-16" />
          <div className="flex-1 border-b-2 border-blue-900 pb-1 text-xl font-bold text-blue-950">
            E-Scheduler Platform
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-blue-900 bg-indigo-50 px-3.5 py-2">
          <div>
            <p className="text-[10px] font-bold tracking-wide text-slate-500">SIGNING IN AS</p>
            <p className="text-[13px] font-bold text-blue-950">
              {roleLabel[portal.role]} · {portal.department}
            </p>
          </div>
          <Link to="/" onClick={clearPortal} className="text-xs font-bold text-blue-900 hover:underline">
            Change
          </Link>
        </div>

        <div className="mt-6 space-y-3">
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-medium text-slate-800">
              Username/Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${field} ${matched ? 'border-green-600' : 'border-slate-300'}`}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-medium text-slate-800">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${field} ${error ? 'border-red-500' : 'border-slate-300'}`}
            />
          </div>

          {matched && (
            <p className="mx-auto w-fit rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-bold text-teal-800">
              ✓ {badgeText(matched)}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {error}
            </p>
          )}

          {info && (
            <p role="status" className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
              {info}
            </p>
          )}

          <button
            type="submit"
            className="h-[41px] w-full rounded-full border-b-[3px] border-amber-500 bg-blue-900 text-sm font-bold text-white hover:bg-blue-800"
          >
            Log In
          </button>

          <div className="flex items-center gap-3 text-xs text-slate-700">
            <span className="h-px flex-1 bg-slate-500" />
            or
            <span className="h-px flex-1 bg-slate-500" />
          </div>

          <button
            type="button"
            onClick={() =>
              setInfo('Google sign-in is simulated in this prototype. Use your @msunaawan.edu.ph email above.')
            }
            className="h-[38px] w-full rounded-full bg-[#3b5b8c] text-sm text-white hover:opacity-90"
          >
            Sign in with Google
          </button>
        </div>
      </form>
    </AuthLayout>
  )
}
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { findByEmail } from '../data/mockUsers'
import { badgeText, roleHome } from '../lib/roles'

export default function Login() {
  const { user, login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const matched = findByEmail(email)
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname

  if (user) return <Navigate to={from ?? roleHome[user.role]} replace />

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setInfo('')
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    const res = login(email, password)
    setError(res.ok ? '' : res.error)
  }

  const field =
    'h-10 w-full rounded-full border bg-stone-200 px-4 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-800'

  return (
    <div className="min-h-screen bg-[linear-gradient(90deg,#f59e0b_0%,#1e3a8a_66%,#1e3a8a_100%)]">
      <header className="flex items-center gap-3 px-6 py-5">
        <img src="/msu-logo.png" alt="MSU-Naawan seal" className="h-12 w-12" />
        <span className="text-[15px] text-slate-800">Mindanao State University at Naawan</span>
      </header>

      <main className="grid items-center gap-10 px-6 pb-10 lg:min-h-[calc(100vh-88px)] lg:grid-cols-[1fr_440px] lg:px-20">
        <section className="hidden max-w-xl text-white lg:block">
          <h1 className="text-[26px] font-bold leading-tight">
            The E-Scheduler for Business &amp; IT Leaders.
          </h1>
          <p className="mt-5 text-[15px] leading-7">
            Take control of your academic journey with a scheduling platform built specifically for the
            College of Business and Information Technology. Effortlessly coordinate your classes, labs,
            advising and appointments in one centralized hub. Designed to eliminate scheduling conflicts
            and maximize your productivity.
          </p>
          <p className="mt-6 text-[15px] font-bold leading-7">
            Our smart system ensures you spend less time planning and more time building the future.
          </p>
        </section>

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

          <div className="mt-10 space-y-3">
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
              <p
                role="status"
                className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800"
              >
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
      </main>
    </div>
  )
}
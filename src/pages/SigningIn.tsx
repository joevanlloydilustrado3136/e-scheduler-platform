import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'
import { badgeText } from '../lib/roles'
import type { User } from '../types'

function checks(u: User): string[] {
  switch (u.role) {
    case 'dean':
      return ['Account verified', 'Role verified: Dean', 'Scope set: all CBIT departments', 'Opening the Dean dashboard']
    case 'student':
      return ['Account verified', 'Role verified: Student', `Program and section set: ${u.program}`, 'Opening My Schedule']
    case 'faculty':
      return ['Account verified', 'Role verified: Faculty', `Department scope set: ${u.department}`, 'Opening your Faculty dashboard']
    default:
      return ['Account verified', 'Role verified: Chairperson', `Department scope set: ${u.department}`, 'Opening the Chairperson dashboard']
  }
}

export default function SigningIn() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [filled, setFilled] = useState(false)

  useEffect(() => {
    const grow = setTimeout(() => setFilled(true), 50)
    const go = setTimeout(() => navigate('/welcome', { replace: true }), 1500)
    return () => {
      clearTimeout(grow)
      clearTimeout(go)
    }
  }, [navigate])

  if (!user) return null
  const steps = checks(user)

  return (
    <AuthLayout wide>
      <section className="mx-auto flex min-h-[460px] w-full max-w-[560px] flex-col items-center justify-center gap-4 rounded-[20px] border border-slate-200 bg-stone-50 p-8 shadow-xl">
        <div
          role="status"
          aria-label="Signing in"
          className="h-14 w-14 animate-spin rounded-full border-[5px] border-slate-200 border-t-amber-500"
        />
        <h2 className="text-[26px] font-bold text-blue-950">Signing you in…</h2>
        <p className="text-[13px] text-slate-500">
          {user.name} · {badgeText(user)}
        </p>

        <ul className="w-full max-w-[300px] space-y-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[13px] text-blue-950">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${i === steps.length - 1 ? 'bg-amber-500' : 'bg-green-600'}`} />
              {s}
            </li>
          ))}
        </ul>

        <div className="h-2 w-full max-w-[400px] overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full bg-blue-900 transition-[width] duration-[1400ms] ease-out ${
              filled ? 'w-full' : 'w-[10%]'
            }`}
          />
        </div>
      </section>
    </AuthLayout>
  )
}
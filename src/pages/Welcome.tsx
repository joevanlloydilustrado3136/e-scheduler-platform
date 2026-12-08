import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'
import { markEntered } from '../lib/portal'
import { roleHome } from '../lib/roles'
import type { Role, User } from '../types'

const look: Record<Role, { letter: string; color: string }> = {
  student: { letter: 'S', color: 'bg-blue-600' },
  faculty: { letter: 'F', color: 'bg-green-700' },
  chairperson: { letter: 'C', color: 'bg-blue-900' },
  dean: { letter: 'D', color: 'bg-amber-800' },
}

function workspace(u: User): { title: string; desc: string } {
  switch (u.role) {
    case 'dean':
      return { title: 'CBIT Dean', desc: 'Review FTL submissions and schedule overrides' }
    case 'student':
      return { title: 'Student', desc: 'View your published class schedule' }
    case 'faculty':
      return { title: 'Faculty', desc: 'View your teaching load and review shared drafts' }
    default:
      return {
        title: `Department Chairperson · ${u.department}`,
        desc: `Build, review and publish the ${u.department} schedule`,
      }
  }
}

export default function Welcome() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [remember, setRemember] = useState(false)

  if (!user) return null
  const role = user.role
  const ws = workspace(user)
  const firstName = user.name.split(' ')[0]

  const onContinue = () => {
    markEntered()
    navigate(roleHome[role], { replace: true })
  }

  return (
    <AuthLayout wide>
      <section className="mx-auto w-full max-w-[560px] rounded-[20px] border border-slate-200 bg-stone-50 p-8 shadow-xl">
        <p className="text-lg font-bold text-blue-950">E-Scheduler Platform</p>
        <p className="text-[11px] font-bold text-amber-500">MSU-Naawan · CBIT</p>

        <p className="mt-4 text-[11px] font-bold tracking-wide text-slate-500">STEP 2 OF 2 · AFTER SIGN-IN</p>
        <h2 className="mt-1 text-[28px] font-bold text-blue-950">Welcome back, {firstName}</h2>
        <p className="mt-1 text-[13px] text-slate-500">
          Your account has more than one workspace. Choose where to continue.
        </p>

        <div className="mt-4 flex items-center gap-3 rounded-xl border-2 border-blue-900 bg-indigo-50 px-3.5 py-2.5">
          <span
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white ${look[role].color}`}
          >
            {look[role].letter}
          </span>
          <span className="flex-1">
            <span className="block text-sm font-bold text-blue-950">{ws.title}</span>
            <span className="block text-xs text-slate-500">{ws.desc}</span>
          </span>
          <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full border-[1.5px] border-blue-900 bg-blue-900">
            <span className="h-2 w-2 rounded-full bg-white" />
          </span>
        </div>

        <label className="mt-4 flex cursor-pointer items-center gap-2 text-[13px] text-blue-950">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-[18px] w-[18px] accent-blue-900"
          />
          Remember my choice on this device
        </label>

        <button
          type="button"
          onClick={onContinue}
          className="mt-5 h-12 w-full rounded-[10px] bg-blue-900 text-[15px] font-bold text-white hover:bg-blue-800"
        >
          Continue to workspace
        </button>
        <p className="mt-3 text-center text-[11px] text-slate-500">
          Only roles assigned to your account are shown. You can switch workspace later from the profile menu.
        </p>
      </section>
    </AuthLayout>
  )
}
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'
import { roleHome } from '../lib/roles'
import { setPortal } from '../lib/portal'
import type { Role } from '../types'

const roles: { role: Role; letter: string; color: string; title: string; desc: string }[] = [
  { role: 'student', letter: 'S', color: 'bg-blue-600', title: 'Student', desc: 'View your published class schedule' },
  { role: 'faculty', letter: 'F', color: 'bg-green-700', title: 'Faculty', desc: 'View your teaching load and review shared drafts' },
  { role: 'chairperson', letter: 'C', color: 'bg-blue-900', title: 'Department Chairperson', desc: 'Build, review and publish schedules' },
  { role: 'dean', letter: 'D', color: 'bg-amber-800', title: 'Dean', desc: 'Review FTL submissions and schedule overrides' },
]

const departments = [
  { code: 'DABM', name: 'Department of Accountancy and Business Management' },
  { code: 'DHM', name: 'Department of Hospitality Management' },
  { code: 'DIT', name: 'Department of Information Technology' },
]

export default function PortalSelect() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState<Role | null>(null)
  const [department, setDepartment] = useState<string | null>(null)

  if (user) return <Navigate to={roleHome[user.role]} replace />

  const needsDepartment = role !== null && role !== 'dean'
  const ready = role !== null && (!needsDepartment || department !== null)
  const deptName = departments.find((d) => d.code === department)?.name

  function onContinue() {
    if (!role || !ready) return
    setPortal({ role, department: role === 'dean' ? 'CBIT' : (department as string) })
    navigate('/login')
  }

  return (
    <AuthLayout wide>
      <section className="mx-auto w-full max-w-[560px] rounded-[20px] border border-slate-200 bg-stone-50 p-8 shadow-xl">
        <p className="text-lg font-bold text-blue-950">E-Scheduler Platform</p>
        <p className="text-[11px] font-bold text-amber-500">MSU-Naawan · CBIT</p>

        <p className="mt-4 text-[11px] font-bold tracking-wide text-slate-500">STEP 1 OF 2 · CHOOSE YOUR PORTAL</p>
        <h2 className="mt-1 text-[28px] font-bold text-blue-950">Who is signing in?</h2>
        <p className="mt-1 text-[13px] text-slate-500">
          Pick your role and department so we can take you to the right workspace. Your account decides what
          you can actually open.
        </p>

        <div role="radiogroup" aria-label="Role" className="mt-4 space-y-2">
          {roles.map((r) => {
            const on = role === r.role
            return (
              <button
                key={r.role}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setRole(r.role)}
                className={`flex w-full items-center gap-3 rounded-xl bg-white px-3.5 py-2.5 text-left ${
                  on ? 'border-2 border-blue-900 bg-indigo-50' : 'border border-slate-200 hover:border-slate-400'
                }`}
              >
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white ${r.color}`}>
                  {r.letter}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-bold text-blue-950">{r.title}</span>
                  <span className="block text-xs text-slate-500">{r.desc}</span>
                </span>
                <span
                  aria-hidden
                  className={`grid h-5 w-5 place-items-center rounded-full border-[1.5px] ${
                    on ? 'border-blue-900 bg-blue-900' : 'border-slate-400 bg-white'
                  }`}
                >
                  {on && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
              </button>
            )
          })}
        </div>

        {needsDepartment && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold text-blue-950">Department</p>
            <div role="radiogroup" aria-label="Department" className="flex flex-wrap gap-2">
              {departments.map((d) => {
                const on = department === d.code
                return (
                  <button
                    key={d.code}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setDepartment(d.code)}
                    className={`rounded-full border px-5 py-2 text-[13px] ${
                      on
                        ? 'border-blue-900 bg-blue-900 font-bold text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                    }`}
                  >
                    {d.code}
                  </button>
                )
              })}
            </div>
            {deptName && <p className="mt-2 text-xs text-slate-500">{deptName}</p>}
          </div>
        )}

        {role === 'dean' && (
          <p className="mt-4 text-xs text-slate-500">Deans oversee all CBIT departments, so no department is needed.</p>
        )}

        <button
          type="button"
          onClick={onContinue}
          disabled={!ready}
          className="mt-5 h-12 w-full rounded-[10px] bg-blue-900 text-[15px] font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue to sign in
        </button>
        <p className="mt-3 text-center text-[11px] text-slate-500">
          Your role and department are verified again after you sign in.
        </p>
      </section>
    </AuthLayout>
  )
}
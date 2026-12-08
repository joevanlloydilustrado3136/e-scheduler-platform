import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { updatePassword } from '../data/mockUsers'

const input =
  'h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-800'

export default function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!user) return null
  const account = user

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const found: Record<string, string> = {}
    if (current !== account.password) found.current = 'Current password is incorrect.'
    if (next.length < 8 || !/[A-Z]/.test(next) || !/[a-z]/.test(next) || !/\d/.test(next)) {
      found.next = 'Use at least 8 characters with an uppercase letter, a lowercase letter and a number.'
    } else if (next === current) {
      found.next = 'The new password must be different from the current one.'
    }
    if (confirm !== next) found.confirm = 'Passwords do not match.'

    setErrors(found)
    if (Object.keys(found).length === 0) {
      updatePassword(account.id, next)
      setDone(true)
    }
  }

  const field = (id: string, label: string, value: string, set: (v: string) => void, error?: string) => (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-bold text-blue-950">
        {label}
      </label>
      <input
        id={id}
        type="password"
        autoComplete="off"
        value={value}
        onChange={(e) => set(e.target.value)}
        className={`${input} ${error ? 'border-red-500' : 'border-slate-300'}`}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Change password"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {done ? (
          <div className="text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-xl text-emerald-700">✓</div>
            <h2 className="mt-3 text-xl font-bold text-blue-950">Password updated</h2>
            <p className="mt-1 text-sm text-slate-500">Use your new password the next time you sign in.</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 h-10 w-full rounded-lg bg-blue-900 text-sm font-bold text-white hover:bg-blue-800"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-blue-950">Change password</h2>
              <p className="text-sm text-slate-500">Choose a strong password you do not use elsewhere.</p>
            </div>
            {field('cp-current', 'Current password', current, setCurrent, errors.current)}
            {field('cp-new', 'New password', next, setNext, errors.next)}
            {field('cp-confirm', 'Confirm new password', confirm, setConfirm, errors.confirm)}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-blue-950 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800">
                Update password
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
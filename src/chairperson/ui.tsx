
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'

export const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#14224f] outline-none focus:border-blue-900 focus:ring-2 focus:ring-blue-900/10 disabled:bg-slate-50 disabled:text-slate-400'

export const Card = ({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) => (
  <div
    className={`rounded-2xl border border-slate-200/70 bg-white shadow-sm ${className}`}
  >
    {children}
  </div>
)

export function Pill({
  tone,
  children,
}: {
  tone: 'green' | 'amber' | 'red' | 'blue' | 'slate'
  children: ReactNode
}) {
  const c = {
    green: 'bg-green-100 text-green-800',
    amber: 'bg-amber-100 text-amber-800',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-blue-50 text-blue-800',
    slate: 'bg-slate-100 text-slate-600',
  }[tone]

  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold ${c}`}
    >
      {children}
    </span>
  )
}

export function Banner({
  tone,
  children,
  right,
}: {
  tone: 'green' | 'red' | 'amber'
  children: ReactNode
  right?: ReactNode
}) {
  const c = {
    green: 'border-green-300 bg-green-50 text-green-800',
    red: 'border-red-300 bg-red-50 text-red-700',
    amber: 'border-amber-300 bg-amber-50 text-amber-900',
  }[tone]

  return (
    <div
      role={tone === 'red' ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-4 rounded-xl border px-5 py-3 text-sm font-semibold ${c}`}
    >
      <span>{children}</span>
      {right && <span className="text-xs font-medium">{right}</span>}
    </div>
  )
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: T; label: string; danger?: boolean }[]
  value: T
  onChange: (t: T) => void
}) {
  return (
    <div className="flex gap-6 border-b border-slate-200" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={`-mb-px border-b-2 pb-2 text-sm font-bold ${
            value === t.id
              ? t.danger
                ? 'border-red-600 text-red-600'
                : 'border-blue-900 text-[#14224f]'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function Modal({
  title,
  subtitle,
  onClose,
  children,
  width = 'max-w-lg',
}: {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  width?: string
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`max-h-[92vh] w-full ${width} overflow-y-auto rounded-2xl bg-white shadow-xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between rounded-t-2xl bg-[#14224f] px-6 py-4 text-white">
          <div>
            <div className="text-base font-bold">{title}</div>
            {subtitle && (
              <div className="text-xs text-white/70">{subtitle}</div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-lg text-white/80 hover:text-white"
          >
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export function Pager({
  page,
  pages,
  onChange,
}: {
  page: number
  pages: number
  onChange: (p: number) => void
}) {
  if (pages <= 1) return null

  const b =
    'h-8 min-w-8 rounded-lg border border-slate-200 px-2 text-sm text-blue-900 disabled:opacity-40'

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={b}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        ←
      </button>

      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button
          type="button"
          key={p}
          onClick={() => onChange(p)}
          className={`${b} ${
            p === page ? 'border-blue-900 bg-blue-900 text-white' : ''
          }`}
        >
          {p}
        </button>
      ))}

      <button
        type="button"
        className={b}
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        →
      </button>
    </div>
  )
}

export const PrimaryBtn = ({
  children,
  type = 'button',
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type={type}
    {...p}
    className={`rounded-xl bg-blue-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 ${p.className ?? ''}`}
  >
    {children}
  </button>
)

export const OutlineBtn = ({
  children,
  type = 'button',
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type={type}
    {...p}
    className={`rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#14224f] hover:bg-slate-50 disabled:opacity-50 ${p.className ?? ''}`}
  >
    {children}
  </button>
)

export const AmberBtn = ({
  children,
  type = 'button',
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type={type}
    {...p}
    className={`rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-[#14224f] hover:bg-amber-400 disabled:opacity-50 ${p.className ?? ''}`}
  >
    {children}
  </button>
)

export function PageTitle({
  eyebrow,
  title,
  subtitle,
  right,
}: {
  eyebrow?: string
  title: string
  subtitle: string
  right?: ReactNode
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        {eyebrow && (
          <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            {eyebrow}
          </div>
        )}
        <h1 className="text-3xl font-extrabold text-[#14224f]">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
      {right}
    </div>
  )
}

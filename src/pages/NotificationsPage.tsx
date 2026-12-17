import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import type { Note } from '../data/notifications'

const tone: Record<Note['tone'], { pill: string; dot: string; border: string }> = {
  blue: { pill: 'bg-blue-50 text-blue-900', dot: 'bg-blue-900', border: 'border-blue-300' },
  amber: { pill: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500', border: 'border-amber-300' },
  green: { pill: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-600', border: 'border-emerald-300' },
  slate: { pill: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400', border: 'border-slate-200' },
  red: { pill: 'bg-red-100 text-red-700', dot: 'bg-red-600', border: 'border-red-300' },
}

const subtitle = {
  student: 'Updates to your published schedule, all in one place.',
  faculty: 'Schedule and assignment updates for your teaching load.',
  chairperson: 'Conflicts, FTL status and remarks for your department.',
  dean: 'FTL submissions and schedule overrides that need your attention.',
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const { list, unread, markRead, markAllRead } = useNotifications()
  const [tab, setTab] = useState<'all' | 'unread'>('all')

  if (!user) return null

  const all = list(user.role, user.department)
  const count = unread(user.role, user.department)
  const shown = tab === 'unread' ? all.filter((n) => n.isUnread) : all

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold text-blue-950">Notifications</h1>
          <p className="text-sm text-slate-500">{subtitle[user.role]}</p>
        </div>
        <button
          type="button"
          onClick={() => markAllRead(user.role, user.department)}
          disabled={count === 0}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-blue-950 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Mark all as read
        </button>
      </div>

      <div className="mt-4 flex gap-2" role="tablist">
        {(['all', 'unread'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 text-xs font-bold ${
              tab === t ? 'bg-blue-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            {t === 'all' ? 'All updates' : `Unread (${count})`}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-bold text-blue-950">You’re all caught up</p>
          <p className="mt-1 text-sm text-slate-500">New updates will appear here.</p>
        </div>
      ) : (
        <>
          <p className="mt-6 text-[10.5px] font-bold tracking-wide text-slate-500">THIS WEEK</p>
          <div className="mt-2 space-y-3">
            {shown.map((n) => (
              <article
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`cursor-pointer rounded-xl border bg-white p-4 ${
                  n.isUnread ? `border-2 ${tone[n.tone].border}` : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  {n.isUnread && <span className={`h-2 w-2 rounded-full ${tone[n.tone].dot}`} aria-label="Unread" />}
                  <span className={`rounded-md px-2.5 py-1 text-[10px] font-bold ${tone[n.tone].pill}`}>{n.kind}</span>
                  <span className="ml-auto text-xs text-slate-500">{n.time}</span>
                </div>
                <h2 className="mt-2 text-[17px] font-bold text-blue-950">{n.title}</h2>
                <p className="text-xs text-slate-500">{n.detail}</p>

                {n.change && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <div className="flex flex-1 items-center gap-3 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="text-[10px] font-bold text-slate-500">PREVIOUS</span>
                      <span className="text-slate-400 line-through">{n.change.from}</span>
                    </div>
                    <span aria-hidden className="text-slate-500">→</span>
                    <div className="flex flex-1 items-center gap-3 rounded-lg bg-blue-50 px-3 py-2">
                      <span className="text-[10px] font-bold text-blue-900">UPDATED</span>
                      <span className="font-bold text-blue-950">{n.change.to}</span>
                    </div>
                  </div>
                )}

                {n.link && (
                  <div className="mt-3 text-right">
                    <Link
                      to={n.link.to}
                      onClick={() => markRead(n.id)}
                      className="inline-block rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-900 hover:bg-blue-100"
                    >
                      {n.link.label}
                    </Link>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
import { DAYS, DEMO, toMinutes } from '../data/studentSchedule'
import { dayEntries, gapsOf, type TeachEntry } from '../data/facultySchedule'

const HOUR_START = 8
const HOURS = Array.from({ length: 13 }, (_, i) => HOUR_START + i)
const hourLabel = (h: number) => `${h % 12 || 12} ${h >= 12 ? 'PM' : 'AM'}`

interface Props {
  entries: TeachEntry[]
  row?: number
  onSelect?: (e: TeachEntry) => void
}

export default function TeachingGrid({ entries, row = 52, onSelect }: Props) {
  const next = dayEntries(DEMO.day, entries).find((x) => toMinutes(x.start) > DEMO.minutes)
  const top = (minutes: number) => ((minutes - HOUR_START * 60) / 60) * row

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[640px]">
        <div className="grid gap-2" style={{ gridTemplateColumns: '48px repeat(5, minmax(0, 1fr))' }}>
          <div />
          {DAYS.map((d) => (
            <div
              key={d.key}
              className={`rounded-lg py-2 text-center text-[11px] font-bold ${
                d.key === DEMO.day ? 'bg-blue-900 text-white' : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              {d.label} {d.date}
            </div>
          ))}
        </div>

        <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: '48px repeat(5, minmax(0, 1fr))' }}>
          <div className="relative" style={{ height: HOURS.length * row }}>
            {HOURS.map((h, i) => (
              <span key={h} className="absolute right-1 -translate-y-1/2 text-[10px] text-slate-500" style={{ top: i * row }}>
                {hourLabel(h)}
              </span>
            ))}
          </div>

          {DAYS.map((d) => {
            const items = dayEntries(d.key, entries)
            return (
              <div key={d.key} className="relative border-t border-slate-100" style={{ height: HOURS.length * row }}>
                {HOURS.map((h, i) => (
                  <div key={h} className="absolute inset-x-0 border-t border-slate-100" style={{ top: i * row }} />
                ))}

                {gapsOf(items).map((g) => (
                  <div
                    key={g.from.id + g.to.id}
                    className={`absolute inset-x-0.5 grid place-items-center rounded-md border text-[9px] font-bold ${
                      g.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-300 bg-red-50 text-red-700'
                    }`}
                    style={{
                      top: top(toMinutes(g.from.end)) + 1,
                      height: (Math.min(g.minutes, 60) / 60) * row - 2,
                    }}
                  >
                    {g.ok ? 'Required interval' : 'Too short'}
                  </div>
                ))}

                {items.map((e) => {
                  const isNext = d.key === DEMO.day && next?.id === e.id
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => onSelect?.(e)}
                      className={`absolute inset-x-0.5 overflow-hidden rounded-md border px-1.5 py-1 text-left text-[10px] leading-tight hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 ${
                        isNext ? 'border-amber-400 bg-amber-50 text-amber-800' : 'border-blue-400 bg-blue-50 text-blue-950'
                      }`}
                      style={{
                        top: top(toMinutes(e.start)) + 1,
                        height: ((toMinutes(e.end) - toMinutes(e.start)) / 60) * row - 2,
                      }}
                    >
                      <span className="block truncate font-bold">
                        {e.code} · {e.title}
                      </span>
                      <span className="block truncate opacity-80">
                        {e.block} · {e.room}
                      </span>
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
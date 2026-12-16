import { useState } from 'react'
import { PARTNER_DEPTS, TODAY } from '../data'
import { useChair } from '../useChair'
import { Modal, OutlineBtn, PrimaryBtn, inputCls } from '../ui'

const EXPIRES = [{ d: 7, l: 'In 7 days' }, { d: 14, l: 'In 14 days' }, { d: 30, l: 'In 30 days' }]
const emailOk = (e: string) => /^[^\s@]+@msunaawan\.edu\.ph$/i.test(e.trim())
const addDays = (d: number) => new Date(TODAY.getTime() + d * 86400000)
const fmtLong = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export default function ExternalLinkModal({ onClose }: { onClose: () => void }) {
  const c = useChair()
  const [dept, setDept] = useState(PARTNER_DEPTS[0].name)
  const [email, setEmail] = useState(PARTNER_DEPTS[0].email)
  const [version, setVersion] = useState<'pub' | 'draft'>('pub')
  const [access, setAccess] = useState('View & Comment Only')
  const [days, setDays] = useState(14)
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)

  const vLabel = version === 'pub' ? `Published v${c.published.version}` : `Draft v${c.draftVersion}`
  const slug = `cbit-v${version === 'pub' ? c.published.version : c.draftVersion}-${(dept.length * 7919 + days * 31).toString(16).slice(0, 5)}`
  const url = `https://escheduler.msunaawan.edu.ph/ext/${slug}`
  const exp = addDays(days)

  const pick = (name: string) => { setDept(name); setEmail(PARTNER_DEPTS.find((p) => p.name === name)?.email ?? ''); setErr('') }
  const send = () => {
    if (!emailOk(email)) return setErr('Enter a verified @msunaawan.edu.ph coordinator email before sending.')
    c.sendLink({ dept: dept.replace(/^Department of /, '').replace(/ \(.*/, ''), email, version: vLabel, access, expires: fmtLong(exp), url })
    setSent(true); setErr('')
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true) } catch { setErr('Could not copy automatically — select the link and copy it manually.') }
  }

  return (
    <Modal title="Send External Coordination Link" subtitle="Share a read-only schedule view with partner departments" onClose={onClose} width="max-w-xl">
      <div className="space-y-4 text-sm">
        <label className="block text-xs font-bold">1. Partner Department / Recipient
          <select className={`${inputCls} mt-1`} value={dept} onChange={(e) => pick(e.target.value)}>{PARTNER_DEPTS.map((p) => <option key={p.name}>{p.name}</option>)}</select></label>
        <label className="block text-xs font-bold">Department Coordinator Email
          <div className="relative mt-1"><input className={`${inputCls} ${err ? 'border-red-400' : emailOk(email) ? 'border-green-500' : ''}`} value={email} onChange={(e) => { setEmail(e.target.value); setErr('') }} />
            {emailOk(email) && <span className="absolute right-3 top-2.5 rounded-full bg-green-100 px-2 py-0.5 text-[10px] text-green-800">✓ Verified</span>}</div></label>
        <fieldset className="space-y-2 text-xs font-bold"><legend className="mb-1">2. Schedule Version to Share</legend>
          {([['pub', `Published Schedule · v${c.published.version} (Recommended)`, `Live since ${c.published.since} · ${c.sections.length}/${c.sections.length} sections · Includes GE & service courses`],
            ['draft', `Draft Schedule · v${c.draftVersion} (${c.conflicts.length} active conflicts)`, "Watermarked 'DRAFT PREVIEW' for inter-college cross-checking"]] as const).map(([v, t, d]) => (
            <label key={v} className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${version === v ? 'border-amber-400 bg-amber-50' : 'border-slate-200'}`}>
              <input type="radio" name="ver" checked={version === v} onChange={() => setVersion(v)} /><span><span className="block">{t}</span><span className="font-normal text-slate-500">{d}</span></span></label>))}
        </fieldset>
        <div className="grid grid-cols-2 gap-3 text-xs font-bold">
          <label>3. Link Permissions<select className={`${inputCls} mt-1`} value={access} onChange={(e) => setAccess(e.target.value)}><option>View & Comment Only</option><option>View Only</option></select></label>
          <label>Expires<select className={`${inputCls} mt-1`} value={days} onChange={(e) => setDays(+e.target.value)}>{EXPIRES.map((x) => <option key={x.d} value={x.d}>{x.l} ({fmtLong(addDays(x.d))})</option>)}</select></label>
        </div>
        <div className="text-xs font-bold">Generated External Link
          <div className="mt-1 flex gap-2"><input readOnly className={`${inputCls} bg-slate-50`} value={url} /><OutlineBtn onClick={copy}>{copied ? 'Copied ✓' : 'Copy link'}</OutlineBtn></div></div>
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs"><b>External links grant read-only access to shared service courses only.</b><br />Partner departments cannot edit CBIT rooms, loads, or publish status.</div>
        {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700">{err}</div>}
        {sent && <div role="status" className="rounded-lg bg-green-50 p-3 text-xs font-semibold text-green-800">✓ Link sent to {email}.</div>}
        <div className="text-xs font-semibold text-green-800">Active external links ({c.links.length}): {c.links.map((l) => `${l.dept} · Sent ${l.sentAt}`).join(' · ')}</div>
        <div className="flex justify-between border-t border-slate-100 pt-4"><OutlineBtn onClick={onClose}>{sent ? 'Close' : 'Cancel'}</OutlineBtn><PrimaryBtn onClick={send} disabled={sent}>Send External Link</PrimaryBtn></div>
      </div>
    </Modal>
  )
}

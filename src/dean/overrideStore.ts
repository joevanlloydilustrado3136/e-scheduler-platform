import type { OverrideRequest } from './data'

export const OVERRIDE_STORAGE_KEY = 'escheduler:v1:override-requests'

export function readOverrideRequests(): OverrideRequest[] {
  try {
    const raw = localStorage.getItem(OVERRIDE_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as OverrideRequest[]) : []
  } catch {
    return []
  }
}

export function writeOverrideRequests(requests: OverrideRequest[]) {
  localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(requests))
  window.dispatchEvent(new Event('escheduler:override-requests-updated'))
}

export function saveOverrideRequest(request: OverrideRequest) {
  const current = readOverrideRequests()
  const next = [request, ...current.filter((item) => item.id !== request.id)]
  writeOverrideRequests(next)
  return next
}

export function decideOverrideRequest(
  id: string,
  decision: 'Approved' | 'Declined',
  decidedBy: string,
  remarks = '',
) {
  const current = readOverrideRequests()
  if (!current.some((item) => item.id === id)) return null

  const next = current.map((item) =>
    item.id === id
      ? {
          ...item,
          status: decision,
          decidedBy,
          decidedAt: new Date().toISOString(),
          remarks: remarks.trim(),
          note:
            decision === 'Approved'
              ? `Approved by ${decidedBy}`
              : `Declined by ${decidedBy}${remarks.trim() ? ` · ${remarks.trim()}` : ''}`,
        }
      : item,
  )

  writeOverrideRequests(next)
  return next.find((item) => item.id === id) ?? null
}
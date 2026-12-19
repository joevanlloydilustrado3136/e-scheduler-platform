import { useState } from 'react'

const KEY = 'escheduler:v1:privacy-accepted'

function alreadyAccepted(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

// Shown once, before first use, until the person accepts it (NFR-PR02, Data Privacy Act of 2012, RA 10173).
export default function PrivacyNotice() {
  const [accepted, setAccepted] = useState(alreadyAccepted)

  if (accepted) return null

  const accept = () => {
    try {
      localStorage.setItem(KEY, '1')
    } catch {
      /* storage unavailable: the notice will show again next visit */
    }
    setAccepted(true)
  }

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4 print:hidden">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <p className="text-[10.5px] font-bold tracking-wide text-slate-500">DATA PRIVACY NOTICE</p>
        <h2 id="privacy-title" className="text-xl font-bold text-blue-950">
          Before you use the E-Scheduler
        </h2>

        <div className="mt-3 space-y-3 text-sm text-slate-600">
          <p>
            The E-Scheduler Platform for the College of Business and Information Technology (CBIT), Mindanao State
            University at Naawan, handles personal data in line with the Data Privacy Act of 2012 (Republic Act No.
            10173).
          </p>
          <div>
            <p className="font-bold text-blue-950">What we collect</p>
            <p>
              Only what is needed to sign you in and show the right schedule: your name, institutional email, role,
              department or program, and your class or teaching schedule.
            </p>
          </div>
          <div>
            <p className="font-bold text-blue-950">How it is used</p>
            <p>
              To prepare, review, publish, and show class schedules, and to send in-system notices about them. We do
              not collect unrelated personal information.
            </p>
          </div>
          <div>
            <p className="font-bold text-blue-950">Who can see it</p>
            <p>
              Your schedule is shown to you and to the authorized scheduling roles of your department. Faculty contact
              details are visible only to the Chairperson, the Dean where authorized, and the faculty member
              concerned.
            </p>
          </div>
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            This is an academic prototype that runs on sample data only. Do not enter real passwords or personal
            information.
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            autoFocus
            onClick={accept}
            className="rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
          >
            I understand and agree
          </button>
        </div>
      </div>
    </div>
  )
}
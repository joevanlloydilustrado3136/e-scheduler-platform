import type { ReactNode } from 'react'

export default function AuthLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-[linear-gradient(90deg,#f59e0b_0%,#1e3a8a_66%,#1e3a8a_100%)]">
      <header className="flex items-center gap-3 px-6 py-5">
        <img src="/msu-logo.png" alt="MSU-Naawan seal" className="h-12 w-12" />
        <span className="text-[15px] text-slate-800">Mindanao State University at Naawan</span>
      </header>

      <main
        className={`grid flex-1 items-center gap-10 px-6 pb-6 lg:px-20 ${
          wide ? 'lg:grid-cols-[1fr_580px]' : 'lg:grid-cols-[1fr_440px]'
        }`}
      >
        <section className="hidden max-w-xl text-white lg:block">
          <h1 className="text-[26px] font-bold leading-tight">
            The E-Scheduler for Business &amp; IT Leaders.
          </h1>
          <p className="mt-5 text-[15px] leading-7">
            Take control of your academic journey with a scheduling platform built specifically for the
            College of Business and Information Technology. Effortlessly coordinate your classes, labs,
            advising and appointments in one centralized hub. Designed to eliminate scheduling conflicts
            and maximize your productivity.
          </p>
          <p className="mt-6 text-[15px] font-bold leading-7">
            Our smart system ensures you spend less time planning and more time building the future.
          </p>
        </section>

        {children}
      </main>

      <footer className="px-6 pb-5 text-center text-[11px] text-white/80 lg:px-20 lg:text-left">
        CBIT · MSU-Naawan · 1st Sem AY 2026–2027
      </footer>
    </div>
  )
}
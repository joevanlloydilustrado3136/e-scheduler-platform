export default function ModulePage({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <p className="text-[10.5px] font-bold tracking-wide text-slate-500">DEPARTMENT WORKSPACE</p>
      <h1 className="mt-1 text-[30px] font-bold text-blue-950">{title}</h1>
      <p className="text-sm text-slate-500">{subtitle ?? 'Prototype · Sample academic data'}</p>

      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        This page is coming next.
      </div>
    </div>
  )
}
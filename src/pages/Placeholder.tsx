import { useAuth } from '../context/AuthContext'

export default function Placeholder({ title }: { title: string }) {
  const { user, logout } = useAuth()

  return (
    <main className="grid min-h-screen place-items-center bg-stone-100 p-6">
      <div className="rounded-2xl bg-white p-8 text-center shadow">
        <h1 className="text-2xl font-bold text-blue-950">{title}</h1>
        <p className="mt-2 text-slate-600">Signed in as {user?.name ?? 'nobody'}</p>
        <button
          onClick={logout}
          className="mt-6 rounded-full bg-blue-900 px-6 py-2 font-bold text-white"
        >
          Sign Out
        </button>
      </div>
    </main>
  )
}
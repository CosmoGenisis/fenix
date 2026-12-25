import Link from 'next/link'

export function AuthUnavailable({ action }: { action: 'sign in' | 'create an account' }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f4ec] px-4 py-10">
      <section className="w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">Fenix demo mode</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">
          You can explore Fenix without {action === 'sign in' ? 'signing in' : 'an account'}.
        </h1>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          Clerk authentication is not configured in this environment, so account-backed pages are
          unavailable. The interactive demo uses sample data only and saves nothing.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/demo" className="rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800">
            Open sample-data demo
          </Link>
          <Link href="/" className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50">
            Back home
          </Link>
        </div>
      </section>
    </main>
  )
}

'use client'

import Link from 'next/link'

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center px-6 py-12">
      <section className="w-full rounded-[2rem] border border-rose-100 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-600">Dashboard unavailable</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950">We could not load your finance data.</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600">
          This can happen when the database or authentication service is not configured, or when a
          connected service is temporarily unavailable. Your saved data has not been changed.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800">
            Try again
          </button>
          <Link href="/demo" className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50">
            Open sample-data demo
          </Link>
        </div>
      </section>
    </main>
  )
}

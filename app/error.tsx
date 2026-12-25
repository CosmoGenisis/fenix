'use client'

import Link from 'next/link'

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f4ec] px-4 py-10">
      <section className="w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-3xl font-black tracking-tight text-slate-950">Something went wrong.</h1>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          Fenix could not finish loading this page. Try again, or explore the sample-data demo.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800">
            Try again
          </button>
          <Link href="/demo" className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50">
            Open demo
          </Link>
        </div>
      </section>
    </main>
  )
}

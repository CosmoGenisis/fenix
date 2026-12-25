export default function DashboardLoading() {
  return (
    <main className="mx-auto w-full max-w-[1400px] space-y-6 p-8 lg:p-12" aria-busy="true" aria-label="Loading dashboard">
      <div className="h-10 w-48 animate-pulse rounded-2xl bg-slate-200" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 animate-pulse rounded-3xl bg-white shadow-sm" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-[2rem] bg-white shadow-sm" />
      <p className="sr-only">Loading your Fenix dashboard…</p>
    </main>
  )
}

export default function Loading() {
  return <main className="page-width min-h-screen py-10" aria-label="Loading Calorie AI">
    <div className="animate-pulse">
      <div className="h-4 w-28 rounded bg-[#e6ebe6]" />
      <div className="mt-4 h-10 w-64 rounded-lg bg-[#e6ebe6]" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-[#e6ebe6]" />
      <div className="mt-8 grid gap-4 lg:grid-cols-[1.25fr_.75fr]"><div className="panel h-64 bg-[#eef1ed]" /><div className="panel h-64 bg-[#eef1ed]" /></div>
    </div>
    <span className="sr-only">Loading your page…</span>
  </main>;
}

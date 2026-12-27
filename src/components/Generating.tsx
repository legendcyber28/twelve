export default function Generating({ resolution }: { resolution: string }) {
  return (
    <div className="min-h-screen px-5">
      <header className="pt-6">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-[13px] font-bold text-ink">12</span>
          <span className="text-[15px] font-semibold tracking-tight">Twelve</span>
        </div>
      </header>

      <div className="mt-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">Your resolution</p>
        <h1 className="mt-2 text-[24px] font-semibold leading-snug tracking-tight">{resolution}</h1>
        <p className="mt-3 text-[14px] text-muted">Writing twelve weekly actions. This takes a few seconds.</p>
      </div>

      <div className="mt-7 space-y-3" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, index) => (
          <div key={index} className="animate-pulse rounded-2xl border border-line bg-panel p-4">
            <div className="flex items-start gap-3">
              <div className="h-6 w-9 rounded-md bg-raised" />
              <div className="flex-1">
                <div className="h-4 w-3/5 rounded bg-raised" />
                <div className="mt-2 h-3 w-4/5 rounded bg-raised/70" />
              </div>
              <div className="h-11 w-11 rounded-xl border border-line" />
            </div>
          </div>
        ))}
      </div>
      <p className="sr-only" role="status">Generating your twelve week plan</p>
    </div>
  )
}

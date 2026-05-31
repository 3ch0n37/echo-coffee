interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  accent?: string
}

export function StatCard({ label, value, sub, accent }: StatCardProps) {
  return (
    <div className="rounded-2xl bg-cream border border-crust px-4 py-3.5">
      <div className="text-[10px] uppercase tracking-[0.18em] text-mute">{label}</div>
      <div className={`font-serif-it text-[34px] leading-none mt-1 tabular-nums ${accent ?? 'text-espresso'}`}>{value}</div>
      {sub && <div className="text-[11px] text-mute mt-1">{sub}</div>}
    </div>
  )
}

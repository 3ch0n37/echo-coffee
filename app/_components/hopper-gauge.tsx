interface HopperGaugeProps {
  pct: number
  hopperG: number
  capacityG: number
  shotsLeft: number
}

export function HopperGauge({ pct, hopperG, capacityG, shotsLeft }: HopperGaugeProps) {
  const R = 64
  const C = 2 * Math.PI * R
  const offset = C * (1 - pct)
  const empty = hopperG <= 0
  const lowFuel = pct < 0.2
  return (
    <div className="relative grid place-items-center">
      <svg viewBox="0 0 160 160" width="180" height="180" className="-rotate-90">
        <circle cx="80" cy="80" r={R} stroke="#E5D9C2" strokeWidth="10" fill="none"/>
        <circle
          cx="80" cy="80" r={R}
          stroke={lowFuel ? '#A8412E' : '#2A1B12'}
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={C}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-[0.18em] text-mute">in hopper</div>
          <div className={`font-serif-it text-[44px] leading-none tabular-nums mt-1 ${empty ? 'text-ruby' : 'text-espresso'}`}>
            {hopperG}
          </div>
          <div className="text-[11px] text-mute mt-1 tabular-nums">
            {empty
              ? 'empty — refill'
              : <>of {capacityG} g · ~{shotsLeft} shots</>}
          </div>
        </div>
      </div>
    </div>
  )
}

import type { Command } from './interpret'
import { CAPACITY, type Rock, type RockType } from './rocks'

export function planTrips(
  from: string,
  to: string,
  count: number | undefined, // undefined means "all of them"
  rocks: Rock[],
  rockType?: RockType // undefined means any type
): Command[] {
  const available = rocks.filter(
    (r) => r.place === from && (!rockType || r.type === rockType)
  ).length
  let remaining = Math.min(count ?? available, available)

  const plan: Command[] = []
  while (remaining > 0 && plan.length < 80) {
    const n = Math.min(CAPACITY, remaining)
    plan.push(
      { action: 'moveTo', target: from },
      { action: 'pickUp', count: n, rockType },
      { action: 'moveTo', target: to },
      { action: 'dropOff' }
    )
    remaining -= n
  }
  return plan
}
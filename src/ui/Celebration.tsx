import { useEffect, useRef } from 'react'

export interface Celebration {
  id: number
  xp: number
  starXp: number
  bond: number
  leveledUp: boolean
  proficiency: number
}

export function XpBurst({ celebration, onDone }: { celebration: Celebration; onDone: () => void }) {
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  }, [onDone])
  useEffect(() => {
    const timer = window.setTimeout(() => done.current(), 2200)
    return () => window.clearTimeout(timer)
  }, [celebration.id])

  const primary =
    celebration.xp > 0
      ? `+${celebration.xp} XP`
      : celebration.starXp > 0
        ? `+${celebration.starXp} Star`
        : celebration.bond > 0
          ? `+${celebration.bond} Bond`
          : `English level ${celebration.proficiency}`

  return (
    <div className="xp-burst" role="status" aria-live="polite" data-xp-burst="true">
      <span className="xp-burst-spark spark-a" aria-hidden="true" />
      <span className="xp-burst-spark spark-b" aria-hidden="true" />
      <span className="xp-burst-spark spark-c" aria-hidden="true" />
      <span className="xp-burst-spark spark-d" aria-hidden="true" />
      <strong>{primary}</strong>
      {celebration.xp > 0 && celebration.starXp > 0 && <em>+{celebration.starXp} Star</em>}
      {celebration.bond > 0 && (celebration.xp > 0 || celebration.starXp > 0) && <em>+{celebration.bond} Bond</em>}
      {celebration.proficiency > 0 && (celebration.xp > 0 || celebration.starXp > 0 || celebration.bond > 0) && (
        <em>English level {celebration.proficiency}</em>
      )}
    </div>
  )
}

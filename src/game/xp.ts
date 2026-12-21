import type { RankId } from '../types'

export const MAX_LEVEL = 30
export const MAX_STARS = 5

export function xpToNext(level: number): number {
  if (level >= MAX_LEVEL) return 0
  return 300 + (level - 1) * 111
}

export function cumulativeXpForLevel(level: number): number {
  let total = 0
  const capped = Math.min(Math.max(level, 1), MAX_LEVEL)
  for (let current = 1; current < capped; current += 1) {
    total += xpToNext(current)
  }
  return total
}

export function levelFromXp(xp: number): {
  level: number
  xpIntoLevel: number
  xpForLevel: number
} {
  let remaining = Math.max(0, Math.floor(xp))
  let level = 1
  while (level < MAX_LEVEL) {
    const need = xpToNext(level)
    if (remaining < need) {
      return { level, xpIntoLevel: remaining, xpForLevel: need }
    }
    remaining -= need
    level += 1
  }
  return { level: MAX_LEVEL, xpIntoLevel: remaining, xpForLevel: 0 }
}

export function rankForLevel(level: number): {
  rankId: RankId
  rankName: string
  rankStep: string
} {
  if (level <= 7) {
    return { rankId: 'novice', rankName: 'Novice Reader', rankStep: `Rank ${Math.min(level, 4)} of 4` }
  }
  if (level <= 15) {
    const step = Math.min(4, Math.max(1, level - 7))
    return { rankId: 'bookkeeper', rankName: 'Bookkeeper', rankStep: `Rank ${step} of 4` }
  }
  if (level <= 24) {
    const step = Math.min(4, Math.max(1, Math.ceil((level - 15) / 2)))
    return { rankId: 'canon', rankName: 'Canon Scholar', rankStep: `Rank ${step} of 4` }
  }
  const step = Math.min(4, Math.max(1, level - 24))
  return { rankId: 'peerless', rankName: 'Peerless Scholar', rankStep: `Rank ${step} of 4` }
}

export const STAR_THRESHOLDS = [0, 1, 3, 6, 10, 14]

export function starLevelFromCards(unlockedCards: number): {
  starLevel: number
  cardsToNextStar: number
  cardsNeededForNextStar: number
} {
  let starLevel = 0
  for (let stars = 1; stars <= MAX_STARS; stars += 1) {
    if (unlockedCards >= STAR_THRESHOLDS[stars]) starLevel = stars
  }
  if (starLevel >= MAX_STARS) {
    return { starLevel: MAX_STARS, cardsToNextStar: 0, cardsNeededForNextStar: STAR_THRESHOLDS[MAX_STARS] }
  }
  const nextNeed = STAR_THRESHOLDS[starLevel + 1]
  return {
    starLevel,
    cardsToNextStar: Math.max(0, nextNeed - unlockedCards),
    cardsNeededForNextStar: nextNeed,
  }
}

export function curvePoints(): { level: number; xp: number }[] {
  return Array.from({ length: MAX_LEVEL }, (_, index) => {
    const level = index + 1
    return { level, xp: cumulativeXpForLevel(level) }
  }).concat([{ level: MAX_LEVEL, xp: cumulativeXpForLevel(MAX_LEVEL) }])
}

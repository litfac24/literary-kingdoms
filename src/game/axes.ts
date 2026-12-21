export const MAX_ENGLISH_LEVEL = 20

export interface ProficiencySample {
  rating: number
  accuracy: number
}

export function countSentences(text: string): number {
  const parts = text
    .split(/[.!?]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
  return parts.length
}

export function literaryLevelFromSentences(sentences: number): {
  level: number
  intoLevel: number
  forLevel: number
  nextThreshold: number
} {
  const safe = Math.max(0, Math.floor(sentences))
  const level = Math.min(30, 1 + Math.floor(safe / 8))
  const start = (level - 1) * 8
  const nextThreshold = level >= 30 ? start : level * 8
  return {
    level,
    intoLevel: safe - start,
    forLevel: level >= 30 ? 8 : 8,
    nextThreshold,
  }
}

export function characterLevelFromCards(collected: number): {
  level: number
  nextThreshold: number
  collected: number
} {
  const thresholds = [0, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]
  let level = 1
  for (let index = 1; index < thresholds.length; index += 1) {
    if (collected >= thresholds[index]) level = index + 1
  }
  const nextThreshold = thresholds[Math.min(level, thresholds.length - 1)] ?? 24
  return { level, nextThreshold, collected }
}

export function proficiencyStars(level: number): number {
  if (level >= 20) return 5
  if (level >= 15) return 4
  if (level >= 10) return 3
  if (level >= 5) return 2
  return 1
}

export function proficiencyStarText(level: number): string {
  const filled = proficiencyStars(level)
  return `${'★'.repeat(filled)}${'☆'.repeat(5 - filled)}`
}

export function letterAccuracy(letterId: string, choiceId: string): number {
  if (letterId === 'letter-pride') return choiceId === 'wit' ? 1 : 0
  if (letterId === 'letter-philosophy') return choiceId === 'learning' ? 1 : 0
  if (letterId === 'letter-shelley') return choiceId === 'despair' ? 1 : 0
  return 0.68
}

function observation(sample: ProficiencySample): number {
  const rating = Math.min(5, Math.max(1, sample.rating))
  const accuracy = Math.min(1, Math.max(0, sample.accuracy))
  const ease = (6 - rating) / 5
  if (accuracy >= 0.99 && rating === 1) return 0.92
  if (accuracy <= 0.01 && rating === 1) return 0.12
  return accuracy * (0.5 + 0.4 * ease) + (1 - accuracy) * 0.18 * ease
}

export function applyProficiencyRating(
  level: number,
  history: ProficiencySample[],
  rating: number,
  accuracy: number,
): { level: number; history: ProficiencySample[] } {
  const nextHistory = [...history, { rating, accuracy }].slice(-8)
  let weightSum = 0
  let scoreSum = 0
  nextHistory.forEach((sample, index) => {
    const weight = index + 1
    scoreSum += observation(sample) * weight
    weightSum += weight
  })
  const average = weightSum === 0 ? 0 : scoreSum / weightSum
  const target = Math.max(1, Math.min(MAX_ENGLISH_LEVEL, Math.round(1 + average * (MAX_ENGLISH_LEVEL - 1))))
  const current = Math.max(1, Math.min(MAX_ENGLISH_LEVEL, Math.round(level) || 1))
  const stepped = current + Math.sign(target - current)
  return { level: target === current ? current : stepped, history: nextHistory }
}

export function scaffoldStage(level: number): 'words' | 'sentence' | 'passage' {
  if (level <= 9) return 'words'
  if (level <= 14) return 'sentence'
  return 'passage'
}

export function defaultScaffoldMode(level: number): 'words' | 'sequential' {
  return level <= 9 ? 'words' : 'sequential'
}

export function wordCountForLevel(level: number): number {
  if (level <= 9) return Math.max(1, level)
  return 9
}

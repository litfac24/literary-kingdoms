import { scaffoldStage, wordCountForLevel } from './axes'

export type LibraryTier = 1 | 2 | 3

export function libraryTierFromLevels(literaryLevel: number, characterLevel: number): LibraryTier {
  const level = Math.max(literaryLevel, characterLevel)
  if (level >= 12) return 3
  if (level >= 5) return 2
  return 1
}

export function libraryTierName(tier: LibraryTier): string {
  if (tier === 3) return 'Grand Literary Hall'
  if (tier === 2) return "Scholar's Alcove"
  return 'Novice Study'
}

export function englishLoadLabel(level: number): string {
  const stage = scaffoldStage(level)
  if (stage === 'passage') return 'two sentences'
  if (stage === 'sentence') return 'one sentence'
  return `${wordCountForLevel(level)} words`
}

export interface GuideAdvice {
  priority: 1 | 2 | 3 | 4 | 5
  text: string
  cta: string
  action: 'letter' | 'visit' | 'read' | 'exam' | 'sort'
  letterId?: string
  cardId?: string
  bookId?: string
}

export function guideAdvice(input: {
  clubChosen: boolean
  englishLevel: number
  unread: { id: string; senderName: string } | null
  awaiting: { id: string } | null
  unvisited: { id: string; name: string } | null
  nextBookId: string | null
}): GuideAdvice {
  if (input.unread) {
    return {
      priority: 1,
      text: `A new letter has arrived from ${input.unread.senderName}. Read ${englishLoadLabel(input.englishLevel)} of English in it?`,
      cta: 'Open letter',
      action: 'letter',
      letterId: input.unread.id,
    }
  }
  if (input.awaiting) {
    return {
      priority: 2,
      text: 'A letter is still waiting for your reply. Rate its difficulty and send an answer.',
      cta: 'Reply',
      action: 'letter',
      letterId: input.awaiting.id,
    }
  }
  if (input.unvisited) {
    return {
      priority: 3,
      text: 'Visit a character you have unlocked and have a first talk (+25 XP).',
      cta: 'Visit',
      action: 'visit',
      cardId: input.unvisited.id,
    }
  }
  if (!input.clubChosen) {
    return {
      priority: 5,
      text: 'Answer the Talking Quill first. Once you meet your club, a professor will help you choose the next step.',
      cta: 'Find a club',
      action: 'sort',
    }
  }
  if (input.nextBookId) {
    return {
      priority: 4,
      text: 'Read the next sentences in your Library, or try a Lyceum exam.',
      cta: 'Read',
      action: 'read',
      bookId: input.nextBookId,
    }
  }
  return {
    priority: 4,
    text: 'Read the next sentences in your Library, or try a Lyceum exam.',
    cta: 'Go to the Exam Hall',
    action: 'exam',
  }
}

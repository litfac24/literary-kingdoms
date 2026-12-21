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
  if (stage === 'passage') return '2문장'
  if (stage === 'sentence') return '1문장'
  return `${wordCountForLevel(level)}단어`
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
      text: `새 편지가 도착했습니다. ${input.unread.senderName}의 편지에서 영어 ${englishLoadLabel(input.englishLevel)}${englishLoadLabel(input.englishLevel).endsWith('단어') ? '를' : '을'} 읽어볼까요?`,
      cta: '편지 열기',
      action: 'letter',
      letterId: input.unread.id,
    }
  }
  if (input.awaiting) {
    return {
      priority: 2,
      text: '아직 답장하지 않은 편지가 있습니다. 난이도 평가와 함께 답장을 보내 보세요.',
      cta: '답장하러 가기',
      action: 'letter',
      letterId: input.awaiting.id,
    }
  }
  if (input.unvisited) {
    return {
      priority: 3,
      text: '해금된 인물을 방문해 첫 대화를 나눠 보세요 (+25 XP).',
      cta: '방문하기',
      action: 'visit',
      cardId: input.unvisited.id,
    }
  }
  if (!input.clubChosen) {
    return {
      priority: 5,
      text: '먼저 말하는 깃펜의 물음에 답해 보세요. 클럽을 만나면 교수님이 다음 걸음을 함께 골라 드립니다.',
      cta: '클럽 찾기',
      action: 'sort',
    }
  }
  if (input.nextBookId) {
    return {
      priority: 4,
      text: '서재에서 다음 문장을 읽거나 Lyceum 시험에 도전해 보세요.',
      cta: '서재 읽기',
      action: 'read',
      bookId: input.nextBookId,
    }
  }
  return {
    priority: 4,
    text: '서재에서 다음 문장을 읽거나 Lyceum 시험에 도전해 보세요.',
    cta: '시험장 가기',
    action: 'exam',
  }
}

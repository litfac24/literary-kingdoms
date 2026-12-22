import { BOOKS, BOOK_BY_ID, CARDS, CARD_BY_ID, QUOTE_BY_ID } from '../data/catalog'
import { CLUB_BY_ID } from '../data/clubs'
import type {
  BookDef,
  CardDef,
  ClubId,
  DerivedProgress,
  ExamId,
  GameState,
  ToastItem,
  UnlockRule,
  XpSource,
} from '../types'
import { CHARACTER_CARDS_ENABLED, CLUBS_ENABLED } from './flags'
import { cumulativeXpForLevel, levelFromXp, rankForLevel, starLevelFromCards } from './xp'
import {
  applyProficiencyRating,
  characterLevelFromCards,
  countSentences,
  letterAccuracy,
  literaryLevelFromSentences,
  proficiencyStars,
} from './axes'
import { remapIntroScreen } from './tutorial'

export const PAGE_XP = 12
export const QUOTE_XP = 40
export const CARD_XP = 100
export const FIRST_VISIT_XP = 25
export const EXAM_CORRECT_XP = 28
export const PAGE_INK = 4
export const QUOTE_INK = 8

function emptyExam() {
  return { bestScore: 0, attempts: 0, passed: false, lastScore: 0 }
}

function baseCards(unlockedIds: string[], preview = false): GameState['cards'] {
  const cards: GameState['cards'] = {}
  for (const card of CARDS) {
    const unlocked = card.unlock.type === 'always' || unlockedIds.includes(card.id)
    cards[card.id] = {
      unlocked,
      level: unlocked ? (preview ? previewLevel(card) : card.kind === 'professor' ? 40 : 1) : 1,
      stars: unlocked ? (preview ? previewStars(card) : card.id === 'hamlet' ? 1 : card.kind === 'professor' ? 5 : 1) : 0,
    }
  }
  return cards
}

function previewLevel(card: CardDef): number {
  if (card.kind === 'professor') return 40
  if (card.id === 'shakespeare') return 20
  if (card.id === 'austen') return 16
  if (card.id === 'hamlet') return 11
  if (card.id === 'quixote') return 9
  return Math.min(card.maxLevel, 8)
}

function previewStars(card: CardDef): number {
  if (card.kind === 'professor' || card.rarity === 'legendary') return 5
  if (card.rarity === 'epic') return 4
  if (card.rarity === 'rare') return 3
  return 2
}

export function createStarterState(): GameState {
  return {
    version: 1,
    demo: 'starter',
    playerName: 'Aspiring Scholar',
    xp: 120,
    ink: 40,
    pagesCollected: 18,
    clubId: null,
    books: {
      aesop: { pagesRead: 6, lastReadAt: 3 },
      hamlet: { pagesRead: 2, lastReadAt: 2 },
      pride: { pagesRead: 0, lastReadAt: 1 },
    },
    unlockedQuotes: ['aesop-1', 'aesop-2', 'hamlet-1'],
    cards: baseCards([]),
    activeCardId: null,
    lifeTokens: 0,
    exams: {
      prelim: emptyExam(),
      midterm: emptyExam(),
      final: emptyExam(),
    },
    xpBySource: { books: 72, quotes: 48, exams: 0, cards: 0, visits: 0, mailbox: 0, campaign: 0 },
    starXp: 40,
    visitedCardIds: [],
    letters: {},
    commonplace: [],
    bonds: {},
    sentencesRead: 24,
    englishProficiency: 1,
    proficiencyHistory: [],
  }
}

export function createPreviewState(): GameState {
  const previewXp = cumulativeXpForLevel(14) + 690
  const unlockedQuotes = [
    'hamlet-1', 'hamlet-2', 'hamlet-3', 'hamlet-4', 'hamlet-5', 'hamlet-6',
    'pride-1', 'pride-2', 'pride-3', 'pride-4', 'pride-5', 'pride-6', 'pride-7', 'pride-8',
    'quixote-1', 'quixote-2', 'quixote-3',
    'macbeth-1', 'macbeth-2', 'macbeth-3', 'macbeth-4',
    'odyssey-1', 'odyssey-2', 'odyssey-3', 'odyssey-4', 'odyssey-5',
    'miserables-1', 'miserables-2',
    'aesop-1', 'aesop-2', 'aesop-3',
  ]
  return {
    version: 1,
    demo: 'preview',
    playerName: 'Aspiring Scholar',
    xp: previewXp,
    ink: 1280,
    pagesCollected: 86,
    clubId: 'echo',
    books: {
      aesop: { pagesRead: 12, lastReadAt: 4 },
      hamlet: { pagesRead: 10, lastReadAt: 10 },
      pride: { pagesRead: 10, lastReadAt: 9 },
      quixote: { pagesRead: 7, lastReadAt: 8 },
      macbeth: { pagesRead: 8, lastReadAt: 7 },
      odyssey: { pagesRead: 12, lastReadAt: 6 },
      miserables: { pagesRead: 4, lastReadAt: 5 },
    },
    unlockedQuotes,
    cards: baseCards(
      [
        'shakespeare', 'austen', 'cervantes', 'homer', 'hugo', 'aesop',
        'hamlet', 'quixote', 'macbeth', 'elizabeth', 'odysseus', 'valjean', 'sancho',
      ],
      true,
    ),
    activeCardId: 'shakespeare',
    lifeTokens: 2,
    exams: {
      prelim: { bestScore: 9, attempts: 1, passed: true, lastScore: 9 },
      midterm: { bestScore: 12, attempts: 1, passed: true, lastScore: 12 },
      final: emptyExam(),
    },
    xpBySource: { books: 5820, quotes: 4028, exams: 3400, cards: 0, visits: 0, mailbox: 0, campaign: 0 },
    starXp: 1860,
    visitedCardIds: [],
    letters: {},
    commonplace: [],
    bonds: {},
    sentencesRead: 96,
    englishProficiency: 10,
    proficiencyHistory: [],
  }
}

export function deriveProgress(state: GameState): DerivedProgress {
  const { level, xpIntoLevel, xpForLevel } = levelFromXp(state.xp)
  const rank = rankForLevel(level)
  const unlockedCardCount = CARDS.filter((card) => card.kind !== 'professor' && state.cards[card.id]?.unlocked).length
  const stars = starLevelFromCards(unlockedCardCount)
  const collectedCardCount = CARDS.filter((card) => state.cards[card.id]?.unlocked).length
  const literary = literaryLevelFromSentences(state.sentencesRead ?? 0)
  const characters = characterLevelFromCards(collectedCardCount)
  const englishProficiency = state.englishProficiency ?? 1
  return {
    level,
    rankId: rank.rankId,
    rankName: rank.rankName,
    rankStep: rank.rankStep,
    xpIntoLevel,
    xpForLevel,
    starLevel: stars.starLevel,
    cardsToNextStar: stars.cardsToNextStar,
    cardsNeededForNextStar: stars.cardsNeededForNextStar,
    unlockedCardCount,
    quotesUnlocked: state.unlockedQuotes.length,
    booksUnlocked: BOOKS.filter((book) => isUnlocked(state, book.unlock)).length,
    literaryLevel: literary.level,
    literaryIntoLevel: literary.intoLevel,
    literaryNextThreshold: literary.nextThreshold,
    sentencesRead: state.sentencesRead ?? 0,
    characterLevel: characters.level,
    collectedCardCount,
    characterNextThreshold: characters.nextThreshold,
    englishProficiency,
    englishStars: proficiencyStars(englishProficiency),
  }
}

function seededSentences(state: GameState): number {
  if (typeof state.sentencesRead === 'number') return state.sentencesRead
  let total = 0
  for (const book of BOOKS) {
    const read = state.books[book.id]?.pagesRead ?? 0
    for (let index = 0; index < read; index += 1) {
      total += countSentences(book.pages[index]?.text ?? '')
    }
  }
  return total
}

export function isUnlocked(state: GameState, rule: UnlockRule): boolean {
  switch (rule.type) {
    case 'starter':
    case 'always':
      return true
    case 'level':
      return levelFromXp(state.xp).level >= rule.level
    case 'pages':
      return state.pagesCollected >= rule.pages
    case 'exam':
      return state.exams[rule.exam].passed
    case 'quotes': {
      const count = rule.quoteIds.filter((id) => state.unlockedQuotes.includes(id)).length
      return count >= rule.count
    }
    case 'book': {
      if (!isUnlocked(state, BOOK_BY_ID[rule.bookId].unlock)) return false
      const pages = state.books[rule.bookId]?.pagesRead ?? 0
      return pages >= (rule.pages ?? 1)
    }
    case 'club':
      return state.clubId === rule.clubId
    case 'campaign':
      return (state.campaigns?.verona?.clearedMissions ?? []).includes(rule.missionId)
    case 'any':
      return rule.rules.some((item) => isUnlocked(state, item))
    default:
      return false
  }
}

export function unlockHint(rule: UnlockRule): string {
  switch (rule.type) {
    case 'starter':
    case 'always':
      return 'Available now'
    case 'level':
      return `Reach Level ${rule.level}`
    case 'pages':
      return `Collect ${rule.pages} book pages`
    case 'exam':
      return rule.exam === 'prelim' ? 'Pass the Preliminary Exam' : rule.exam === 'midterm' ? 'Pass the Midterm Exam' : 'Pass the Final Exam'
    case 'quotes':
      return `Unlock ${rule.count} linked ${rule.count === 1 ? 'quote' : 'quotes'}`
    case 'book': {
      const pages = rule.pages ?? 1
      const title = BOOK_BY_ID[rule.bookId].title
      if (pages <= 0) return `Open ${title} in the Library`
      return `Read ${pages} ${pages === 1 ? 'page' : 'pages'} of ${title}`
    }
    case 'club':
      return `Join ${CLUB_BY_ID[rule.clubId].name}`
    case 'campaign':
      return rule.missionId === 'verona-m1' ? 'Clear Verona Mission 1: Meet Juliet' : 'Clear a Verona mission'
    case 'any':
      // While clubs are switched off, "Join <club>" is never offered as a way in.
      return rule.rules
        .filter((item) => CLUBS_ENABLED || item.type !== 'club')
        .map(unlockHint)
        .join(' or ')
    default:
      return 'Keep reading'
  }
}

/** One clear goal for a locked item: the first way in that the player can take now. */
export function unlockGoal(state: GameState, rule: UnlockRule): string {
  if (rule.type === 'any') {
    const first = rule.rules.find((item) => CLUBS_ENABLED || item.type !== 'club')
    return first ? unlockGoal(state, first) : unlockHint(rule)
  }
  // A goal inside a book that is still locked starts with unlocking that book.
  if (rule.type === 'book' && !isUnlocked(state, BOOK_BY_ID[rule.bookId].unlock)) {
    return unlockGoal(state, BOOK_BY_ID[rule.bookId].unlock)
  }
  return unlockHint(rule)
}

export function bookProgressPercent(book: BookDef, pagesRead: number): number {
  if (book.pages.length === 0) return 0
  return Math.round((pagesRead / book.pages.length) * 100)
}

export function quotesForBook(state: GameState, bookId: string): { unlocked: number; total: number } {
  const book = BOOK_BY_ID[bookId]
  const unlocked = book.quoteIds.filter((id) => state.unlockedQuotes.includes(id)).length
  return { unlocked, total: book.quoteIds.length }
}

export function addXp(state: GameState, amount: number, source: XpSource): GameState {
  return {
    ...state,
    xp: state.xp + amount,
    xpBySource: { ...state.xpBySource, [source]: (state.xpBySource[source] ?? 0) + amount },
  }
}

export function toast(title: string, detail: string, tone: ToastItem['tone']): ToastItem {
  return { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, title, detail, tone }
}

/** False for a card that cannot be earned yet (character cards are on hold). */
export function cardCanUnlock(card: CardDef): boolean {
  return CHARACTER_CARDS_ENABLED || card.kind !== 'character'
}

export function refreshUnlocks(state: GameState): { state: GameState; toasts: ToastItem[] } {
  const toasts: ToastItem[] = []
  let next = { ...state, books: { ...state.books }, cards: { ...state.cards } }
  const beforeLevel = levelFromXp(state.xp).level

  for (const book of BOOKS) {
    if (isUnlocked(next, book.unlock) && !next.books[book.id]) {
      next.books[book.id] = { pagesRead: 0, lastReadAt: Date.now() }
      toasts.push(toast('New volume unlocked', book.title, 'card'))
    }
  }

  for (const card of CARDS) {
    const current = next.cards[card.id]
    if (!current.unlocked && cardCanUnlock(card) && isUnlocked(next, card.unlock)) {
      next.cards[card.id] = { unlocked: true, level: 1, stars: card.rarity === 'legendary' ? 3 : card.rarity === 'epic' ? 2 : 1 }
      next = addXp(next, CARD_XP, 'cards')
      next.starXp += CARD_XP
      next.ink += 20
      toasts.push(toast('Trump Card collected', card.name, 'card'))
    }
  }

  const afterLevel = levelFromXp(next.xp).level
  if (afterLevel > beforeLevel) {
    toasts.push(toast(`Level ${afterLevel}`, rankForLevel(afterLevel).rankName, 'level'))
  }
  return { state: next, toasts }
}

export function collectPage(state: GameState, bookId: string, rating = 3): { state: GameState; toasts: ToastItem[] } {
  const book = BOOK_BY_ID[bookId]
  if (!book || !isUnlocked(state, book.unlock)) return { state, toasts: [] }
  const progress = state.books[bookId] ?? { pagesRead: 0, lastReadAt: Date.now() }
  if (progress.pagesRead >= book.pages.length) return { state, toasts: [] }

  const page = book.pages[progress.pagesRead]
  let next: GameState = {
    ...state,
    demo: 'play',
    pagesCollected: state.pagesCollected + 1,
    ink: state.ink + PAGE_INK,
    books: {
      ...state.books,
      [bookId]: { pagesRead: progress.pagesRead + 1, lastReadAt: Date.now() },
    },
  }
  next = addXp(next, PAGE_XP, 'books')
  next = {
    ...next,
    sentencesRead: (next.sentencesRead ?? 0) + countSentences(page.text),
  }
  const rated = applyProficiencyRating(next.englishProficiency ?? 1, next.proficiencyHistory ?? [], rating, 0.7)
  next = { ...next, englishProficiency: rated.level, proficiencyHistory: rated.history }
  const toasts: ToastItem[] = [
    toast(`+${PAGE_XP} XP`, `${book.title} · page collected`, 'xp'),
    toast('English level', `Lv. ${rated.level}`, 'level'),
  ]

  if (page.quoteId && !next.unlockedQuotes.includes(page.quoteId)) {
    const quote = QUOTE_BY_ID[page.quoteId]
    next = {
      ...next,
      unlockedQuotes: [...next.unlockedQuotes, page.quoteId],
      ink: next.ink + QUOTE_INK,
    }
    next = addXp(next, QUOTE_XP, 'quotes')
    toasts.push(toast('Famous quote unlocked', quote.text, 'quote'))
  }

  if (progress.pagesRead + 1 >= book.pages.length) {
    next = addXp(next, 80, 'books')
    next.ink += 25
    toasts.push(toast('Volume completed', book.title, 'level'))
  }

  const refreshed = refreshUnlocks(next)
  return { state: refreshed.state, toasts: [...toasts, ...refreshed.toasts] }
}

export function ensureCatalog(state: GameState): GameState {
  const cards = { ...state.cards }
  for (const card of CARDS) {
    if (!cards[card.id]) {
      cards[card.id] = {
        unlocked: card.unlock.type === 'always',
        level: card.kind === 'professor' ? 40 : 1,
        stars: card.kind === 'professor' ? 5 : 0,
      }
    }
  }
  return {
    ...state,
    cards,
    visitedCardIds: state.visitedCardIds ?? [],
    letters: state.letters ?? {},
    commonplace: state.commonplace ?? [],
    bonds: state.bonds ?? {},
    sentencesRead: seededSentences(state),
    englishProficiency: state.englishProficiency ?? 1,
    proficiencyHistory: state.proficiencyHistory ?? [],
    xpBySource: {
      books: state.xpBySource?.books ?? 0,
      quotes: state.xpBySource?.quotes ?? 0,
      exams: state.xpBySource?.exams ?? 0,
      cards: state.xpBySource?.cards ?? 0,
      visits: state.xpBySource?.visits ?? 0,
      mailbox: state.xpBySource?.mailbox ?? 0,
      campaign: state.xpBySource?.campaign ?? 0,
    },
    helix: state.helix ?? { honor: 50, defiance: 50 },
    skills: state.skills ?? [],
    campaigns: {
      ...state.campaigns,
      verona: {
        introDone: false,
        currentMissionId: null,
        clearedMissions: [],
        hp: 3,
        ...state.campaigns?.verona,
        // Saves from before the 3-screen tutorial: s1 → s2 and s3 → s4 (the screens that hold their text).
        currentScreenId: remapIntroScreen(state.campaigns?.verona?.currentScreenId ?? null),
      },
    },
  }
}

export function visitCard(state: GameState, cardId: string): { state: GameState; toasts: ToastItem[] } {
  const card = CARD_BY_ID[cardId]
  if (!card || !state.cards[cardId]?.unlocked) return { state, toasts: [] }
  const visited = state.visitedCardIds ?? []
  if (visited.includes(cardId)) return { state, toasts: [] }

  const beforeLevel = levelFromXp(state.xp).level
  let next: GameState = {
    ...state,
    demo: 'play',
    visitedCardIds: [...visited, cardId],
  }
  next = addXp(next, FIRST_VISIT_XP, 'visits')
  const toasts: ToastItem[] = [toast('First Visit Bonus', `+${FIRST_VISIT_XP} XP · ${card.name}`, 'xp')]
  const afterLevel = levelFromXp(next.xp).level
  if (afterLevel > beforeLevel) {
    toasts.push(toast(`Level ${afterLevel}`, rankForLevel(afterLevel).rankName, 'level'))
  }
  return { state: next, toasts }
}

export function assignClub(state: GameState, clubId: ClubId): { state: GameState; toasts: ToastItem[] } {
  const next = { ...state, clubId, demo: 'play' as const }
  const refreshed = refreshUnlocks(next)
  return {
    state: refreshed.state,
    toasts: [toast('The Talking Quill has spoken', 'Your club is chosen', 'club'), ...refreshed.toasts],
  }
}

export function applyExamResult(
  state: GameState,
  exam: ExamId,
  score: number,
  total: number,
): { state: GameState; toasts: ToastItem[]; passed: boolean; earnedToken: boolean } {
  const passed = score >= (exam === 'prelim' ? 6 : exam === 'midterm' ? 10 : 14)
  const earnedToken = exam === 'prelim' && score >= 9
  const xpGain = score * EXAM_CORRECT_XP + (passed ? 120 : 40)
  let next: GameState = {
    ...state,
    demo: 'play',
    ink: state.ink + score * 6 + (passed ? 40 : 0),
    lifeTokens: state.lifeTokens + (earnedToken ? 1 : 0),
    exams: {
      ...state.exams,
      [exam]: {
        bestScore: Math.max(state.exams[exam].bestScore, score),
        attempts: state.exams[exam].attempts + 1,
        passed: state.exams[exam].passed || passed,
        lastScore: score,
      },
    },
  }
  next = addXp(next, xpGain, 'exams')
  const toasts: ToastItem[] = [toast(`+${xpGain} XP`, `${score} / ${total} on the ${exam} exam`, 'xp')]
  if (passed) toasts.push(toast('Exam passed', exam === 'prelim' ? 'Midterm Hall unlocked' : exam === 'midterm' ? 'Final Hall unlocked' : 'Peerless Scholar trial complete', 'level'))
  if (earnedToken) toasts.push(toast('Life Token earned', 'A wrong answer may be forgiven', 'card'))
  const refreshed = refreshUnlocks(next)
  return { state: refreshed.state, toasts: [...toasts, ...refreshed.toasts], passed, earnedToken }
}

export function upgradeCard(state: GameState, cardId: string): { state: GameState; toasts: ToastItem[] } {
  const card = CARD_BY_ID[cardId]
  const progress = state.cards[cardId]
  if (!card || !progress?.unlocked) return { state, toasts: [] }
  if (progress.level >= card.maxLevel) return { state, toasts: [toast('Mastery complete', card.name, 'card')] }
  const cost = 40 + progress.level * 12
  if (state.ink < cost) return { state, toasts: [toast('Not enough Ink', `${cost} Ink required`, 'xp')] }
  const nextLevel = progress.level + 1
  const nextStars = Math.min(5, Math.max(progress.stars, Math.ceil((nextLevel / card.maxLevel) * 5)))
  let next: GameState = {
    ...state,
    demo: 'play',
    ink: state.ink - cost,
    starXp: state.starXp + 30,
    cards: {
      ...state.cards,
      [cardId]: { ...progress, level: nextLevel, stars: nextStars },
    },
  }
  next = addXp(next, 30, 'cards')
  return { state: next, toasts: [toast('Card upgraded', `${card.name} · Lv ${nextLevel}`, 'card')] }
}

export function setActiveCard(state: GameState, cardId: string): GameState {
  if (!state.cards[cardId]?.unlocked) return state
  return { ...state, activeCardId: cardId, demo: 'play' }
}

/** Marks a letter read without adding to sentencesRead (mission and reply letters carry no quotation). */
export function markLetterRead(state: GameState, letterId: string): GameState {
  const current = state.letters[letterId]
  if (current?.status === 'read' || current?.status === 'replied') return state
  return { ...state, letters: { ...state.letters, [letterId]: { status: 'read' } } }
}

export function openLetter(state: GameState, letterId: string, sentences = 1): GameState {
  const current = state.letters[letterId]
  if (current?.status === 'read' || current?.status === 'replied') return state
  return {
    ...state,
    sentencesRead: (state.sentencesRead ?? 0) + Math.max(1, sentences),
    letters: {
      ...state.letters,
      [letterId]: { status: 'read' },
    },
  }
}

export function replyToLetter(
  state: GameState,
  letterId: string,
  replyId: string,
  replyText: string,
  followUp: string,
  senderId: string,
  xp: number,
  difficulty = 3,
): { state: GameState; toasts: ToastItem[] } {
  const current = state.letters[letterId]
  if (current?.status === 'replied') return { state, toasts: [] }
  const beforeLevel = levelFromXp(state.xp).level
  const rated = applyProficiencyRating(
    state.englishProficiency ?? 1,
    state.proficiencyHistory ?? [],
    difficulty,
    letterAccuracy(letterId, replyId),
  )
  let next: GameState = {
    ...state,
    demo: 'play',
    englishProficiency: rated.level,
    proficiencyHistory: rated.history,
    letters: {
      ...state.letters,
      [letterId]: {
        status: 'replied',
        replyId,
        replyText: replyText.trim(),
        followUp,
        difficulty,
      },
    },
    bonds: {
      ...state.bonds,
      [senderId]: (state.bonds[senderId] ?? 0) + 1,
    },
  }
  next = addXp(next, xp, 'mailbox')
  const toasts: ToastItem[] = [
    toast('Letter answered', `+${xp} XP · +1 Bond`, 'xp'),
    toast('English level', `Lv. ${rated.level}`, 'level'),
  ]
  const afterLevel = levelFromXp(next.xp).level
  if (afterLevel > beforeLevel) {
    toasts.push(toast(`Level ${afterLevel}`, rankForLevel(afterLevel).rankName, 'level'))
  }
  return { state: next, toasts }
}

export function toggleCommonplace(
  state: GameState,
  entry: { letterId: string; quote: string; author: string; work: string },
): GameState {
  const existing = state.commonplace.find((item) => item.letterId === entry.letterId)
  if (existing) {
    return { ...state, commonplace: state.commonplace.filter((item) => item.letterId !== entry.letterId) }
  }
  return {
    ...state,
    commonplace: [
      ...state.commonplace,
      {
        id: `${entry.letterId}-${Date.now()}`,
        letterId: entry.letterId,
        quote: entry.quote,
        author: entry.author,
        work: entry.work,
        note: '',
        savedAt: Date.now(),
      },
    ],
  }
}

export function updateCommonplaceNote(state: GameState, entryId: string, note: string): GameState {
  return {
    ...state,
    commonplace: state.commonplace.map((item) => (item.id === entryId ? { ...item, note } : item)),
  }
}

export function examUnlocked(state: GameState, exam: ExamId): boolean {
  if (exam === 'prelim') return true
  if (exam === 'midterm') return state.exams.prelim.passed
  return state.exams.midterm.passed
}

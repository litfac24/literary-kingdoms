export type Screen = 'home' | 'persons' | 'mailbox' | 'library' | 'lyceum' | 'clubs' | 'levels' | 'profile'

export type ClubId = 'cipher' | 'echo' | 'scales' | 'loom'

export type RankId = 'novice' | 'bookkeeper' | 'canon' | 'peerless'

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'

export type PersonKind = 'professor' | 'author' | 'character'

export type PersonsTab = 'all' | 'professors' | 'authors' | 'characters'

export type LibraryTab = 'recent' | 'completed' | 'reading' | 'mentor'

export type ExamId = 'prelim' | 'midterm' | 'final'

export type XpSource = 'books' | 'quotes' | 'exams' | 'cards' | 'visits' | 'mailbox' | 'campaign'

export type MailboxTab = 'unread' | 'awaiting' | 'archive' | 'commonplace'

export type MailSenderFilter = 'all' | 'professors' | 'authors'

/**
 * 'mission' is a campaign letter (e.g. Professor Aria's Verona letters): it is
 * accepted rather than answered, so it needs no quote, glosses or scaffold pack.
 */
export type LetterKind = 'translation' | 'opinion' | 'episode' | 'quote' | 'missing' | 'mission'

export type LetterStatus = 'unread' | 'read' | 'replied'

export type SpoilerTag = 'No Spoilers' | 'Opening Ch.' | 'Act I–III'

export type UnlockRule =
  | { type: 'starter' }
  | { type: 'always' }
  | { type: 'level'; level: number }
  | { type: 'pages'; pages: number }
  | { type: 'exam'; exam: ExamId }
  | { type: 'quotes'; quoteIds: string[]; count: number }
  | { type: 'book'; bookId: string; pages?: number }
  | { type: 'club'; clubId: ClubId }
  | { type: 'campaign'; missionId: string }
  | { type: 'any'; rules: UnlockRule[] }

export interface ClubDef {
  id: ClubId
  name: string
  shortName: string
  professorId: string
  professorName: string
  specialty: string
  gift: string
  motto: string
  traits: string
  color: string
  colorSoft: string
}

export interface QuoteDef {
  id: string
  text: string
  source: string
  bookId: string
  cardId: string
}

export interface BookPage {
  heading: string
  text: string
  quoteId?: string
}

export interface BookDef {
  id: string
  title: string
  shelfTitle: string
  author: string
  authorId: string
  characterIds: string[]
  cover: string
  accent: string
  icon: string
  unlock: UnlockRule
  pages: BookPage[]
  quoteIds: string[]
}

export interface CardDef {
  id: string
  name: string
  kind: PersonKind
  rarity: Rarity
  portrait?: string
  clubId?: ClubId
  role: string
  specialty?: string
  era: string
  eraYears: string
  quotePower: number
  examHint: number
  linkedBookIds: string[]
  quoteIds: string[]
  unlock: UnlockRule
  affinity: Partial<Record<ClubId, number>>
  blurb: string
  maxLevel: number
  canonicalLevel: number
}

export interface QuestionDef {
  id: string
  prompt: string
  choices: string[]
  answer: number
  topic: string
}

export interface SortingOption {
  label: string
  clubId: ClubId
}

export interface SortingQuestion {
  id: string
  prompt: string
  options: SortingOption[]
}

export interface BookProgress {
  pagesRead: number
  lastReadAt: number
}

export interface CardProgress {
  unlocked: boolean
  level: number
  stars: number
}

export interface ExamRecord {
  bestScore: number
  attempts: number
  passed: boolean
  lastScore: number
}

export interface ToastItem {
  id: string
  title: string
  detail: string
  tone: 'xp' | 'quote' | 'card' | 'level' | 'club'
}

export interface LetterProgress {
  status: LetterStatus
  replyId?: string
  replyText?: string
  followUp?: string
  difficulty?: number
}

export interface ProficiencySample {
  rating: number
  accuracy: number
}

export interface CommonplaceEntry {
  id: string
  letterId: string
  quote: string
  author: string
  work: string
  note: string
  savedAt: number
}

export interface Helix {
  honor: number
  defiance: number
}

export interface SkillLogEntry {
  skillId: string
  line: string
  source: string
  learnedAt: number
}

export interface VeronaProgress {
  introDone: boolean
  currentMissionId: string | null
  /** Resume point inside the current mission. */
  currentScreenId: string | null
  clearedMissions: string[]
  hp: number
  /** Cosmetic mask chosen on Mission 1, screen 10. */
  mask?: string
  /** Each learned skill word with its Shakespeare line (for Commonplace Book / Exam Hall). */
  skillLog?: SkillLogEntry[]
}

export interface CampaignProgress {
  verona?: VeronaProgress
}

export interface GameState {
  version: 1
  demo: 'play' | 'starter' | 'preview'
  playerName: string
  xp: number
  ink: number
  pagesCollected: number
  clubId: ClubId | null
  books: Record<string, BookProgress>
  unlockedQuotes: string[]
  cards: Record<string, CardProgress>
  activeCardId: string | null
  lifeTokens: number
  exams: Record<ExamId, ExamRecord>
  xpBySource: Record<XpSource, number>
  starXp: number
  visitedCardIds: string[]
  letters: Record<string, LetterProgress>
  commonplace: CommonplaceEntry[]
  bonds: Record<string, number>
  sentencesRead: number
  englishProficiency: number
  proficiencyHistory: ProficiencySample[]
  helix?: Helix
  skills?: string[]
  campaigns?: CampaignProgress
}

export interface DerivedProgress {
  level: number
  rankId: RankId
  rankName: string
  rankStep: string
  xpIntoLevel: number
  xpForLevel: number
  starLevel: number
  cardsToNextStar: number
  cardsNeededForNextStar: number
  unlockedCardCount: number
  quotesUnlocked: number
  booksUnlocked: number
  literaryLevel: number
  literaryIntoLevel: number
  literaryNextThreshold: number
  sentencesRead: number
  characterLevel: number
  collectedCardCount: number
  characterNextThreshold: number
  englishProficiency: number
  englishStars: number
}

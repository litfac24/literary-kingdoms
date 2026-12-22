import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  applyExamResult,
  assignClub,
  collectPage,
  createPreviewState,
  createStarterState,
  deriveProgress,
  ensureCatalog,
  markLetterRead,
  openLetter,
  refreshUnlocks,
  replyToLetter,
  setActiveCard,
  toggleCommonplace,
  updateCommonplaceNote,
  upgradeCard,
  visitCard,
} from '../game/state'
import { followUpFor, isCampaignLetterId, letterById } from '../data/letters'
import { clearMission, commitScreen, scanWrong, startMission, type ScreenCommit } from '../game/verona'
import { scaffoldFor } from '../data/scaffold'
import { countSentences } from '../game/axes'
import { backupState, clearState, loadState, saveState } from '../game/storage'
import { levelFromXp } from '../game/xp'
import { CLUBS_ENABLED, DEV_MODE, visibleClubId } from '../game/flags'
import type { ClubId, DerivedProgress, ExamId, GameState, MailboxTab, Screen, ToastItem } from '../types'
import type { LibraryTier } from '../game/library'
import type { Celebration } from './Celebration'

export interface MailboxIntent {
  letterId?: string
  tab?: MailboxTab
}

function bondTotal(state: GameState) {
  return Object.values(state.bonds ?? {}).reduce((sum, value) => sum + value, 0)
}

function celebrationFrom(before: GameState, after: GameState): Celebration | null {
  const xp = after.xp - before.xp
  const starXp = after.starXp - before.starXp
  const bond = bondTotal(after) - bondTotal(before)
  // English proficiency is a hidden value (Hyeri, 2026-12-22): it still steers the
  // text-layer order, but a change in it is never celebrated on screen.
  if (xp <= 0 && starXp <= 0 && bond <= 0) return null
  return {
    id: Date.now(),
    xp: Math.max(0, xp),
    starXp: Math.max(0, starXp),
    bond: Math.max(0, bond),
    leveledUp: levelFromXp(after.xp).level > levelFromXp(before.xp).level,
    proficiency: 0,
  }
}

interface GameContextValue {
  state: GameState
  progress: DerivedProgress
  screen: Screen
  setScreen: (screen: Screen) => void
  toasts: ToastItem[]
  dismissToast: (id: string) => void
  readerBookId: string | null
  openReader: (bookId: string) => void
  closeReader: () => void
  profileCardId: string | null
  openProfile: (cardId: string) => void
  closeProfile: () => void
  visitCardId: string | null
  openVisit: (cardId: string) => void
  closeVisit: () => void
  quillOpen: boolean
  openQuill: () => void
  closeQuill: () => void
  collectBookPage: (bookId: string, rating: number) => void
  chooseClub: (clubId: ClubId) => void
  finishExam: (exam: ExamId, score: number, total: number) => { passed: boolean; earnedToken: boolean }
  upgrade: (cardId: string) => void
  activateCard: (cardId: string) => void
  openMailboxLetter: (letterId: string) => void
  answerLetter: (letterId: string, replyId: string, replyText: string, difficulty: number) => void
  toggleSavedQuote: (letterId: string) => void
  saveCommonplaceNote: (entryId: string, note: string) => void
  celebration: Celebration | null
  clearCelebration: () => void
  previewProficiency: number | null
  setPreviewProficiency: (level: number | null) => void
  displayProficiency: number
  previewLibraryTier: LibraryTier | null
  setPreviewLibraryTier: (tier: LibraryTier | null) => void
  mailboxIntent: MailboxIntent | null
  openMailbox: (intent?: MailboxIntent) => void
  clearMailboxIntent: () => void
  lastProficiencyNotice: string | null
  storyOpen: boolean
  openStory: () => void
  /** "Later": closes the story; the resume point is already saved. */
  closeStory: () => void
  /** Closes the story after Mission 1 and offers Talking Quill sorting to players without a club. */
  finishStory: () => void
  beginMission: (missionId: string, firstScreenId: string) => void
  /** Saves a story screen; returns its notices (new skill, evolved skill) for the story to show inline. */
  commitStoryScreen: (commit: ScreenCommit) => ToastItem[]
  missScan: () => void
  /** Clears the mission; returns the new level when the clear levels the player up. */
  completeMission: (missionId: string, rewards: { xp: number; skill?: string; replyLetterId?: string }) => number | null
  acceptMissionLetter: (letterId: string) => void
  /**
   * Replaces the whole save (import or online save). A backup of the old save stays on the device.
   * `quiet` (a background online update) keeps the player where they are.
   */
  replaceSave: (next: GameState, options?: { quiet?: boolean }) => void
  loadStarter: () => void
  loadPreview: () => void
  resetGame: () => void
}

const GameContext = createContext<GameContextValue | null>(null)

function freshState(): GameState {
  return refreshUnlocks(ensureCatalog(createStarterState())).state
}

/** A first-time player has no save; they start in the Verona Intro. */
function boot(): { state: GameState; firstTime: boolean } {
  const loaded = loadState()
  if (loaded) return { state: refreshUnlocks(ensureCatalog(loaded)).state, firstTime: false }
  return { state: freshState(), firstTime: true }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [booted] = useState(boot)
  const [state, setState] = useState<GameState>(booted.state)
  const [storyOpen, setStoryOpen] = useState(booted.firstTime)
  const [screen, setScreen] = useState<Screen>('home')
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [readerBookId, setReaderBookId] = useState<string | null>(null)
  const [profileCardId, setProfileCardId] = useState<string | null>(null)
  const [visitCardId, setVisitCardId] = useState<string | null>(null)
  const [quillOpen, setQuillOpen] = useState(false)
  const [celebration, setCelebration] = useState<Celebration | null>(null)
  const [previewProficiency, setPreviewProficiency] = useState<number | null>(null)
  const [previewLibraryTier, setPreviewLibraryTier] = useState<LibraryTier | null>(null)
  const [mailboxIntent, setMailboxIntent] = useState<MailboxIntent | null>(null)
  const [lastProficiencyNotice, setLastProficiencyNotice] = useState<string | null>(null)

  function commitReward(before: GameState, after: GameState) {
    setState(after)
    const next = celebrationFrom(before, after)
    if (next) setCelebration(next)
    if (DEV_MODE && (after.proficiencyHistory ?? []).length !== (before.proficiencyHistory ?? []).length) {
      setLastProficiencyNotice(`English level updated to ${after.englishProficiency}.`)
    }
  }

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (toasts.length === 0) return
    const timer = window.setTimeout(() => {
      setToasts((current) => current.slice(1))
    }, 3200)
    return () => window.clearTimeout(timer)
  }, [toasts])

  const pushToasts = (items: ToastItem[]) => {
    if (items.length === 0) return
    setToasts((current) => [...current, ...items].slice(-3))
  }

  const value = useMemo<GameContextValue>(() => {
    const progress = deriveProgress(state)
    return {
      state,
      progress,
      screen,
      setScreen: (next) => {
        if (next !== 'mailbox') setMailboxIntent(null)
        setScreen(next)
      },
      toasts,
      dismissToast: (id) => setToasts((current) => current.filter((item) => item.id !== id)),
      readerBookId,
      openReader: (bookId) => setReaderBookId(bookId),
      closeReader: () => setReaderBookId(null),
      profileCardId,
      openProfile: (cardId) => setProfileCardId(cardId),
      closeProfile: () => setProfileCardId(null),
      visitCardId,
      openVisit: (cardId) => {
        if (!state.cards[cardId]?.unlocked) return
        const result = visitCard(state, cardId)
        commitReward(state, result.state)
        pushToasts(result.toasts)
        setVisitCardId(cardId)
      },
      closeVisit: () => setVisitCardId(null),
      quillOpen,
      openQuill: () => setQuillOpen(true),
      closeQuill: () => setQuillOpen(false),
      collectBookPage: (bookId, rating) => {
        const result = collectPage(state, bookId, rating)
        commitReward(state, result.state)
        pushToasts(result.toasts)
      },
      chooseClub: (clubId) => {
        const result = assignClub(state, clubId)
        commitReward(state, result.state)
        pushToasts(result.toasts)
        setQuillOpen(false)
      },
      finishExam: (exam, score, total) => {
        const result = applyExamResult(state, exam, score, total)
        commitReward(state, result.state)
        pushToasts(result.toasts)
        return { passed: result.passed, earnedToken: result.earnedToken }
      },
      upgrade: (cardId) => {
        const result = upgradeCard(state, cardId)
        commitReward(state, result.state)
        pushToasts(result.toasts)
      },
      activateCard: (cardId) => setState(setActiveCard(state, cardId)),
      openMailboxLetter: (letterId) => {
        if (isCampaignLetterId(letterId)) {
          // Mission letters are not literary reading: no quotation, so sentencesRead stays put.
          setState(markLetterRead(state, letterId))
          return
        }
        const pack = scaffoldFor(letterId, visibleClubId(state.clubId))
        const sentences = Math.max(1, countSentences(pack.sentenceEn) + countSentences(pack.sentence2En))
        setState(openLetter(state, letterId, sentences))
      },
      answerLetter: (letterId, replyId, replyText, difficulty) => {
        const letter = letterById(letterId, visibleClubId(state.clubId))
        if (!letter) return
        const result = replyToLetter(
          state,
          letterId,
          replyId,
          replyText,
          followUpFor(letterId, replyId, replyText, visibleClubId(state.clubId)),
          letter.senderId,
          letter.xp,
          difficulty,
        )
        commitReward(state, result.state)
        pushToasts(result.toasts)
      },
      toggleSavedQuote: (letterId) => {
        const letter = letterById(letterId, visibleClubId(state.clubId))
        if (!letter) return
        setState(
          toggleCommonplace(state, {
            letterId,
            quote: letter.quote.text,
            author: letter.quote.author,
            work: letter.quote.work,
          }),
        )
      },
      saveCommonplaceNote: (entryId, note) => setState(updateCommonplaceNote(state, entryId, note)),
      celebration,
      clearCelebration: () => setCelebration(null),
      previewProficiency,
      setPreviewProficiency,
      displayProficiency: previewProficiency ?? progress.englishProficiency,
      previewLibraryTier,
      setPreviewLibraryTier,
      mailboxIntent,
      openMailbox: (intent) => {
        if (intent?.letterId && isCampaignLetterId(intent.letterId)) {
          setState(markLetterRead(state, intent.letterId))
        } else if (intent?.letterId) {
          const pack = scaffoldFor(intent.letterId, visibleClubId(state.clubId))
          const sentences = Math.max(1, countSentences(pack.sentenceEn) + countSentences(pack.sentence2En))
          setState(openLetter(state, intent.letterId, sentences))
        }
        setMailboxIntent(intent ?? null)
        setScreen('mailbox')
      },
      clearMailboxIntent: () => setMailboxIntent(null),
      lastProficiencyNotice,
      storyOpen,
      openStory: () => setStoryOpen(true),
      closeStory: () => setStoryOpen(false),
      finishStory: () => {
        setStoryOpen(false)
        if (CLUBS_ENABLED && !state.clubId) setQuillOpen(true)
      },
      beginMission: (missionId, firstScreenId) => {
        const next = startMission(state, missionId, firstScreenId)
        if (next !== state) setState(next)
      },
      commitStoryScreen: (commit) => {
        // No global toasts while the story is open: they would queue behind the overlay and
        // pop up later over the Mailbox. The story shows them inline instead.
        const result = commitScreen(state, commit)
        setState(result.state)
        return result.toasts
      },
      missScan: () => setState(scanWrong(state)),
      completeMission: (missionId, rewards) => {
        // Rewards are shown inline on the clear screen, so no XP burst or toasts here:
        // they would cover the story header and buttons.
        const result = clearMission(state, missionId, rewards)
        if (result.state === state) return null
        setState(result.state)
        return result.levelUp
      },
      acceptMissionLetter: (letterId) => {
        if (state.letters[letterId]?.status === 'replied') return
        setState({
          ...state,
          letters: { ...state.letters, [letterId]: { status: 'replied', replyId: 'accept', replyText: '', followUp: '' } },
        })
      },
      replaceSave: (next, options) => {
        backupState()
        if (options?.quiet) {
          setState(refreshUnlocks(ensureCatalog(next)).state)
          return
        }
        setCelebration(null)
        setMailboxIntent(null)
        setLastProficiencyNotice(null)
        setState(refreshUnlocks(ensureCatalog(next)).state)
        setScreen('home')
        setReaderBookId(null)
        setProfileCardId(null)
        setVisitCardId(null)
        setQuillOpen(false)
        setToasts([])
        setStoryOpen(false)
      },
      loadStarter: () => {
        setCelebration(null)
        setPreviewProficiency(null)
        setPreviewLibraryTier(null)
        setMailboxIntent(null)
        setLastProficiencyNotice(null)
        setState(freshState())
        setScreen('home')
        setReaderBookId(null)
        setProfileCardId(null)
        setVisitCardId(null)
        setQuillOpen(false)
        setStoryOpen(false)
      },
      loadPreview: () => {
        setCelebration(null)
        setPreviewProficiency(null)
        setPreviewLibraryTier(null)
        setMailboxIntent(null)
        setLastProficiencyNotice(null)
        setState(refreshUnlocks(ensureCatalog(createPreviewState())).state)
        setScreen('home')
        setReaderBookId(null)
        setProfileCardId(null)
        setVisitCardId(null)
        setQuillOpen(false)
        setStoryOpen(false)
      },
      resetGame: () => {
        clearState()
        setCelebration(null)
        setPreviewProficiency(null)
        setPreviewLibraryTier(null)
        setMailboxIntent(null)
        setLastProficiencyNotice(null)
        setState(freshState())
        setScreen('home')
        setReaderBookId(null)
        setProfileCardId(null)
        setVisitCardId(null)
        setQuillOpen(false)
        setToasts([])
        // A reset is a brand-new player: start in the Verona Intro.
        setStoryOpen(true)
      },
    }
  }, [state, screen, toasts, readerBookId, profileCardId, visitCardId, quillOpen, storyOpen, celebration, previewProficiency, previewLibraryTier, mailboxIntent, lastProficiencyNotice])

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame(): GameContextValue {
  const value = useContext(GameContext)
  if (!value) throw new Error('useGame must be used within GameProvider')
  return value
}

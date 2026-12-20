import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  applyExamResult,
  assignClub,
  collectPage,
  createPreviewState,
  createStarterState,
  deriveProgress,
  ensureCatalog,
  refreshUnlocks,
  setActiveCard,
  upgradeCard,
  visitCard,
} from '../game/state'
import { clearState, loadState, saveState } from '../game/storage'
import type { ClubId, DerivedProgress, ExamId, GameState, Screen, ToastItem } from '../types'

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
  collectBookPage: (bookId: string) => void
  chooseClub: (clubId: ClubId) => void
  finishExam: (exam: ExamId, score: number, total: number) => { passed: boolean; earnedToken: boolean }
  upgrade: (cardId: string) => void
  activateCard: (cardId: string) => void
  loadStarter: () => void
  loadPreview: () => void
  resetGame: () => void
}

const GameContext = createContext<GameContextValue | null>(null)

function bootState(): GameState {
  const loaded = loadState()
  if (loaded) return refreshUnlocks(ensureCatalog(loaded)).state
  return refreshUnlocks(createStarterState()).state
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(bootState)
  const [screen, setScreen] = useState<Screen>('home')
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [readerBookId, setReaderBookId] = useState<string | null>(null)
  const [profileCardId, setProfileCardId] = useState<string | null>(null)
  const [visitCardId, setVisitCardId] = useState<string | null>(null)
  const [quillOpen, setQuillOpen] = useState(false)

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
      setScreen,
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
        setState(result.state)
        pushToasts(result.toasts)
        setVisitCardId(cardId)
      },
      closeVisit: () => setVisitCardId(null),
      quillOpen,
      openQuill: () => setQuillOpen(true),
      closeQuill: () => setQuillOpen(false),
      collectBookPage: (bookId) => {
        const result = collectPage(state, bookId)
        setState(result.state)
        pushToasts(result.toasts)
      },
      chooseClub: (clubId) => {
        const result = assignClub(state, clubId)
        setState(result.state)
        pushToasts(result.toasts)
        setQuillOpen(false)
      },
      finishExam: (exam, score, total) => {
        const result = applyExamResult(state, exam, score, total)
        setState(result.state)
        pushToasts(result.toasts)
        return { passed: result.passed, earnedToken: result.earnedToken }
      },
      upgrade: (cardId) => {
        const result = upgradeCard(state, cardId)
        setState(result.state)
        pushToasts(result.toasts)
      },
      activateCard: (cardId) => setState(setActiveCard(state, cardId)),
      loadStarter: () => {
        setState(refreshUnlocks(createStarterState()).state)
        setScreen('home')
        setReaderBookId(null)
        setProfileCardId(null)
        setVisitCardId(null)
        setQuillOpen(false)
      },
      loadPreview: () => {
        setState(refreshUnlocks(createPreviewState()).state)
        setScreen('home')
        setReaderBookId(null)
        setProfileCardId(null)
        setVisitCardId(null)
        setQuillOpen(false)
      },
      resetGame: () => {
        clearState()
        setState(refreshUnlocks(createStarterState()).state)
        setScreen('home')
        setReaderBookId(null)
        setProfileCardId(null)
        setVisitCardId(null)
        setQuillOpen(false)
        setToasts([])
      },
    }
  }, [state, screen, toasts, readerBookId, profileCardId, visitCardId, quillOpen])

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame(): GameContextValue {
  const value = useContext(GameContext)
  if (!value) throw new Error('useGame must be used within GameProvider')
  return value
}

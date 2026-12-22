import type { GameState } from '../types'

export const STORAGE_KEY = 'literary-kingdoms-v1'
/** When this device last changed the save (ms). Kept apart from the save, so the save format stays version 1. */
export const SAVED_AT_KEY = 'literary-kingdoms-saved-at'
/** The save as it was before an import or an online save replaced it. */
export const BACKUP_KEY = 'literary-kingdoms-v1-backup'

export function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as GameState
    if (parsed?.version !== 1) return null
    return parsed
  } catch {
    return null
  }
}

export function saveState(state: GameState): void {
  const text = JSON.stringify(state)
  if (localStorage.getItem(STORAGE_KEY) === text) return
  localStorage.setItem(STORAGE_KEY, text)
  localStorage.setItem(SAVED_AT_KEY, String(Date.now()))
}

export function localSavedAt(): number {
  return Number(localStorage.getItem(SAVED_AT_KEY) ?? 0) || 0
}

/** Keeps a copy of the current save before it is replaced. */
export function backupState(): void {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) localStorage.setItem(BACKUP_KEY, raw)
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(SAVED_AT_KEY)
}

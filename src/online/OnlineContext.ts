import { createContext, useContext } from 'react'
import type { SaveSummary } from '../game/saveFile'
import type { OnlineUser } from './client'
import type { RemoteSave } from './conflict'

export type OnlineStatus = 'off' | 'signed-out' | 'starting' | 'syncing' | 'synced' | 'offline' | 'conflict' | 'error'

export interface Conflict {
  device: SaveSummary & { savedAt: number }
  online: SaveSummary & { savedAt: number }
  remote: RemoteSave
}

export interface OnlineValue {
  enabled: boolean
  status: OnlineStatus
  user: OnlineUser | null
  lastSyncedAt: number | null
  consent: boolean
  conflict: Conflict | null
  privacyOpen: boolean
  openPrivacy: () => void
  closePrivacy: () => void
  signInWithEmail: (email: string, consent: boolean) => Promise<void>
  signInWithGoogle: (consent: boolean) => Promise<void>
  signOut: () => Promise<void>
  setConsent: (consent: boolean) => Promise<void>
  resolveConflict: (keep: 'device' | 'online') => Promise<void>
  /** Deletes the sign-in account and all online data. The save on this device stays. */
  deleteAccount: () => Promise<void>
  suggest: (input: { lineId: string; suggestion: string; reason: string }) => Promise<void>
}

export const OnlineContext = createContext<OnlineValue | null>(null)

export function useOnline(): OnlineValue {
  const value = useContext(OnlineContext)
  if (!value) throw new Error('useOnline must be used inside OnlineProvider')
  return value
}

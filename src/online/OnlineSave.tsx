import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { saveProblem, summarizeSave } from '../game/saveFile'
import { localSavedAt } from '../game/storage'
import { useGame } from '../ui/GameContext'
import { ONLINE_ENABLED, SYNC_META_KEY, mayHaveSession } from './config'
import { decideSync, saveHash, type SyncMeta } from './conflict'
import type { OnlineUser } from './client'
import { OnlineContext, type Conflict, type OnlineStatus, type OnlineValue } from './OnlineContext'

/** Consent chosen on the privacy screen, kept across the sign-in redirect. */
const PENDING_CONSENT_KEY = 'literary-kingdoms-consent-pending'
const PUSH_DELAY_MS = 3000

function readMeta(): SyncMeta | null {
  try {
    return JSON.parse(localStorage.getItem(SYNC_META_KEY) ?? 'null') as SyncMeta | null
  } catch {
    return null
  }
}

function writeMeta(meta: SyncMeta | null) {
  if (meta) localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta))
  else localStorage.removeItem(SYNC_META_KEY)
}

const api = () => import('./client')

export function OnlineProvider({ children }: { children: ReactNode }) {
  const { state, replaceSave } = useGame()
  const [status, setStatus] = useState<OnlineStatus>(ONLINE_ENABLED ? (mayHaveSession() ? 'starting' : 'signed-out') : 'off')
  const [user, setUser] = useState<OnlineUser | null>(null)
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null)
  const [consent, setConsentState] = useState(false)
  const [conflict, setConflict] = useState<Conflict | null>(null)
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const stateRef = useRef(state)
  const userRef = useRef<OnlineUser | null>(null)
  const syncRef = useRef<(who: OnlineUser, force?: 'device' | 'online' | 'initial') => Promise<void>>(async () => {})
  const busy = useRef(false)
  const again = useRef(false)
  useEffect(() => {
    stateRef.current = state
    userRef.current = user
  })

  const sync = useCallback(
    async (who: OnlineUser, force?: 'device' | 'online' | 'initial') => {
      if (busy.current) {
        again.current = true
        return
      }
      if (!navigator.onLine) {
        setStatus('offline')
        return
      }
      busy.current = true
      setStatus('syncing')
      try {
        const client = await api()
        const local = stateRef.current
        const localHash = saveHash(local)
        let remote = await client.fetchSave(who.id)
        if (remote && saveProblem(remote.data)) remote = null // a broken online save never replaces a good one
        const decision =
          force === 'device' ? 'push' : force === 'online' && remote ? 'pull' : decideSync({ userId: who.id, local, localHash, localSavedAt: localSavedAt(), remote, meta: readMeta() })
        if (decision === 'push') {
          const updatedAt = await client.pushSave(who.id, local, localHash)
          writeMeta({ userId: who.id, remoteUpdatedAt: updatedAt, hash: localHash })
        } else if (decision === 'pull' && remote) {
          writeMeta({ userId: who.id, remoteUpdatedAt: remote.updatedAt, hash: remote.hash })
          // At sign-in or a choice the player made: go Home. A background update keeps them where they are.
          replaceSave(remote.data, { quiet: force !== 'online' && force !== 'initial' })
        } else if (decision === 'same' && remote) {
          writeMeta({ userId: who.id, remoteUpdatedAt: remote.updatedAt, hash: remote.hash })
        } else if (decision === 'ask' && remote) {
          setConflict({
            device: { ...summarizeSave(local), savedAt: localSavedAt() },
            online: { ...summarizeSave(remote.data), savedAt: Date.parse(remote.updatedAt) },
            remote,
          })
          setStatus('conflict')
          return
        }
        setConflict(null)
        setLastSyncedAt(Date.now())
        setStatus('synced')
      } catch {
        setStatus(navigator.onLine ? 'error' : 'offline')
      } finally {
        busy.current = false
        if (again.current) {
          again.current = false
          window.setTimeout(() => {
            if (userRef.current) void syncRef.current(userRef.current)
          }, 0)
        }
      }
    },
    [replaceSave],
  )
  useEffect(() => {
    syncRef.current = sync
  }, [sync])

  const onSignedIn = useCallback(
    async (who: OnlineUser) => {
      const client = await api()
      const pending = localStorage.getItem(PENDING_CONSENT_KEY)
      try {
        if (pending !== null) {
          await client.saveConsent(who.id, pending === '1')
          localStorage.removeItem(PENDING_CONSENT_KEY)
          setConsentState(pending === '1')
        } else {
          setConsentState(await client.loadConsent(who.id))
        }
      } catch {
        // Consent is retried at the next sign-in; the save still syncs.
      }
      await sync(who, 'initial')
    },
    [sync],
  )

  // Start: load the online code only when this browser may hold a session.
  useEffect(() => {
    if (!ONLINE_ENABLED || !mayHaveSession()) return
    let stop: (() => void) | undefined
    let cancelled = false
    void (async () => {
      try {
        const client = await api()
        const who = await client.currentUser()
        if (cancelled) return
        if (window.location.hash.includes('access_token=')) history.replaceState(null, '', window.location.pathname + window.location.search)
        setUser(who)
        if (who) await onSignedIn(who)
        else setStatus('signed-out')
        stop = await client.onAuthChange((next) => {
          setUser((current) => (current?.id === next?.id ? current : next))
          if (!next) setStatus('signed-out')
        })
      } catch {
        if (!cancelled) setStatus(navigator.onLine ? 'error' : 'offline')
      }
    })()
    return () => {
      cancelled = true
      stop?.()
    }
  }, [onSignedIn])

  // Push changes a few seconds after the save changes.
  useEffect(() => {
    if (!user || status === 'conflict' || status === 'starting') return
    const timer = window.setTimeout(() => void sync(user), PUSH_DELAY_MS)
    return () => window.clearTimeout(timer)
    // Only a change to the save starts a push.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  // Catch up when the device comes back online or the tab comes back.
  useEffect(() => {
    if (!user) return
    const retry = () => {
      if (document.visibilityState === 'visible' && status !== 'conflict') void sync(user)
    }
    window.addEventListener('online', retry)
    document.addEventListener('visibilitychange', retry)
    return () => {
      window.removeEventListener('online', retry)
      document.removeEventListener('visibilitychange', retry)
    }
  }, [user, status, sync])

  const value = useMemo<OnlineValue>(
    () => ({
      enabled: ONLINE_ENABLED,
      status,
      user,
      lastSyncedAt,
      consent,
      conflict,
      privacyOpen,
      openPrivacy: () => setPrivacyOpen(true),
      closePrivacy: () => setPrivacyOpen(false),
      signInWithEmail: async (email, wantConsent) => {
        localStorage.setItem(PENDING_CONSENT_KEY, wantConsent ? '1' : '0')
        await (await api()).sendMagicLink(email)
      },
      signInWithGoogle: async (wantConsent) => {
        localStorage.setItem(PENDING_CONSENT_KEY, wantConsent ? '1' : '0')
        await (await api()).signInWithGoogle()
      },
      signOut: async () => {
        await (await api()).signOut()
        writeMeta(null)
        setUser(null)
        setConflict(null)
        setLastSyncedAt(null)
        setStatus('signed-out')
      },
      setConsent: async (next) => {
        if (!user) return
        setConsentState(next)
        try {
          await (await api()).saveConsent(user.id, next)
        } catch {
          setConsentState(!next)
        }
      },
      resolveConflict: async (keep) => {
        if (!user) return
        setConflict(null)
        await sync(user, keep)
      },
      deleteOnlineData: async () => {
        if (!user) return
        await (await api()).deleteOnlineData(user.id)
        await (await api()).signOut()
        writeMeta(null)
        setUser(null)
        setLastSyncedAt(null)
        setStatus('signed-out')
      },
      suggest: async (input) => {
        await (await api()).submitSuggestion(input)
      },
    }),
    [status, user, lastSyncedAt, consent, conflict, privacyOpen, sync],
  )

  return <OnlineContext.Provider value={value}>{children}</OnlineContext.Provider>
}

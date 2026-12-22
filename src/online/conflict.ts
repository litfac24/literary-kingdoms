import type { GameState } from '../types'
import { levelFromXp } from '../game/xp'

/**
 * Sync rule (stated in the PR and the report):
 * 1. Nothing online yet: this device's save goes online.
 * 2. Only one side changed since the last sync: the changed side wins.
 * 3. Both changed (or this device never synced with this account): the newest save wins,
 *    unless the two differ a lot (a different level, different story progress, or 100+ XP
 *    apart). Then the player chooses. A new player who has not finished the tutorial always
 *    takes the online save.
 * Before an online save replaces this device's save, a backup copy is kept on the device.
 */
export type SyncDecision = 'push' | 'pull' | 'same' | 'ask'

export interface SyncMeta {
  userId: string
  /** updated_at of the online save at the last sync. */
  remoteUpdatedAt: string
  /** Hash of the save both sides held at the last sync. */
  hash: string
}

export interface RemoteSave {
  data: GameState
  hash: string
  updatedAt: string
}

/** JSON with object keys sorted, so key order never counts as a change. */
function stableText(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableText).join(',')}]`
  if (value && typeof value === 'object') {
    const entries = Object.keys(value as object)
      .sort()
      .filter((key) => (value as Record<string, unknown>)[key] !== undefined)
      .map((key) => `${JSON.stringify(key)}:${stableText((value as Record<string, unknown>)[key])}`)
    return `{${entries.join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

/** FNV-1a over the save text: enough to tell whether a save changed. */
export function saveHash(state: GameState): string {
  const text = stableText(state)
  let hash = 0x811c9dc5
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}

function storyStep(state: GameState): string {
  const verona = state.campaigns?.verona
  return [verona?.introDone ? 1 : 0, (verona?.clearedMissions ?? []).join(','), verona?.currentScreenId ?? ''].join('|')
}

/** A new player who has not finished the tutorial or earned XP yet. */
export function isUntouched(state: GameState): boolean {
  const verona = state.campaigns?.verona
  return !verona?.introDone && (verona?.clearedMissions ?? []).length === 0 && state.xp <= 120
}

export function differsALot(a: GameState, b: GameState): boolean {
  return levelFromXp(a.xp).level !== levelFromXp(b.xp).level || storyStep(a) !== storyStep(b) || Math.abs(a.xp - b.xp) >= 100
}

export function decideSync(input: {
  userId: string
  local: GameState
  localHash: string
  localSavedAt: number
  remote: RemoteSave | null
  meta: SyncMeta | null
}): SyncDecision {
  const { userId, local, localHash, localSavedAt, remote, meta } = input
  if (!remote) return 'push'
  if (remote.hash === localHash) return 'same'
  const synced = meta && meta.userId === userId ? meta : null
  const localChanged = !synced || synced.hash !== localHash
  const remoteChanged = !synced || synced.remoteUpdatedAt !== remote.updatedAt
  if (!localChanged) return 'pull'
  if (!remoteChanged) return 'push'
  if (isUntouched(local)) return 'pull'
  if (differsALot(local, remote.data)) return 'ask'
  return localSavedAt > Date.parse(remote.updatedAt) ? 'push' : 'pull'
}

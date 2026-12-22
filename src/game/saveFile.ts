import type { GameState } from '../types'
import { levelFromXp } from './xp'

/**
 * Save files: export the save as a JSON file and import it back, with no server.
 * A broken or foreign file is rejected before anything is changed.
 */
export const SAVE_FILE_FORMAT = 'literary-kingdoms-save'

export interface SaveFile {
  format: typeof SAVE_FILE_FORMAT
  formatVersion: 1
  exportedAt: string
  save: GameState
}

export interface SaveSummary {
  level: number
  xp: number
  sentences: number
  story: string
}

export type ParseResult = { ok: true; save: GameState; summary: SaveSummary } | { ok: false; error: string }

const NOT_A_SAVE = 'This file is not a Literary Kingdoms save. Nothing was changed.'

export function saveFileName(now = new Date()): string {
  const day = now.toISOString().slice(0, 10)
  return `literary-kingdoms-save-${day}.json`
}

export function saveFileText(state: GameState, now = new Date()): string {
  const file: SaveFile = { format: SAVE_FILE_FORMAT, formatVersion: 1, exportedAt: now.toISOString(), save: state }
  return JSON.stringify(file, null, 2)
}

/** Starts a download of the save file in the browser. */
export function downloadSave(state: GameState): void {
  const blob = new Blob([saveFileText(state)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = saveFileName()
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

/** Checks the shape of a version 1 save. Returns the first problem found, or null. */
export function saveProblem(value: unknown): string | null {
  if (!isObject(value)) return 'not an object'
  if (value.version !== 1) return 'unknown save version'
  const numbers = ['xp', 'ink', 'pagesCollected', 'lifeTokens', 'starXp', 'sentencesRead', 'englishProficiency'] as const
  for (const key of numbers) if (!isNumber(value[key]) || (value[key] as number) < 0) return `bad ${key}`
  const objects = ['books', 'cards', 'exams', 'xpBySource', 'letters', 'bonds'] as const
  for (const key of objects) if (!isObject(value[key])) return `bad ${key}`
  const arrays = ['unlockedQuotes', 'visitedCardIds', 'commonplace', 'proficiencyHistory'] as const
  for (const key of arrays) if (!Array.isArray(value[key])) return `bad ${key}`
  if (typeof value.playerName !== 'string') return 'bad playerName'
  if (!['play', 'starter', 'preview'].includes(value.demo as string)) return 'bad demo'
  for (const card of Object.values(value.cards as object)) {
    if (!isObject(card) || typeof card.unlocked !== 'boolean' || !isNumber(card.level) || !isNumber(card.stars)) return 'bad card'
  }
  if (value.helix !== undefined && (!isObject(value.helix) || !isNumber(value.helix.honor) || !isNumber(value.helix.defiance))) return 'bad helix'
  if (value.skills !== undefined && !Array.isArray(value.skills)) return 'bad skills'
  if (value.campaigns !== undefined && !isObject(value.campaigns)) return 'bad campaigns'
  return null
}

export function summarizeSave(save: GameState): SaveSummary {
  const verona = save.campaigns?.verona
  const story = verona?.clearedMissions?.includes('verona-m1')
    ? 'Mission 1 cleared'
    : verona?.introDone
      ? 'Mission 1 in progress'
      : verona?.currentScreenId
        ? 'Tutorial in progress'
        : 'Not started'
  return { level: levelFromXp(save.xp).level, xp: save.xp, sentences: save.sentencesRead, story }
}

/** Reads a save file (or a bare save). Never throws. */
export function parseSaveFile(text: string): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, error: NOT_A_SAVE }
  }
  const save = isObject(data) && data.format === SAVE_FILE_FORMAT ? data.save : data
  if (isObject(data) && data.format === SAVE_FILE_FORMAT && data.formatVersion !== 1) {
    return { ok: false, error: 'This save file comes from a newer version of the game. Nothing was changed.' }
  }
  const problem = saveProblem(save)
  if (problem) return { ok: false, error: NOT_A_SAVE }
  return { ok: true, save: save as GameState, summary: summarizeSave(save as GameState) }
}

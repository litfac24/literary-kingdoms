import { useEffect, useState } from 'react'

/** One line of story text in up to three layers. */
export interface TextLayer {
  original?: string
  modernEn?: string
  ko: string
  /** Act and scene, e.g. "1.1", or "Prologue". */
  source?: string
  speaker?: string
}

export interface MissionChoice {
  id: string
  text: TextLayer
  /** A one-word label (e.g. Honor), shown in English with its gloss; not a story sentence. */
  uiLabel?: boolean
  /** Sets the helix to exact values (intro choice). */
  helixSet?: { honor: number; defiance: number }
  /** Moves the named strand +10 and the other −10. */
  helixShift?: 'honor' | 'defiance'
  result?: TextLayer
  ariaHint?: TextLayer
}

export interface MissionAfter {
  speaker: string
  line: TextLayer
}

export interface ScanTarget {
  id: string
  label: TextLayer
  scan: TextLayer
  correct: boolean
}

export interface MissionLetter {
  from: string
  tag?: string
  body: TextLayer
}

export interface MissionScreen {
  id: string
  type: 'narration' | 'dialogue' | 'letter' | 'skill' | 'cleared'
  speaker?: string
  /** Stage direction shown to the player (English only, s1–s8). */
  note?: string
  /** Short in-world stage direction in layers (English / Korean). */
  stage?: TextLayer
  /** Editor-only direction from the spec; never rendered. */
  devNote?: string
  lines?: TextLayer[]
  line?: TextLayer
  /** Title card shown above the screen (the tutorial's first screen). */
  titleCard?: TextLayer
  /** One-time tutorial tip for this screen (interface text, English only). */
  tutorialTip?: string
  /** One-time tutorial hint spoken by a character, with the usual three layers. */
  tutorialHint?: TextLayer
  action?: { label: TextLayer }
  choices?: MissionChoice[]
  resultNote?: string
  after?: MissionAfter
  grantSkill?: string
  maskChoice?: string[]
  // letter
  from?: string
  tag?: string
  body?: TextLayer
  // skill
  mode?: 'scan'
  requires?: string
  target?: string
  hint?: TextLayer
  evolveSkill?: { from: string; to: string }
  ariaLine?: TextLayer
  targets?: ScanTarget[]
  /** Shown after a wrong scan: the scene line, then the HP notice. */
  wrong?: { line?: TextLayer; devNote?: string }
  right?: { note?: string; stage?: TextLayer }
  // cleared
  title?: TextLayer
  rewards?: { xp: number; skill?: string; unlockCard?: string }
  letter?: MissionLetter
}

export interface Mission {
  id: string
  kingdom: string
  title: TextLayer
  screens: MissionScreen[]
}

/** Mission files are code-split: each loads only when first needed. */
const LOADERS: Record<string, () => Promise<{ default: unknown }>> = {
  'verona-m1': () => import('../data/missions/verona-m1.json'),
}

const cache = new Map<string, Promise<Mission>>()

export function loadMission(missionId: string): Promise<Mission> {
  const existing = cache.get(missionId)
  if (existing) return existing
  const loader = LOADERS[missionId]
  if (!loader) return Promise.reject(new Error(`Unknown mission ${missionId}`))
  const pending = loader().then((module) => module.default as Mission)
  pending.catch(() => cache.delete(missionId))
  cache.set(missionId, pending)
  return pending
}

export function useMission(missionId: string | null): { mission: Mission | null; error: boolean } {
  const [loaded, setLoaded] = useState<{ id: string; mission: Mission | null; error: boolean } | null>(null)
  useEffect(() => {
    if (!missionId) return
    let live = true
    loadMission(missionId).then(
      (mission) => live && setLoaded({ id: missionId, mission, error: false }),
      () => live && setLoaded({ id: missionId, mission: null, error: true }),
    )
    return () => {
      live = false
    }
  }, [missionId])
  if (!missionId || loaded?.id !== missionId) return { mission: null, error: false }
  return { mission: loaded.mission, error: loaded.error }
}

/** Layer order by English Proficiency: Lv. 1–9 Korean first, Lv. 10+ original first. */
export function layerOrder(level: number): ('ko' | 'modernEn' | 'original')[] {
  return level >= 10 ? ['original', 'modernEn', 'ko'] : ['ko', 'modernEn', 'original']
}

export function layersOf(text: TextLayer, level: number): { key: 'ko' | 'modernEn' | 'original'; value: string }[] {
  return layerOrder(level)
    .map((key) => ({ key, value: text[key] }))
    .filter((item): item is { key: 'ko' | 'modernEn' | 'original'; value: string } => Boolean(item.value))
}

/** Most sentences one story card may show (Hyeri, 2026-12-22). */
export const MAX_SENTENCES_PER_CARD = 2

function sentenceChunks(value: string): string[] {
  const sentences: string[] = []
  for (const part of value.split(/(?<=[.!?])\s+/)) {
    // A signature such as "— A." stays with the sentence before it.
    if (sentences.length > 0 && /^—/.test(part)) sentences[sentences.length - 1] += ` ${part}`
    else if (part.trim()) sentences.push(part)
  }
  const chunks: string[] = []
  for (let index = 0; index < sentences.length; index += MAX_SENTENCES_PER_CARD) {
    chunks.push(sentences.slice(index, index + MAX_SENTENCES_PER_CARD).join(' '))
  }
  return chunks
}

/**
 * Splits a long line into consecutive cards of at most two sentences, without
 * changing a word. Every language layer is split at the same sentence breaks; if
 * the layers do not line up, the line is left whole.
 */
export function splitIntoCards(text: TextLayer): TextLayer[] {
  const keys = (['original', 'modernEn', 'ko'] as const).filter((key) => text[key])
  const split = keys.map((key) => sentenceChunks(text[key] as string))
  const count = split[0]?.length ?? 1
  if (count <= 1 || split.some((chunks) => chunks.length !== count)) return [text]
  return Array.from({ length: count }, (_, index) => {
    const card: TextLayer = { ...text, ko: '' }
    keys.forEach((key, keyIndex) => {
      card[key] = split[keyIndex][index]
    })
    return card
  })
}

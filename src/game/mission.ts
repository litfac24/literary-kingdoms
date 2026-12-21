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

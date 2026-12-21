import { SKILL_BY_ID } from '../data/skills'
import type { GameState, Helix, ToastItem, VeronaProgress } from '../types'
import { addXp, markLetterRead, refreshUnlocks, toast } from './state'
import { levelFromXp, rankForLevel } from './xp'

export const VERONA_M1 = 'verona-m1'
export const VERONA_START_HP = 3
/** Mission screen whose acceptance completes the Verona Intro. */
export const INTRO_LAST_SCREEN = 's5'

export function defaultVerona(): VeronaProgress {
  return {
    introDone: false,
    currentMissionId: null,
    currentScreenId: null,
    clearedMissions: [],
    hp: VERONA_START_HP,
  }
}

export function veronaOf(state: GameState): VeronaProgress {
  return { ...defaultVerona(), ...state.campaigns?.verona }
}

export function helixOf(state: GameState): Helix {
  return state.helix ?? { honor: 50, defiance: 50 }
}

function withVerona(state: GameState, patch: Partial<VeronaProgress>): GameState {
  return {
    ...state,
    campaigns: { ...state.campaigns, verona: { ...veronaOf(state), ...patch } },
  }
}

const clamp = (value: number) => Math.max(0, Math.min(100, value))

export function shiftHelix(helix: Helix, strand: 'honor' | 'defiance'): Helix {
  const step = strand === 'honor' ? 10 : -10
  return { honor: clamp(helix.honor + step), defiance: clamp(helix.defiance - step) }
}

/** 'honor', 'defiance' or 'balanced', for scripted reactions. */
export function helixLean(helix: Helix): 'honor' | 'defiance' | 'balanced' {
  if (helix.honor > helix.defiance) return 'honor'
  if (helix.defiance > helix.honor) return 'defiance'
  return 'balanced'
}

/** Mailbox id for a mission letter, e.g. "verona-m1-s5". */
export function missionLetterId(missionId: string, screenId: string): string {
  return `${missionId}-${screenId}`
}

export function skillCommonplaceId(skillId: string): string {
  return `verona-skill-${skillId}`
}

/** Adds a skill, logs its word and Shakespeare line, and saves the line to the Commonplace Book. */
export function grantSkill(state: GameState, skillId: string): { state: GameState; toasts: ToastItem[] } {
  const skill = SKILL_BY_ID[skillId]
  const owned = state.skills ?? []
  if (!skill || owned.includes(skillId)) return { state, toasts: [] }
  const verona = veronaOf(state)
  const quote = skill.line.original ?? skill.line.ko
  const source = skill.line.source ?? ''
  const commonplaceId = skillCommonplaceId(skillId)
  const now = Date.now()
  let next: GameState = { ...state, skills: [...owned, skillId] }
  next = withVerona(next, {
    skillLog: [...(verona.skillLog ?? []), { skillId, line: quote, source, learnedAt: now }],
  })
  if (!next.commonplace.some((entry) => entry.letterId === commonplaceId)) {
    next = {
      ...next,
      commonplace: [
        ...next.commonplace,
        {
          id: `${commonplaceId}-${now}`,
          letterId: commonplaceId,
          quote,
          author: skill.line.speaker ? `${skill.line.speaker} · William Shakespeare` : 'William Shakespeare',
          work: `Romeo and Juliet ${source}`.trim(),
          note: `Skill: ${skill.en} (${skill.ko})`,
          savedAt: now,
        },
      ],
    }
  }
  return { state: next, toasts: [toast('New skill', `${skill.en} · ${skill.ko}`, 'quote')] }
}

export function evolveSkill(state: GameState, from: string, to: string): { state: GameState; toasts: ToastItem[] } {
  const granted = grantSkill(state, to)
  const next = { ...granted.state, skills: (granted.state.skills ?? []).filter((id) => id !== from) }
  const toasts = granted.toasts.length
    ? [toast('Skill evolved', `${SKILL_BY_ID[from]?.en ?? from} → ${SKILL_BY_ID[to]?.en ?? to}`, 'quote')]
    : []
  return { state: next, toasts }
}

export function startMission(state: GameState, missionId: string, firstScreenId: string): GameState {
  const verona = veronaOf(state)
  if (verona.clearedMissions.includes(missionId)) return state
  if (verona.currentMissionId === missionId && verona.currentScreenId) return state
  return withVerona(state, { currentMissionId: missionId, currentScreenId: firstScreenId, hp: VERONA_START_HP })
}

/** What the player did on a screen; applied once, when they move on. */
export interface ScreenCommit {
  missionId: string
  screenId: string
  nextScreenId: string | null
  helixSet?: Helix
  helixShift?: 'honor' | 'defiance'
  grantSkill?: string
  evolveSkill?: { from: string; to: string }
  acceptLetter?: boolean
  mask?: string
}

export function commitScreen(state: GameState, commit: ScreenCommit): { state: GameState; toasts: ToastItem[] } {
  const toasts: ToastItem[] = []
  let next: GameState = { ...state, demo: 'play' }
  if (commit.helixSet) next = { ...next, helix: { honor: clamp(commit.helixSet.honor), defiance: clamp(commit.helixSet.defiance) } }
  if (commit.helixShift) next = { ...next, helix: shiftHelix(helixOf(next), commit.helixShift) }
  if (commit.evolveSkill) {
    const evolved = evolveSkill(next, commit.evolveSkill.from, commit.evolveSkill.to)
    next = evolved.state
    toasts.push(...evolved.toasts)
  }
  if (commit.grantSkill) {
    const granted = grantSkill(next, commit.grantSkill)
    next = granted.state
    toasts.push(...granted.toasts)
  }
  if (commit.acceptLetter) {
    const letterId = missionLetterId(commit.missionId, commit.screenId)
    next = {
      ...next,
      letters: { ...next.letters, [letterId]: { status: 'replied', replyId: 'accept', replyText: '', followUp: '' } },
    }
  }
  const patch: Partial<VeronaProgress> = { currentMissionId: commit.missionId, currentScreenId: commit.nextScreenId }
  if (commit.mask) patch.mask = commit.mask
  if (commit.missionId === VERONA_M1 && commit.screenId === INTRO_LAST_SCREEN) patch.introDone = true
  next = withVerona(next, patch)
  return { state: next, toasts }
}

/** A wrong scan costs 1 HP; in the Mission 1 tutorial HP never drops below 1. */
export function scanWrong(state: GameState): GameState {
  const verona = veronaOf(state)
  return withVerona(state, { hp: Math.max(1, verona.hp - 1) })
}

export function clearMission(
  state: GameState,
  missionId: string,
  rewards: { xp: number; skill?: string; replyLetterId?: string },
): { state: GameState; toasts: ToastItem[]; levelUp: number | null } {
  const verona = veronaOf(state)
  if (verona.clearedMissions.includes(missionId)) return { state, toasts: [], levelUp: null }
  const beforeLevel = levelFromXp(state.xp).level
  let next = withVerona(state, {
    introDone: true,
    clearedMissions: [...verona.clearedMissions, missionId],
    currentMissionId: null,
    currentScreenId: null,
    hp: VERONA_START_HP,
  })
  next = addXp({ ...next, demo: 'play' }, rewards.xp, 'campaign')
  const toasts: ToastItem[] = [toast(`+${rewards.xp} XP`, 'Verona · Mission cleared', 'xp')]
  if (rewards.skill) {
    const granted = grantSkill(next, rewards.skill)
    next = granted.state
    toasts.push(...granted.toasts)
  }
  // The Juliet card unlocks through its { type: 'campaign' } rule (adds the usual card XP and Ink).
  const refreshed = refreshUnlocks(next)
  next = refreshed.state
  toasts.push(...refreshed.toasts.filter((item) => item.tone !== 'level'))
  // Aria's reply is shown in full on the clear screen, so it is filed as read (no reading count: no quotation).
  if (rewards.replyLetterId) next = markLetterRead(next, rewards.replyLetterId)
  const afterLevel = levelFromXp(next.xp).level
  const levelUp = afterLevel > beforeLevel ? afterLevel : null
  if (levelUp) toasts.push(toast(`Level ${levelUp}`, rankForLevel(levelUp).rankName, 'level'))
  return { state: next, toasts, levelUp }
}

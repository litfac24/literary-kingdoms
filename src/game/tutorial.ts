/**
 * The Verona tutorial: the first three screens of Mission 1 (Prologue, Master Aria, first letter).
 * They keep the ids of the old intro screens they replace, so saves and the Mailbox letter id stay valid.
 */
export const TUTORIAL_SCREENS = ['s2', 's4', 's5'] as const

/** Old intro screens that were merged away, mapped to the tutorial screen that now holds their text. */
const MERGED_INTRO_SCREENS: Record<string, string> = { s1: 's2', s3: 's4' }

/** A saved Verona screen id, moved onto the tutorial if it pointed at a merged intro screen. */
export function remapIntroScreen(screenId: string | null): string | null {
  return screenId ? (MERGED_INTRO_SCREENS[screenId] ?? screenId) : screenId
}

export function isTutorialScreen(screenId: string | null | undefined): boolean {
  return Boolean(screenId) && (TUTORIAL_SCREENS as readonly string[]).includes(screenId as string)
}

const HINTS_KEY = 'literary-kingdoms-hints'

/** Tutorial hints are shown once per browser; kept outside the save so the save format is unchanged. */
export function hintSeen(screenId: string): boolean {
  try {
    return (JSON.parse(localStorage.getItem(HINTS_KEY) ?? '[]') as string[]).includes(screenId)
  } catch {
    return false
  }
}

export function markHintSeen(screenId: string): void {
  try {
    const seen = JSON.parse(localStorage.getItem(HINTS_KEY) ?? '[]') as string[]
    if (!seen.includes(screenId)) localStorage.setItem(HINTS_KEY, JSON.stringify([...seen, screenId]))
  } catch {
    // Storage may be unavailable (private mode); the hint then shows again next time.
  }
}

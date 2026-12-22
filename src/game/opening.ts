/**
 * The opening sequence: the full version once per browser, a short version (door + letter) on
 * later visits, nothing on reloads within the same visit. `?opening=full|short|off` forces a mode.
 */
export type OpeningMode = 'full' | 'short'

const SEEN_KEY = 'literary-kingdoms-opening'
const SESSION_KEY = 'literary-kingdoms-opening-session'

export function openingModeForVisit(): OpeningMode | null {
  try {
    const forced = new URLSearchParams(window.location.search).get('opening')
    if (forced === 'off') return null
    if (forced === 'full' || forced === 'short') return forced
    if (window.sessionStorage.getItem(SESSION_KEY)) return null
    return window.localStorage.getItem(SEEN_KEY) ? 'short' : 'full'
  } catch {
    return null
  }
}

/** Called when the opening starts, so a reload in the same visit does not replay it. */
export function markOpeningShown(): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1')
    window.localStorage.setItem(SEEN_KEY, '1')
  } catch {
    // Storage may be unavailable (private mode); the opening may then show again.
  }
}

export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

/**
 * The opening sequence plays once per browser, the first time the game is opened.
 * After that the game opens straight on Home (Hyeri, 2026-12-22: keep it simple).
 * `?opening=on|off` forces it for testing.
 */
const SEEN_KEY = 'literary-kingdoms-opening'

export function shouldShowOpening(): boolean {
  try {
    const forced = new URLSearchParams(window.location.search).get('opening')
    if (forced === 'off') return false
    if (forced === 'on') return true
    return !window.localStorage.getItem(SEEN_KEY)
  } catch {
    return false
  }
}

/** Called when the opening starts, so it never plays again in this browser. */
export function markOpeningShown(): void {
  try {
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

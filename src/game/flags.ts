import type { ClubId } from '../types'

/**
 * Clubs are postponed (Hyeri, 2026-12-22). One switch hides every club feature:
 * the Clubs tab, the four club professors, club letters, "No Club yet", club
 * standings, Mentor's Shelf, club affinity and the Talking Quill sorting offer.
 * Saved club data is kept untouched (save version 1); flip this to bring clubs back.
 */
export const CLUBS_ENABLED = false

/**
 * Character cards wait for their art (Hyeri, 2026-12-22): none can be earned until
 * she brings them in. Saves that already hold one keep it (save version 1).
 * Author cards are not affected. Flip this to let character cards unlock again.
 */
export const CHARACTER_CARDS_ENABLED = false

/** Test controls (demo switcher, level and library previews) appear only with ?dev=1. */
export const DEV_MODE = (() => {
  try {
    return new URLSearchParams(window.location.search).get('dev') === '1'
  } catch {
    return false
  }
})()

/** The club the player sees. Null while clubs are switched off, whatever the save says. */
export function visibleClubId(clubId: ClubId | null | undefined): ClubId | null {
  return CLUBS_ENABLED ? (clubId ?? null) : null
}

import type { ClubId } from '../types'

/**
 * Clubs are postponed (Hyeri, 2026-12-22). One switch hides every club feature:
 * the Clubs tab, the four club professors, club letters, "No Club yet", club
 * standings, Mentor's Shelf, club affinity and the Talking Quill sorting offer.
 * Saved club data is kept untouched (save version 1); flip this to bring clubs back.
 */
export const CLUBS_ENABLED = false

/**
 * Trump cards (characters and authors) are on hold until Hyeri brings them in
 * (2026-12-22): none can be earned. Players can still browse every card and its
 * profile in My Cards. Saves that already hold a card keep it (save version 1).
 * Flip this to let cards unlock again.
 */
export const CARDS_ENABLED = false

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

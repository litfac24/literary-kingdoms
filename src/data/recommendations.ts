import type { ClubId } from '../types'

export interface MentorPick {
  bookId: string
  note: string
}

export const MENTOR_READINGS: Record<ClubId, MentorPick[]> = {
  loom: [
    {
      bookId: 'keats',
      note: 'Read Keats for the dark romance under the beautiful line. La Belle Dame sans Merci is a spell disguised as a song.',
    },
    {
      bookId: 'shelley',
      note: 'Shelley breaks the monument and the tyrant in the same breath. Ozymandias is a lesson in how power unravels.',
    },
    {
      bookId: 'frankenstein',
      note: 'Mary Shelley asks what happens when a maker refuses the creature he has woven. Integrative minds must face the whole design.',
    },
    {
      bookId: 'macbeth',
      note: 'Macbeth is the Loom’s tragedy of ambition: a prophecy, a rule broken, and a kingdom that cannot be unwoven.',
    },
  ],
  cipher: [
    {
      bookId: 'hamlet',
      note: 'Hamlet is a locked room of motives. Read twice, and the ghost’s charge becomes a problem of evidence.',
    },
    {
      bookId: 'poe',
      note: 'Poe hides the key in plain sight. Follow the narrator’s certainty until the analytic mind catches the tell.',
    },
    {
      bookId: 'macbeth',
      note: 'Watch how Macbeth’s language slips. The dagger is a clue, and the sleepwalking queen is the confession.',
    },
  ],
  echo: [
    {
      bookId: 'pride',
      note: 'Austen’s voices carry irony, pride, and second hearing. Listen for what Elizabeth does not say aloud.',
    },
    {
      bookId: 'aesop',
      note: 'Each fable is a small voice with a long echo. The moral is the note that remains after the animals leave.',
    },
    {
      bookId: 'sonnets',
      note: 'Shakespeare’s sonnets are instruments. Read them for cadence, address, and the feeling that survives translation.',
    },
  ],
  scales: [
    {
      bookId: 'miserables',
      note: 'Valjean’s mercy is a verdict. Hugo asks whether justice can be larger than the law that hunted him.',
    },
    {
      bookId: 'odyssey',
      note: 'The Odyssey weighs hospitality, cunning, and homecoming. Odysseus returns to set a crooked house in order.',
    },
    {
      bookId: 'quixote',
      note: 'The knight is ridiculous and necessary. Conviction without cruelty is the balance Sancho keeps asking for.',
    },
  ],
}

export function mentorPicks(clubId: ClubId | null): MentorPick[] {
  if (!clubId) return []
  return MENTOR_READINGS[clubId]
}

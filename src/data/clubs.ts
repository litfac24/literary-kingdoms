import type { ClubDef, ClubId } from '../types'

export const CLUBS: ClubDef[] = [
  {
    id: 'cipher',
    name: 'The Cipher Club',
    shortName: 'Cipher',
    professorId: 'prof-park',
    professorName: 'Prof. Park Huigok',
    specialty: 'Hypnotist',
    gift: 'Mind Reading',
    motto: 'High intelligence and analytic sight',
    traits: 'Readers who test every clue, keep a cool head, and love a locked meaning.',
    color: '#4ea3ff',
    colorSoft: '#9fd0ff',
  },
  {
    id: 'echo',
    name: 'The Silver Echo',
    shortName: 'Echo',
    professorId: 'prof-choi',
    professorName: 'Prof. Choi Inji',
    specialty: 'Shapeshifter',
    gift: 'Polymorph',
    motto: 'Sensory, intuitive, and superb communication',
    traits: 'Readers who hear the music of a line and carry voices from page to page.',
    color: '#b48cff',
    colorSoft: '#dcc8ff',
  },
  {
    id: 'scales',
    name: 'The Iron Scales',
    shortName: 'Scales',
    professorId: 'prof-jin',
    professorName: 'Prof. Jin Sarang',
    specialty: 'Battle Mage',
    gift: 'Spell Casting',
    motto: 'Strong will and belief in justice',
    traits: 'Readers who weigh a story for fairness and stand with the wronged.',
    color: '#ff7a45',
    colorSoft: '#ffc2a3',
  },
  {
    id: 'loom',
    name: 'The Obsidian Loom',
    shortName: 'Loom',
    professorId: 'prof-kim',
    professorName: 'Prof. Kim Yeongmun',
    specialty: 'Dark Wizard',
    gift: 'Python Snare',
    motto: 'Integrative thinking and willingness to break rules',
    traits: 'Readers who weave distant texts together and question the given pattern.',
    color: '#3dcc7a',
    colorSoft: '#9be7b8',
  },
]

export const CLUB_BY_ID: Record<ClubId, ClubDef> = Object.fromEntries(
  CLUBS.map((club) => [club.id, club]),
) as Record<ClubId, ClubDef>

export const SAMPLE_STANDINGS: {
  clubId: ClubId
  members: number
  avgLevel: number
  avgBooks: number
}[] = [
  { clubId: 'loom', members: 48, avgLevel: 14.2, avgBooks: 7.4 },
  { clubId: 'cipher', members: 52, avgLevel: 13.4, avgBooks: 7.1 },
  { clubId: 'echo', members: 45, avgLevel: 12.9, avgBooks: 6.8 },
  { clubId: 'scales', members: 41, avgLevel: 12.1, avgBooks: 6.3 },
]

import type { TextLayer } from '../game/mission'

export interface SkillDef {
  id: string
  en: string
  ko: string
  effect: string
  /** Where it is earned (spec section 6). */
  earned: string
  /** The Shakespeare line the skill comes from; played when the skill is tapped. */
  line: TextLayer
  /** Word stems highlighted in story text. */
  terms: string[]
}

export const SKILLS: SkillDef[] = [
  {
    id: 'examine',
    en: 'Examine',
    ko: '살펴보다',
    effect: 'Inspect objects and people closely',
    earned: 'Screen 8',
    line: {
      original: 'Examine other beauties.',
      modernEn: 'Look closely at other beautiful women.',
      ko: '다른 아름다운 이들을 살펴보게.',
      source: '1.1',
      speaker: 'Benvolio',
    },
    terms: ['examine', '살펴보'],
  },
  {
    id: 'masque',
    en: 'Masque',
    ko: '가면무도회',
    effect: 'Disguise at a party',
    earned: 'Screen 9',
    line: {
      original: "The feast is at the great rich Capulet's. Go, and compare her face with some that I shall show.",
      modernEn: "The party is at rich Capulet's house. Go, and compare her face with the others I'll show you.",
      ko: '잔치는 부유한 Capulet 댁에서 열린다네. 가서 그녀의 얼굴을 내가 보여 줄 다른 얼굴들과 견주어 보게.',
      source: '1.2 (adapted)',
      speaker: 'Benvolio',
    },
    terms: ['masque', '가면무도회'],
  },
  {
    id: 'torch',
    en: 'Torch',
    ko: '횃불',
    effect: 'Light up a dark hall; evolves into Examine Body',
    earned: 'Screen 10',
    line: {
      original: 'Give me a torch: I am not for this ambling;',
      modernEn: "Give me a torch to carry. I'm not in the mood to dance.",
      ko: '나에게 횃불을 주게. 나는 춤추고 다닐 기분이 아니야.',
      source: '1.4',
      speaker: 'Romeo',
    },
    terms: ['torch', '횃불'],
  },
  {
    id: 'examine-body',
    en: 'Examine Body',
    ko: '신체 관찰',
    effect: "See a being's true identity",
    earned: 'Screen 12',
    line: {
      original: 'O, she doth teach the torches to burn bright!',
      modernEn: 'She makes the torches burn brighter!',
      ko: '아, 그녀는 횃불에게 더 밝게 타오르는 법을 가르치는구나!',
      source: '1.5',
      speaker: 'Romeo',
    },
    terms: ['examine body', '신체 관찰'],
  },
  {
    id: 'pilgrim',
    en: 'Pilgrim',
    ko: '순례자',
    effect: 'Unlocks Mission 3 (shared sonnet), later build',
    earned: 'Mission 1 clear',
    // Not in the Mission 1 scenario; Juliet's first line to Romeo (1.5). Korean reviewed by Hyeri (Round 2).
    line: {
      original: 'Good pilgrim, you do wrong your hand too much,',
      modernEn: 'Good pilgrim, you are too hard on your own hand.',
      ko: '순례자님, 당신 손을 너무 탓하시네요.',
      source: '1.5',
      speaker: 'Juliet',
    },
    terms: ['pilgrim', '순례자'],
  },
]

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((skill) => [skill.id, skill])) as Record<string, SkillDef>

export const SKILL_TERMS = SKILLS.flatMap((skill) => skill.terms)

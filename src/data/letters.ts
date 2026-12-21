import type { ClubId, GameState, Helix, LetterKind, PersonKind, SpoilerTag, VeronaProgress } from '../types'
import { CARD_BY_ID } from './catalog'
import { CLUB_BY_ID } from './clubs'

export interface GlossWord {
  word: string
  gloss: string
}

export interface LetterChoice {
  id: string
  label: string
  detail?: string
}

export interface LetterQuote {
  text: string
  author: string
  work: string
}

export interface ResolvedLetter {
  id: string
  senderId: string
  senderName: string
  senderRole: string
  senderKind: PersonKind
  portrait?: string
  kind: LetterKind
  kindLabel: string
  hook: string
  readingTime: string
  spoiler: SpoilerTag
  xp: number
  body: string
  more?: string
  quote: LetterQuote
  glosses: GlossWord[]
  choices: LetterChoice[]
  prompt: string
  /** Campaign label shown on the letter, e.g. 'Verona'. */
  tag?: string
  campaignId?: string
  /** For kind 'mission': the mission screen holding the letter body (loaded lazily). */
  missionRef?: { missionId: string; screenId: string }
  /** A reply letter (e.g. Aria's answer after a clear): read-only, never asks for Accept. */
  replyOnly?: boolean
}

interface LetterTemplate {
  id: string
  senderId?: string
  professorLetter?: boolean
  kind: LetterKind
  hook: string
  spoiler: SpoilerTag
  xp: number
  body: string | ((clubId: ClubId) => string)
  more?: string | ((clubId: ClubId) => string)
  quote: LetterQuote | ((clubId: ClubId) => LetterQuote)
  glosses: GlossWord[] | ((clubId: ClubId) => GlossWord[])
  choices: LetterChoice[] | ((clubId: ClubId) => LetterChoice[])
  prompt: string
}

const KIND_LABEL: Record<LetterKind, string> = {
  translation: 'Translation Desk',
  opinion: 'What Do You Think?',
  episode: 'Episode',
  quote: 'Curated Quote',
  missing: 'Missing Word',
  mission: 'Mission Letter',
}

/**
 * Professor Aria is an independent sender: she is not a collectible card and is not
 * tied to a club, so her letters arrive even when clubId is null.
 */
export const ARIA = {
  id: 'prof-aria',
  name: 'Professor Aria',
  role: 'Master of Air, Wisdom and Justice · Verona',
  kind: 'professor' as PersonKind,
}

interface CampaignLetterDef {
  missionId: string
  screenId: string
  hook: string
  delivered: (verona: VeronaProgress) => boolean
  /** Aria's reply after a clear: no Accept, filed as read. */
  replyOnly?: boolean
}

/** Mission letters; bodies live in the mission JSON and load when the letter opens. */
const CAMPAIGN_LETTERS: CampaignLetterDef[] = [
  {
    missionId: 'verona-m1',
    screenId: 's5',
    hook: 'Verona · Mission 1: Meet Juliet',
    delivered: (verona) => verona.introDone || verona.clearedMissions.includes('verona-m1'),
  },
  {
    missionId: 'verona-m1',
    screenId: 's13',
    hook: 'Verona · Mission 1 cleared: a reply from Aria',
    delivered: (verona) => verona.clearedMissions.includes('verona-m1'),
    replyOnly: true,
  },
]

export function campaignLetters(state: Pick<GameState, 'campaigns'>): ResolvedLetter[] {
  const verona = state.campaigns?.verona
  if (!verona) return []
  return CAMPAIGN_LETTERS.filter((def) => def.delivered(verona))
    .map((def) => ({
      id: `${def.missionId}-${def.screenId}`,
      senderId: ARIA.id,
      senderName: ARIA.name,
      senderRole: ARIA.role,
      senderKind: ARIA.kind,
      kind: 'mission' as LetterKind,
      kindLabel: def.replyOnly ? 'Reply' : KIND_LABEL.mission,
      hook: def.hook,
      readingTime: '1 min',
      spoiler: 'No Spoilers' as SpoilerTag,
      xp: 0,
      body: '',
      quote: { text: '', author: '', work: '' },
      glosses: [],
      choices: def.replyOnly ? [] : [{ id: 'accept', label: 'Accept' }],
      prompt: '',
      tag: 'Verona',
      campaignId: 'verona',
      missionRef: { missionId: def.missionId, screenId: def.screenId },
      replyOnly: def.replyOnly,
    }))
    .reverse()
}

/** Campaign letters that are replies (read-only, no Accept). */
export function isReplyOnlyLetterId(letterId: string): boolean {
  return CAMPAIGN_LETTERS.some((def) => def.replyOnly && `${def.missionId}-${def.screenId}` === letterId)
}

export function isCampaignLetterId(letterId: string): boolean {
  return CAMPAIGN_LETTERS.some((def) => `${def.missionId}-${def.screenId}` === letterId)
}

/** Every letter the player can see: newest campaign letters first, then club and author letters. */
export function allLetters(state: Pick<GameState, 'clubId' | 'campaigns'>): ResolvedLetter[] {
  return [...campaignLetters(state), ...lettersForClub(state.clubId)]
}

const CLUB_QUOTES: Record<ClubId, LetterQuote> = {
  loom: {
    text: 'I am malicious because I am miserable.',
    author: 'Mary Shelley',
    work: 'Frankenstein',
  },
  cipher: {
    text: 'Quoth the Raven, “Nevermore.”',
    author: 'Edgar Allan Poe',
    work: 'The Raven',
  },
  echo: {
    text: 'Tell me, O Muse, of that ingenious hero who travelled far and wide after he had sacked the famous town of Troy.',
    author: 'Homer',
    work: 'The Odyssey, translated by Samuel Butler',
  },
  scales: {
    text: 'Jean Valjean, my brother, you no longer belong to evil, but to good.',
    author: 'Victor Hugo',
    work: 'Les Misérables, translated by Isabel F. Hapgood',
  },
}

const CLUB_GLOSSES: Record<ClubId, GlossWord[]> = {
  loom: [
    { word: 'malicious', gloss: '악의적인' },
    { word: 'miserable', gloss: '비참한' },
  ],
  cipher: [
    { word: 'Quoth', gloss: '말하였다 (옛말)' },
    { word: 'Nevermore', gloss: '다시는 결코' },
  ],
  echo: [
    { word: 'ingenious', gloss: '기지가 뛰어난' },
    { word: 'sacked', gloss: '약탈했다' },
  ],
  scales: [
    { word: 'belong', gloss: '속하다' },
    { word: 'evil', gloss: '악' },
  ],
}

function clubQuoteBody(clubId: ClubId): string {
  const club = CLUB_BY_ID[clubId]
  if (clubId === 'loom') {
    return `${club.professorName} 교수가 흑요석 베틀에서 편지를 보냅니다. 어두운 낭만주의는 만든 이가 자신이 만든 것을 외면할 때 무슨 일이 생기는지 묻습니다. 메리 셸리의 『프랑켄슈타인』, 퍼시 셸리의 무너진 왕, 셰익스피어의 맥베스가 그 물음 가까이에 있습니다. 맥베스는 예언을 듣고 범죄 쪽으로 걸어갑니다. 셸리의 오지만디아스는 이미 사막이 대답한 자랑을 남깁니다. 먼저 피조물 자신의 문장부터 읽으십시오. 그는 자신을 먼저 괴물이라 부르지 않습니다. 자신의 악의를 만든 비참함을 말합니다. 이름은 나중에, 달아난 사람이 붙입니다. 표시된 낱말을 누르면 한국어 뜻을 볼 수 있고, 원하면 상용구책에 저장할 수 있습니다. 그런 다음 이 문장이 무엇을 먼저 보라고 하는지 한 번 눌러 알려 주십시오.`
  }
  if (clubId === 'cipher') {
    return `${club.professorName} 교수가 암호 클럽에서 편지를 보냅니다. 미스터리는 같은 목소리가 되풀이되다가 그 반복이 판결이 되는 경우가 많습니다. 에드거 앨런 포의 까마귀는 절박한 물음마다 한 낱말로 답합니다. 새는 설명하지 않고 돌아옵니다. 화자는 잃은 레노어를, 이어서 안도를, 다시 훗날의 만남을 묻지만, 희망마다 같은 거절을 만납니다. 암호 클럽이 믿는 정독은 글이 두 번 이상 하는 일을 지켜보는 일입니다. 후렴을 읽고, 표시된 낱말을 누르면 한국어 뜻을 볼 수 있습니다. 그런 다음 되풀이되는 대답이 화자에게 무엇을 하는지, 그리고 돌아오는 한 낱말 안에 미스터리가 어떻게 사는지 알려 주십시오.`
  }
  if (clubId === 'echo') {
    return `${club.professorName} 교수가 은빛 메아리에서 편지를 보냅니다. 노래되던 시는 목소리를 청하며 시작합니다. 새뮤얼 버틀러의 퍼블릭 도메인 산문은 호메로스의 첫머리를 자랑이 아니라 무사에게 비는 말로 옮깁니다. 영웅은 항해가 이야기되기 전에 성품으로 불립니다. 그는 기지가 뛰어나고, 유명한 도시를 함락했습니다. 그다음에야 가수는 그가 얼마나 멀리 떠돌았는지 들려 달라고 합니다. 그 순서를 들으십시오. 떠돎의 이야기는 다른 누군가가 말해 달라는 청으로 시작됩니다. 문장을 읽고, 표시된 낱말을 누르면 한국어 뜻을 볼 수 있습니다. 그런 다음 긴 항해가 시작되기 전에 첫머리가 무엇을 들으라고 하는지 알려 주십시오.`
  }
  return `${club.professorName} 교수가 철의 저울에서 편지를 보냅니다. 『레 미제라블』의 정의는 장부보다 큽니다. 은식기를 훔친 뒤 헌병들이 장 발장을 데려오자, 미리엘 주교는 그를 풀어 주는 데서 멈추지 않습니다. 그는 촛대가 선물이었다고 말한 뒤, 발장을 형제라 부르고 그 영혼을 선한 편으로 이끕니다. 법은 사건을 닫을 수 있었습니다. 주교는 사람이 아직 무엇이 될 수 있는지를 묻는 다른 장부를 엽니다. 이자벨 햅굿의 번역으로 문장을 읽고, 표시된 낱말을 누르면 한국어 뜻을 볼 수 있습니다. 그런 다음 법이 이미 문 앞에 왔을 때 주교가 어떤 정의를 실천하는지 알려 주십시오.`
}

const TEMPLATES: LetterTemplate[] = [
  {
    id: 'letter-pride',
    professorLetter: true,
    kind: 'translation',
    hook: 'Which Korean rendering keeps Austen’s dry smile?',
    spoiler: 'Opening Ch.',
    xp: 35,
    body: '학자여, 제인 오스틴은 『오만과 편견』을 세상의 상식처럼 들리는 문장으로 엽니다. 이웃은 재산 있는 독신 남자라면 반드시 아내를 찾는다고 믿습니다. 오스틴은 그 믿음을 거창하고 공식적인 목소리로 말하게 하고, 방에 아무도 들어오기 전에 희극이 시작됩니다. 이 문장은 서술자 자신의 의견을 고백하지 않습니다. 이웃이 이미 정해진 진리처럼 여기는 말을 전할 뿐이며, 그 확신이 곧 농담입니다. 영어를 천천히 읽으십시오. 번역은 스스로 확신에 차 있어야 하고, 조금은 지나칠 만큼 확신해야 아이러니가 남습니다. 그런 다음 그녀의 건조한 재치를 지키는 한국어 번역을 고르십시오. 딱딱한 번역은 정확해도 농담을 잃을 수 있습니다. 매끄러운 번역은 친절해 보여도 아이러니를 충고로 바꿀 수 있습니다. 고르고 나면 세 번역을 나란히 놓겠습니다.',
    more: '첫 장은 서술자 자신이 혼인 시장을 믿는다고 말하지 않습니다. 유명한 문장은 이웃이 이미 정해진 진리처럼 여기는 말을 전합니다. 그래서 번역은 자신 있고, 조금은 지나칠 만큼 확신에 차 있어야 합니다.',
    quote: {
      text: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.',
      author: 'Jane Austen',
      work: 'Pride and Prejudice',
    },
    glosses: [
      { word: 'universally', gloss: '보편적으로' },
      { word: 'acknowledged', gloss: '인정된' },
      { word: 'fortune', gloss: '재산' },
      { word: 'want', gloss: '필요로 함, 원함' },
    ],
    prompt: '오스틴의 아이러니를 지키는 번역을 고르십시오.',
    choices: [
      {
        id: 'wit',
        label: 'Wit and irony',
        detail: '상당한 재산을 가진 독신 남자라면 반드시 아내를 원할 것이라는 말은, 누구나 인정하는 진리이다.',
      },
      {
        id: 'stiff',
        label: 'Stiff and literal',
        detail: '그것은 보편적으로 인정된 진실이다. 좋은 재산을 소유하고 있는 독신 남자는 아내가 필요한 상태에 있음에 틀림없다.',
      },
      {
        id: 'flat',
        label: 'Misses the irony',
        detail: '많은 재산을 가진 결혼하지 않은 남자는 좋은 아내를 얻어 행복한 가정을 꾸려야 한다는 것이 세상의 바른 도리이다.',
      },
    ],
  },
  {
    id: 'letter-philosophy',
    professorLetter: true,
    kind: 'translation',
    hook: 'Does “philosophy” mean 철학, or Horatio’s learning?',
    spoiler: 'Act I–III',
    xp: 35,
    body: '학자여, 유령이 말한 뒤 햄릿은 호레이쇼에게 세상이 학자의 체계보다 넓다고 말합니다. 이 행은 philosophy가 오늘날의 과목인 철학만을 뜻하는 것처럼 번역되곤 합니다. 이 장면에서 그 낱말은 배움, 자연철학, 설명할 수 있는 것을 설명하려는 훈련에 더 가깝습니다. dreamt of도 중요합니다. 햄릿은 호레이쇼가 논리 문제를 틀렸다고 말하지 않습니다. 호레이쇼의 학문이 눈앞에 선 것을 상상조차 하지 못했다고 말합니다. 호레이쇼는 방금 그 환영을 놀랍도록 이상하다고 했습니다. 햄릿은 그 낯섦을 학교 연습 문제로 줄이지 말고 맞아들이라고 답합니다. 호레이쇼의 philosophy의 한계와 dreamt라는 낱말을 함께 지키는 한국어 번역을 고르십시오. 좁은 현대적 풀이는 유령을 실패한 정리처럼 들리게 합니다.',
    more: '호레이쇼는 방금 환영이 놀랍도록 이상하다고 말했습니다. 햄릿은 그 낯섦을 손님처럼 맞아들이라고 답합니다. 이 문장은 공부를 반대하는 강의가 아니라, 확신에 대한 교정입니다.',
    quote: {
      text: 'There are more things in heaven and earth, Horatio, Than are dreamt of in your philosophy.',
      author: 'William Shakespeare',
      work: 'Hamlet, Act 1, Scene 5',
    },
    glosses: [
      { word: 'dreamt', gloss: '꿈꾼' },
      { word: 'philosophy', gloss: '학문, 자연철학; 좁은 뜻의 철학만이 아님' },
    ],
    prompt: 'philosophy와 dreamt of를 지키는 번역을 고르십시오.',
    choices: [
      {
        id: 'learning',
        label: 'Learning, not only 철학',
        detail: '호레이쇼, 하늘과 땅에는 그대의 학문이 꿈에도 그려 보지 못한 것들이 더 많이 있다네.',
      },
      {
        id: 'stiff',
        label: 'Stiff and literal',
        detail: '천국과 지구에는 더 많은 것들이 있다, 호레이쇼, 너의 철학 안에서 꿈꾸어진 것보다.',
      },
      {
        id: 'narrow',
        label: 'Narrow modern 철학',
        detail: '호레이쇼, 하늘과 땅에는 네 철학 이론이 논리적으로 설명하지 못하는 현상들이 더 있다.',
      },
    ],
  },
  {
    id: 'letter-club-quote',
    professorLetter: true,
    kind: 'quote',
    hook: 'Your professor sends a quotation chosen for your Club.',
    spoiler: 'No Spoilers',
    xp: 25,
    body: clubQuoteBody,
    quote: (clubId) => CLUB_QUOTES[clubId],
    glosses: (clubId) => CLUB_GLOSSES[clubId],
    prompt: '이 인용문은 무엇을 먼저 보라고 합니까?',
    choices: (clubId) => {
      if (clubId === 'loom') {
        return [
          { id: 'misery', label: '누가 그를 괴물이라 부르기 전에, 그는 먼저 비참함을 말합니다.' },
          { id: 'maker', label: '만든 이의 외면도 판단 안에 들어가야 합니다.' },
          { id: 'label', label: '말하는 이의 목소리가 이름표보다 중요합니다.' },
        ]
      }
      if (clubId === 'cipher') {
        return [
          { id: 'repeat', label: '되풀이되는 대답이 장면의 뜻이 됩니다.' },
          { id: 'refuse', label: '까마귀는 설명하기를 거절하고, 그 거절이 핵심입니다.' },
          { id: 'close', label: '돌아오는 한 낱말이 모든 절박한 물음을 닫을 수 있습니다.' },
        ]
      }
      if (clubId === 'echo') {
        return [
          { id: 'voice', label: '시는 다른 목소리에게 말해 달라고 청하며 시작합니다.' },
          { id: 'quality', label: '영웅은 항해보다 먼저 성품으로 불립니다.' },
          { id: 'appeal', label: '첫머리는 자랑이 아니라 청입니다.' },
        ]
      }
      return [
        { id: 'brother', label: '법이 끝나기 전에 주교는 발장을 형제라 부릅니다.' },
        { id: 'mercy', label: '여기서 자비는 훔친 은의 장부보다 큽니다.' },
        { id: 'become', label: '정의는 사람이 아직 무엇이 될 수 있는지를 묻습니다.' },
      ]
    },
  },
  {
    id: 'letter-shakespeare',
    senderId: 'shakespeare',
    kind: 'opinion',
    hook: 'Shakespeare asks what you make of Hamlet’s unresolved question.',
    spoiler: 'Act I–III',
    xp: 35,
    body: 'Scholar, I wrote a prince who stops in the middle of the play and asks whether it is better to endure or to act. The speech is famous, and readers still argue over it. I will not tell you what I “really meant.” I can tell you what I set down. Hamlet weighs suffering, action, death, and the dread of what dreams may come, and the play does not close the question for him. Later scenes continue, and the hesitation remains part of the tragedy. Some readers hear cowardice. Some hear thought. I left both readings room, and then I asked the prince to live with a choice he has not yet made. What do you think? Was the delay a failure, a form of conscience, or something the court cannot name?',
    more: 'I left the speech where a reader can return to it. Some hear cowardice. Some hear thought. The play gives both readings room, and then it asks the prince to live with the choice he has not yet made.',
    quote: {
      text: 'To be, or not to be, that is the question.',
      author: 'William Shakespeare',
      work: 'Hamlet, Act 3',
    },
    glosses: [
      { word: 'question', gloss: '물음, 문제' },
      { word: 'endure', gloss: '견디다' },
    ],
    prompt: 'What do you think Hamlet’s hesitation is?',
    choices: [
      { id: 'conscience', label: 'A form of conscience, not mere delay.' },
      { id: 'proof', label: 'He is waiting until the proof is certain.' },
      { id: 'failure', label: 'The delay is a failure the play judges.' },
    ],
  },
  {
    id: 'letter-hamlet',
    senderId: 'hamlet',
    kind: 'opinion',
    hook: 'Hamlet objects to being called merely indecisive.',
    spoiler: 'Act I–III',
    xp: 35,
    body: 'Scholar, everyone calls me indecisive, and even the man who wrote me smiles and leaves me hanging. I have a dead father, a crowned uncle, a mother newly married, and a court that watches every word. If I move too soon, I strike without proof. If I wait, they say I cannot act. You have heard the question I ask when I am alone. Now I ask you a harder one. When you judge my hesitation, are you judging a coward, a son, or a prince who refuses to become the crime he hates? Do not answer me with the easy word. The court has already used that word, and it costs them nothing. Write what you think. I will answer, and I will not pretend that every choice left to me was clean.',
    more: 'Ophelia is caught in the same court. I know readers argue about my words to her. I will not pretend those words were gentle. If you raise that charge, I will ask you to defend it.',
    quote: {
      text: 'The time is out of joint. O cursed spite, That ever I was born to set it right!',
      author: 'William Shakespeare',
      work: 'Hamlet, Act 1, Scene 5',
    },
    glosses: [
      { word: 'joint', gloss: '관절, 제자리' },
      { word: 'spite', gloss: '원한, 짓궂은 운명' },
    ],
    prompt: 'How do you judge Hamlet?',
    choices: [
      { id: 'conscience', label: 'Your hesitation was conscience.' },
      { id: 'ophelia', label: 'You were cruel to Ophelia.' },
      { id: 'trapped', label: 'The court left you almost no clean choice.' },
    ],
  },
  {
    id: 'letter-mary',
    senderId: 'mary-shelley',
    kind: 'opinion',
    hook: 'Mary Shelley asks who bears the deeper guilt.',
    spoiler: 'No Spoilers',
    xp: 35,
    body: 'Scholar, I will put the question plainly. Who bears the deeper guilt in my novel: Victor, who abandoned what he made, or the Creature, who chose vengeance? I will not settle it for you. I can give you the Creature’s own plea, spoken to the man who fled from him. He says he ought to have been an Adam, a first companion, and that he has instead been driven out like a fallen angel. Later he says misery made him a fiend. Victor calls him a monster and keeps his distance. The novel is told through letters and nested accounts, so a fair judgment has to hear more than one voice. Walton writes, Victor confesses, and the Creature speaks for himself. Read the line, then tell me where you place the heavier blame.',
    more: 'The novel is told through letters and nested accounts. Walton writes, Victor confesses, and the Creature speaks for himself. A fair judgment has to hear more than one of those voices.',
    quote: {
      text: 'I ought to be thy Adam; but I am rather the fallen angel, whom thou drivest from joy for no misdeed.',
      author: 'Mary Shelley',
      work: 'Frankenstein',
    },
    glosses: [
      { word: 'ought', gloss: '마땅히 ~해야 한다' },
      { word: 'drivest', gloss: '내쫓는다 (옛말)' },
      { word: 'misdeed', gloss: '악행' },
    ],
    prompt: 'Who bears the deeper guilt?',
    choices: [
      { id: 'victor', label: 'Victor, who abandoned what he made.' },
      { id: 'creature', label: 'The Creature, who chose vengeance.' },
      { id: 'both', label: 'Both, and the novel refuses a clean verdict.' },
    ],
  },
  {
    id: 'letter-keats',
    senderId: 'keats',
    kind: 'episode',
    hook: 'Keats recalls the December letter that named Negative Capability.',
    spoiler: 'No Spoilers',
    xp: 25,
    body: 'Scholar, in December 1817 I wrote to my brothers George and Tom after a walk with Brown and Dilke. We had been to the Christmas pantomime, and Dilke and I had a disquisition, not a dispute. Several things dovetailed in my mind, and I tried to name the quality that Shakespeare possessed so enormously. I called it Negative Capability. I meant the power to remain with uncertainty, mystery, and doubt, without an irritable reaching after fact and reason. I was thinking of a mind that can stay with half-knowledge instead of forcing every mystery shut. Coleridge, I wrote, could not remain content with half-knowledge. I am not asking you to stop thinking. I am asking whether a reader can stay with a question long enough for the poem to finish speaking.',
    more: 'The original letter does not survive in my own hand. The sentence comes down through a later transcript, and editors print it with small differences of punctuation. The phrase itself is steady: uncertainties, Mysteries, doubts.',
    quote: {
      text: 'I mean Negative Capability, that is when man is capable of being in uncertainties, Mysteries, doubts, without any irritable reaching after fact & reason',
      author: 'John Keats',
      work: 'Letter to George and Tom Keats, December 1817',
    },
    glosses: [
      { word: 'uncertainties', gloss: '불확실함' },
      { word: 'irritable', gloss: '조급하게 짜증 내는' },
      { word: 'reaching', gloss: '손을 뻗어 붙잡으려 함' },
    ],
    prompt: 'What will you do with a question the poem does not close?',
    choices: [
      { id: 'stay', label: 'Stay with the uncertainty a little longer.' },
      { id: 'name', label: 'Name what I do not yet understand.' },
      { id: 'return', label: 'Return to the line before I decide.' },
    ],
  },
  {
    id: 'letter-shelley',
    senderId: 'shelley',
    kind: 'missing',
    hook: 'One missing word decides the irony of Ozymandias.',
    spoiler: 'No Spoilers',
    xp: 30,
    body: 'Scholar, a traveller describes a shattered statue in the desert: two vast legs, a trunkless face, and a sneer of cold command. On the pedestal the king still boasts. I left one word for you to restore. The king meant the word as a command of awe. The desert answers him. Nothing beside remains, and the sands keep the last word. Choose carefully. A milder verb would soften the boast and spare the king his own sentence. A warning would turn the ruin into advice. The right verb lets the inscription condemn the speaker, because the works he names are already gone. Read the broken line, then restore the word I printed. The irony depends on that one choice of diction.',
    more: 'The sonnet was printed in The Examiner in 1818. The traveler, the sculptor, and the ruined face all survive the king’s claim. The last lines give the desert the final word.',
    quote: {
      text: 'My name is Ozymandias, King of Kings; Look on my Works, ye Mighty, and ____!',
      author: 'Percy Bysshe Shelley',
      work: 'Ozymandias',
    },
    glosses: [
      { word: 'shattered', gloss: '산산이 부서진' },
      { word: 'command', gloss: '명령, 위엄' },
      { word: 'Mighty', gloss: '강한 자들' },
    ],
    prompt: 'Which word completes Shelley’s line?',
    choices: [
      { id: 'despair', label: 'despair' },
      { id: 'beware', label: 'beware' },
      { id: 'forbear', label: 'forbear' },
      { id: 'repent', label: 'repent' },
    ],
  },
]

function pick<T>(value: T | ((clubId: ClubId) => T), clubId: ClubId): T {
  return typeof value === 'function' ? (value as (clubId: ClubId) => T)(clubId) : value
}

export function lettersForClub(clubId: ClubId | null): ResolvedLetter[] {
  return TEMPLATES.flatMap((template) => {
    if (template.professorLetter && !clubId) return []
    const club = clubId ? CLUB_BY_ID[clubId] : null
    const senderId = template.professorLetter ? club!.professorId : template.senderId!
    const card = CARD_BY_ID[senderId]
    return [
      {
        id: template.id,
        senderId,
        senderName: template.professorLetter ? club!.professorName : card.name,
        senderRole: template.professorLetter ? `${club!.name} · Club Mentor` : card.role,
        senderKind: card.kind,
        portrait: card.portrait,
        kind: template.kind,
        kindLabel: KIND_LABEL[template.kind],
        hook: template.hook,
        readingTime: '1 min',
        spoiler: template.spoiler,
        xp: template.xp,
        body: clubId ? pick(template.body, clubId) : (template.body as string),
        more: template.more ? (clubId ? pick(template.more, clubId) : (template.more as string)) : undefined,
        quote: clubId ? pick(template.quote, clubId) : (template.quote as LetterQuote),
        glosses: clubId ? pick(template.glosses, clubId) : (template.glosses as GlossWord[]),
        choices: clubId ? pick(template.choices, clubId) : (template.choices as LetterChoice[]),
        prompt: template.prompt,
      },
    ]
  })
}

export function letterById(letterId: string, clubId: ClubId | null): ResolvedLetter | null {
  return lettersForClub(clubId).find((letter) => letter.id === letterId) ?? null
}

export function unreadLetterCount(state: Pick<GameState, 'clubId' | 'campaigns' | 'letters'>) {
  return allLetters(state).filter((letter) => (state.letters[letter.id]?.status ?? 'unread') === 'unread').length
}

export function translationFeedback(letterId: string, choiceId: string): string {
  if (letterId === 'letter-pride') {
    if (choiceId === 'wit') {
      return '그렇습니다. “상당한 재산을 가진 독신 남자라면 반드시 아내를 원할 것이라는 말”은 이웃의 자신만만한 주장을 남기고, “누구나 인정하는 진리”는 오스틴의 공식적인 목소리가 농담을 선언하지 않은 채 미소 짓게 합니다. 딱딱한 번역 “보편적으로 인정된 진실”과 “필요한 상태에 있음에 틀림없다”는 뜻은 통하지만 생기가 없습니다. 세 번째 번역은 문장을 결혼에 대한 진지한 충고로 바꾸며, 바로 그 점이 오스틴이 비웃는 아이러니를 놓칩니다.'
    }
    if (choiceId === 'stiff') {
      return '이 번역은 따라갈 수는 있지만, 절을 풀어 놓은 기계의 말처럼 들립니다. “틀림없다”와 “필요한 상태”는 오스틴의 사회적 희극을 보고서로 납작하게 만듭니다. 더 나은 선택은 재산 있는 남자는 아내를 원해야 하며 모두가 그것을 안다는, 짐짓 엄숙한 주장을 남깁니다. 세 번째 선택은 더 약합니다. 오스틴이 내놓지 않은 도덕 교훈으로 아이러니를 바꾸기 때문입니다.'
    }
    return '이 번역은 농담을 놓칩니다. 오스틴은 재산 있는 남자에게 결혼하라고 권하지 않습니다. 결혼을 운명처럼 여기는 이웃의 목소리를 흉내 낼 뿐입니다. “바른 도리”와 “행복한 가정”은 문장을 친절하고 진지하게 만듭니다. 더 나은 번역은 건조한 주장을 남기고, 말하는 이들이 얼마나 확신하는지를 독자가 듣게 합니다.'
  }
  if (choiceId === 'learning') {
    return '그렇습니다. “학문”은 philosophy를 호레이쇼의 배움에 가깝게 남기고, “꿈에도 그려 보지 못한”은 dreamt of를 살립니다. 딱딱한 번역 “철학 안에서 꿈꾸어진”은 문법은 맞지만 차갑고, philosophy를 현대의 학교 과목처럼 들리게 합니다. 좁은 번역은 dreamt of를 “논리적으로 설명하지 못하는”으로 바꾸어, 유령을 호레이쇼의 학문이 상상하지 못한 경이가 아니라 이론의 문제로 만듭니다.'
  }
  if (choiceId === 'stiff') {
    return '뜻은 남지만 말 건넴이 사라집니다. “천국과 지구”와 “꿈꾸어진”은 말로 옮긴 번역투입니다. 햄릿은 학자인 호레이쇼에게 말하고 있습니다. “학문”과 “꿈에도 그려 보지 못한”이 우정과 호레이쇼의 philosophy의 한계를 함께 지킵니다.'
  }
  return '이 번역은 문장을 좁힙니다. 햄릿은 호레이쇼의 philosophy가 현상을 설명하지 못했다고 말하지 않습니다. 호레이쇼의 학문이 꿈에도 그려 보지 못한 것들이 있다고 말합니다. dreamt of를 논리적 설명으로 바꾸면 문장이 장면보다 작아집니다.'
}

export function followUpFor(letterId: string, choiceId: string, replyText: string, clubId: ClubId | null = null): string {
  const note = replyText.trim() ? ` 메모도 읽었습니다. “${replyText.trim()}”` : ''
  if (letterId === 'letter-pride' || letterId === 'letter-philosophy') {
    return translationFeedback(letterId, choiceId) + note
  }
  if (letterId === 'letter-club-quote') {
    if (clubId === 'loom') {
      return `좋습니다. 피조물의 문장은 나중에 붙은 이름보다 비참함을 먼저 들으라고 합니다. 『프랑켄슈타인』과 맥베스, 『오지만디아스』의 무너진 자랑으로 돌아갈 때도 그 순서를 지키십시오.${note}`
    }
    if (clubId === 'cipher') {
      return `좋습니다. 미스터리는 반복 속에 숨는 경우가 많습니다. 까마귀는 화자의 물음을 풀지 않습니다. 같은 대답이 돌아오고, 그 돌아옴이 판결이 됩니다.${note}`
    }
    if (clubId === 'echo') {
      return `좋습니다. 호메로스의 첫머리는 항해를 자랑하기 전에 목소리를 청합니다. 이야기가 영웅의 이름을 부르며 시작될 때마다 그 청함을 들으십시오.${note}`
    }
    return `좋습니다. 주교의 문장은 도둑을 풀어 주는 일보다 더 많은 일을 합니다. 장 발장을 형제라 부르고, 정의가 그를 무엇으로 만들 수 있는지 묻습니다.${note}`
  }
  if (letterId === 'letter-shakespeare') {
    if (choiceId === 'conscience') {
      return `You call the hesitation conscience. Then tell me why a conscience that sees so clearly still cannot finish the act. Readers have argued this for centuries, and I left the argument open.${note}`
    }
    if (choiceId === 'proof') {
      return `You say he waits for proof. The play does give him a test, and still the question returns. If proof were enough, why does the speech remain unfinished in the mind?${note}`
    }
    return `You judge the delay a failure. Then say what a successful Hamlet would have done in Act 3, and what that success would have cost the play. I wrote the hesitation down. I did not write your verdict.${note}`
  }
  if (letterId === 'letter-hamlet') {
    if (choiceId === 'ophelia') {
      return `You think I was cruel to Ophelia? Defend that when next you visit me. I will not hide behind the court’s commands, and I will not let you forget who was watching us both.${note}`
    }
    if (choiceId === 'conscience') {
      return `You call my hesitation conscience. Then do not also call me merely idle. A conscience can delay a prince and still leave the dead unquiet. Come and say that to my face.${note}`
    }
    return `You say the court trapped me. That may be true, and it is not an acquittal. A trapped man can still wound the people nearest him. We will speak of that when you visit.${note}`
  }
  if (letterId === 'letter-mary') {
    if (choiceId === 'victor') {
      return `You place the deeper guilt on Victor. Then answer the later deaths. Abandonment explains the wound. Does it excuse every revenge that follows?${note}`
    }
    if (choiceId === 'creature') {
      return `You place the deeper guilt on the Creature. Then read his plea again. If misery made him a fiend, who first refused him the companionship he asked for?${note}`
    }
    return `You refuse a clean verdict. That is the harder reading, and I will not reward it with comfort. Keep both accusations in view when you return to the glacier.${note}`
  }
  if (letterId === 'letter-keats') {
    return `Good. Negative Capability is not a refusal to think. It is the patience to remain with uncertainties, Mysteries, and doubts without an irritable reaching after fact and reason.${note}`
  }
  if (choiceId === 'despair') {
    return `그렇습니다. 셸리가 쓴 낱말은 “despair”입니다. 왕은 그 말을 경외의 명령으로 썼습니다. 나의 업적을 보고 압도되라는 뜻입니다. 사막은 같은 말을 허무로 바꿉니다. 곁에는 아무것도 남아 있지 않기 때문입니다. 그 이중 아이러니가 왕의 자랑을 조용히 무너뜨립니다.${note}`
  }
  return `셸리의 낱말은 “${choiceId}”가 아니라 “despair”입니다. 왕은 경외를 뜻했습니다. 폐허는 허무를 뜻합니다. 더 부드러운 동사는 자랑을 살려 줍니다. despair는 비문이 말하는 이를 심판하게 합니다.${note}`
}

export function mailboxContinuity(
  cardId: string,
  letters: Record<string, { status: string; replyId?: string }>,
  clubId: ClubId | null,
  verona?: VeronaProgress,
  helix?: Helix,
): string | null {
  if (cardId === 'juliet') return julietContinuity(verona, helix)
  const resolved = lettersForClub(clubId).filter((letter) => letter.senderId === cardId)
  const replied = resolved
    .map((letter) => ({ letter, progress: letters[letter.id] }))
    .filter((item) => item.progress?.status === 'replied')
  if (replied.length === 0) return null
  const latest = replied[replied.length - 1]
  const choice = latest.letter.choices.find((item) => item.id === latest.progress.replyId)
  const stance = (choice?.label ?? 'your reply').replace(/[.?!]+$/, '')
  if (cardId === 'hamlet') {
    return `I read your reply in the post—so you called my hesitation, or my conduct, “${stance}.”`
  }
  if (cardId === 'shakespeare') {
    return `Your letter came back to me. You wrote that Hamlet’s hesitation was this: “${stance}.”`
  }
  if (cardId.startsWith('prof-')) {
    if (latest.letter.kind === 'translation') {
      return `번역 책상에서 온 당신의 답이 아직 내 책상 위에 있습니다. 당신은 “${stance}”를 골랐습니다.`
    }
    return `인용문에 대한 당신의 답이 아직 나와 함께 있습니다. 당신은 “${stance}”라고 답했습니다.`
  }
  return `I read your reply in the post. You answered, “${stance}.”`
}

/** Juliet remembers how Romeo found her at the Capulet feast (one line per helix lean). */
function julietContinuity(verona?: VeronaProgress, helix?: Helix): string | null {
  if (!verona?.clearedMissions.includes('verona-m1')) return null
  const honor = helix?.honor ?? 50
  const defiance = helix?.defiance ?? 50
  if (honor > defiance) {
    return 'You found me with honest eyes, Romeo. Among all those masks, you looked for a living heart, not a pretty face.'
  }
  if (defiance > honor) {
    return 'You slipped into my father’s feast to find me, Romeo. Bold. I cannot tell yet whether to thank you or to warn you.'
  }
  return 'You found me among the masks, Romeo, not by my face but by my beating heart. I have not decided what that makes you.'
}

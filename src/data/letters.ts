import type { ClubId, LetterKind, PersonKind, SpoilerTag } from '../types'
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
    return `${club.professorName} writes from the Obsidian Loom. Dark Romanticism asks what happens when a maker refuses the thing he has made. Mary Shelley’s Frankenstein, Percy Bysshe Shelley’s ruined kings, and Shakespeare’s Macbeth all live near that question. Macbeth hears a prophecy and then walks toward the crime. Shelley’s Ozymandias leaves a boast in a desert that has already answered him. Begin, though, with the Creature’s own sentence. He does not call himself a monster first. He names the misery that made his malice. The label comes later, from the man who fled. Read the line, tap any marked word if you want its Korean gloss, and save the quotation if you want it in your Commonplace Book. Then tell me, in one tap, what the sentence asks you to notice.`
  }
  if (clubId === 'cipher') {
    return `${club.professorName} writes from the Cipher Club. A mystery is often a voice that repeats itself until the repetition becomes a verdict. Edgar Allan Poe’s raven answers every desperate question with one word. The bird does not explain. It returns. The speaker asks for the lost Lenore, then for relief, then for a future meeting, and each hope meets the same refusal. That is close reading of a kind the Cipher Club trusts: watch what a text does more than once. Read the refrain, tap a marked word if you want its Korean gloss, and save the quotation if you wish. Then tell me what the repeated answer does to the speaker, and why a mystery can live inside one returning word.`
  }
  if (clubId === 'echo') {
    return `${club.professorName} writes from the Silver Echo. A poem that was sung begins by asking for a voice. Samuel Butler’s public-domain prose gives Homer’s opening as an appeal to the Muse, not as a boast. The hero is named by a quality before the voyage is told: he is ingenious, and he has sacked a famous town. Only then does the singer ask to hear how far he travelled. Listen for that order. A story of wandering starts as a request that someone else speak. Read the line, tap a marked word if you want its Korean gloss, and save the quotation if you wish. Then tell me what the opening asks the listener to hear before the long voyage begins.`
  }
  return `${club.professorName} writes from the Iron Scales. Justice in Les Misérables is larger than a ledger. After the theft of the silver, the gendarmes bring Jean Valjean back, and Bishop Myriel does not merely release him. He says the candlesticks were a gift, then names Valjean brother and claims his soul for good. The law could have closed the case. The Bishop opens a different account, one that asks what a person may still become. Read the sentence in Isabel Hapgood’s translation, tap a marked word if you want its Korean gloss, and save the quotation if you wish. Then tell me what kind of justice the Bishop is practicing when the law has already arrived at the door.`
}

const TEMPLATES: LetterTemplate[] = [
  {
    id: 'letter-pride',
    professorLetter: true,
    kind: 'translation',
    hook: 'Which Korean rendering keeps Austen’s dry smile?',
    spoiler: 'Opening Ch.',
    xp: 35,
    body: 'Scholar, Jane Austen opens Pride and Prejudice with a sentence that pretends to be common wisdom. The neighborhood believes that a wealthy bachelor must be looking for a wife. Austen lets that belief speak in a grand, official voice, and the comedy begins before anyone has entered the room. The sentence does not confess the narrator’s own opinion. It reports what the neighborhood treats as settled truth, and that confidence is the joke. Read the English slowly. A translation must sound sure of itself, almost too sure, or the irony disappears. Then choose the Korean rendering that keeps her dry wit. A stiff translation can be accurate and still lose the joke. A smooth translation can sound kind and still turn irony into advice. When you have chosen, I will set the three versions side by side.',
    more: 'The first chapter never says that the narrator herself believes the marriage market. The famous sentence reports what the neighborhood treats as settled truth. That is why a translation must sound confident and slightly too sure of itself.',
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
    prompt: 'Choose the translation that keeps Austen’s irony.',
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
    body: 'Scholar, after the ghost has spoken, Hamlet tells Horatio that the world is larger than a scholar’s system. The line is often translated as if philosophy meant only the modern subject called 철학. In this scene the word is closer to learning, natural philosophy, the trained habit of explaining what can be explained. “Dreamt of” matters too. Hamlet is not saying that Horatio failed a logic problem. He is saying that Horatio’s learning has not even imagined the thing standing before them. Horatio has just called the vision wondrous strange. Hamlet answers that strangeness should be welcomed, not reduced to a school exercise. Choose the Korean rendering that keeps both pressures: the limit of Horatio’s philosophy, and the word dreamt. A narrow modern gloss will make the ghost sound like a failed theorem.',
    more: 'Horatio has just said the vision is wondrous strange. Hamlet answers that strangeness should be welcomed as a stranger. The sentence is a correction of certainty, not a lecture against study.',
    quote: {
      text: 'There are more things in heaven and earth, Horatio, Than are dreamt of in your philosophy.',
      author: 'William Shakespeare',
      work: 'Hamlet, Act 1, Scene 5',
    },
    glosses: [
      { word: 'dreamt', gloss: '꿈꾼' },
      { word: 'philosophy', gloss: '학문, 자연철학; 좁은 뜻의 철학만이 아님' },
    ],
    prompt: 'Choose the translation that keeps “philosophy” and “dreamt of.”',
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
    prompt: 'What does this quotation ask you to notice?',
    choices: (clubId) => {
      if (clubId === 'loom') {
        return [
          { id: 'misery', label: 'He names misery before anyone names him a monster.' },
          { id: 'maker', label: 'A maker’s neglect belongs inside the judgment.' },
          { id: 'label', label: 'The speaker’s own voice matters more than the label.' },
        ]
      }
      if (clubId === 'cipher') {
        return [
          { id: 'repeat', label: 'The repeated answer becomes the meaning of the scene.' },
          { id: 'refuse', label: 'The raven refuses to explain, and that refusal is the point.' },
          { id: 'close', label: 'One returned word can close every desperate question.' },
        ]
      }
      if (clubId === 'echo') {
        return [
          { id: 'voice', label: 'The poem begins by asking another voice to speak.' },
          { id: 'quality', label: 'The hero is named by his quality before the voyage.' },
          { id: 'appeal', label: 'The opening is an appeal, not a boast.' },
        ]
      }
      return [
        { id: 'brother', label: 'The Bishop names Valjean brother before the law can finish.' },
        { id: 'mercy', label: 'Mercy here is larger than a ledger of stolen silver.' },
        { id: 'become', label: 'Justice asks what a person may still become.' },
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

export function unreadLetterCount(state: { clubId: ClubId | null; letters: Record<string, { status: string }> }) {
  return lettersForClub(state.clubId).filter((letter) => (state.letters[letter.id]?.status ?? 'unread') === 'unread').length
}

export function translationFeedback(letterId: string, choiceId: string): string {
  if (letterId === 'letter-pride') {
    if (choiceId === 'wit') {
      return 'Yes. “상당한 재산을 가진 독신 남자라면 반드시 아내를 원할 것이라는 말” keeps the neighborhood’s confident claim, and “누구나 인정하는 진리” lets Austen’s official voice smile without announcing the joke. The stiff version, “보편적으로 인정된 진실” and “필요한 상태에 있음에 틀림없다,” is understandable and lifeless. The third version turns the sentence into sincere advice about marriage, which is exactly the irony Austen is mocking.'
    }
    if (choiceId === 'stiff') {
      return 'This rendering can be followed, but it sounds like a machine unpacking clauses. “틀림없다” and “필요한 상태” flatten Austen’s social comedy into a report. The stronger choice keeps the mock-solemn claim: a man of fortune must be in want of a wife, and everyone supposedly knows it. The third choice is weaker still, because it replaces irony with a moral lesson Austen never offers.'
    }
    return 'This version misses the joke. Austen is not advising wealthy men to marry. She is imitating a neighborhood that treats marriage as destiny. “바른 도리” and “행복한 가정” make the sentence kind and earnest. The better rendering keeps the dry claim and lets the reader hear how sure the speakers are.'
  }
  if (choiceId === 'learning') {
    return 'Yes. “학문” keeps philosophy close to Horatio’s learning, and “꿈에도 그려 보지 못한” keeps dreamt of. The stiff version, “철학 안에서 꿈꾸어진,” is grammatical and cold, and it leaves philosophy sounding like a modern school subject. The narrow version replaces dreamt of with “논리적으로 설명하지 못하는,” so the ghost becomes a problem of theory rather than a wonder Horatio’s learning has not imagined.'
  }
  if (choiceId === 'stiff') {
    return 'The sense survives, but the line loses its address. “천국과 지구” and “꿈꾸어진” sound translated rather than spoken. Hamlet is talking to Horatio, a scholar. “학문” and “꿈에도 그려 보지 못한” keep both the friendship and the limit of Horatio’s philosophy.'
  }
  return 'This version narrows the line. Hamlet does not say Horatio’s philosophy failed to explain a phenomenon. He says there are things Horatio’s learning has not dreamt of. Replacing dreamt of with logical explanation makes the sentence smaller than the scene.'
}

export function followUpFor(letterId: string, choiceId: string, replyText: string, clubId: ClubId | null = null): string {
  const note = replyText.trim() ? ` I have your note as well: “${replyText.trim()}”` : ''
  if (letterId === 'letter-pride' || letterId === 'letter-philosophy') {
    return translationFeedback(letterId, choiceId) + note
  }
  if (letterId === 'letter-club-quote') {
    if (clubId === 'loom') {
      return `Good. The Creature’s sentence asks you to hear misery before you accept the later label. Keep that order when you return to Frankenstein, Macbeth, or the ruined boast in Ozymandias.${note}`
    }
    if (clubId === 'cipher') {
      return `Good. A mystery often hides in repetition. The raven does not solve the speaker’s questions. It returns, and the return becomes the verdict.${note}`
    }
    if (clubId === 'echo') {
      return `Good. Homer’s opening asks for a voice before it boasts of a voyage. Listen for that appeal whenever a story begins by naming its hero.${note}`
    }
    return `Good. The Bishop’s sentence does more than release a thief. It names Jean Valjean brother and asks what justice can still make of him.${note}`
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
    return `Yes. Shelley wrote “despair.” The king meant the word as awe: look on my works and be overwhelmed. The desert turns the same word into futility, because nothing beside remains. That double irony is the poem’s quiet ruin of the boast.${note}`
  }
  return `Shelley’s word is “despair,” not “${choiceId}.” The king meant awe. The ruins mean futility. A softer verb would spare the boast. Despair lets the inscription condemn the speaker.${note}`
}

export function mailboxContinuity(
  cardId: string,
  letters: Record<string, { status: string; replyId?: string }>,
  clubId: ClubId | null,
): string | null {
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
      return `Your reply from the Translation Desk is still on my table. You chose “${stance}.”`
    }
    return `Your note on the quotation is still with me. You answered, “${stance}.”`
  }
  return `I read your reply in the post. You answered, “${stance}.”`
}

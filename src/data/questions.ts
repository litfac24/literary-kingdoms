import type { QuestionDef } from '../types'

export const QUESTIONS: QuestionDef[] = [
  {
    id: 'q01',
    prompt: 'Who wrote the line “To be, or not to be, that is the question”?',
    choices: ['Jane Austen', 'William Shakespeare', 'Homer', 'Victor Hugo'],
    answer: 1,
    topic: 'Hamlet',
  },
  {
    id: 'q02',
    prompt: 'Complete the line: “It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of…”',
    choices: ['a horse', 'a wife', 'a kingdom', 'a library'],
    answer: 1,
    topic: 'Pride and Prejudice',
  },
  {
    id: 'q03',
    prompt: 'In Don Quixote, what does the knight mistake for giants?',
    choices: ['Oak trees', 'Windmills', 'Castle towers', 'Ships'],
    answer: 1,
    topic: 'Don Quixote',
  },
  {
    id: 'q04',
    prompt: 'Match the line to its work: “Fair is foul, and foul is fair.”',
    choices: ['Hamlet', 'Macbeth', 'The Odyssey', 'Les Misérables'],
    answer: 1,
    topic: 'Macbeth',
  },
  {
    id: 'q05',
    prompt: 'Who is the author of The Odyssey?',
    choices: ['Virgil', 'Homer', 'Sophocles', 'Aesop'],
    answer: 1,
    topic: 'The Odyssey',
  },
  {
    id: 'q06',
    prompt: 'Jean Valjean is the central figure of which novel?',
    choices: ['Les Misérables', 'Pride and Prejudice', 'Don Quixote', 'Hamlet'],
    answer: 0,
    topic: 'Les Misérables',
  },
  {
    id: 'q07',
    prompt: 'Which fable teaches that “slow and steady wins the race”?',
    choices: ['The Fox and the Grapes', 'The Hare and the Tortoise', 'The Lion and the Mouse', 'The Ant and the Grasshopper'],
    answer: 1,
    topic: 'Aesop',
  },
  {
    id: 'q08',
    prompt: 'Complete: “The lady doth protest too much, …”',
    choices: ['I fear', 'methinks', 'my lord', 'indeed'],
    answer: 1,
    topic: 'Hamlet',
  },
  {
    id: 'q09',
    prompt: 'Who says “I could easily forgive his pride, if he had not mortified mine”?',
    choices: ['Jane Bennet', 'Elizabeth Bennet', 'Charlotte Lucas', 'Lady Catherine'],
    answer: 1,
    topic: 'Pride and Prejudice',
  },
  {
    id: 'q10',
    prompt: 'Sancho Panza is Don Quixote’s…',
    choices: ['brother', 'squire', 'rival knight', 'priest'],
    answer: 1,
    topic: 'Don Quixote',
  },
  {
    id: 'q11',
    prompt: 'Who murders King Duncan in Macbeth?',
    choices: ['Banquo', 'Macduff', 'Macbeth', 'Malcolm'],
    answer: 2,
    topic: 'Macbeth',
  },
  {
    id: 'q12',
    prompt: 'Odysseus is king of which island?',
    choices: ['Crete', 'Ithaca', 'Troy', 'Cyprus'],
    answer: 1,
    topic: 'The Odyssey',
  },
  {
    id: 'q13',
    prompt: 'Bishop Myriel gives Jean Valjean a second chance after Valjean steals…',
    choices: ['bread', 'silver', 'a horse', 'a letter'],
    answer: 1,
    topic: 'Les Misérables',
  },
  {
    id: 'q14',
    prompt: 'In Aesop, the fox who cannot reach the grapes decides they are…',
    choices: ['poisoned', 'sour', 'stolen', 'unripe gold'],
    answer: 1,
    topic: 'Aesop',
  },
  {
    id: 'q15',
    prompt: 'Who is Hamlet’s closest friend and confidant?',
    choices: ['Laertes', 'Horatio', 'Rosencrantz', 'Fortinbras'],
    answer: 1,
    topic: 'Hamlet',
  },
  {
    id: 'q16',
    prompt: 'Mr. Darcy first dismisses Elizabeth Bennet as…',
    choices: ['too proud', 'tolerable, but not handsome enough', 'a fortune hunter', 'uneducated'],
    answer: 1,
    topic: 'Pride and Prejudice',
  },
  {
    id: 'q17',
    prompt: 'Complete: “I know who I am, and I know too what I may be, if I …”',
    choices: ['dare', 'choose', 'fight', 'return'],
    answer: 1,
    topic: 'Don Quixote',
  },
  {
    id: 'q18',
    prompt: 'The three witches greet Macbeth with a prophecy that he will become…',
    choices: ['king hereafter', 'thane of Fife', 'lord of England', 'Duke of Albany'],
    answer: 0,
    topic: 'Macbeth',
  },
  {
    id: 'q19',
    prompt: 'In the Cyclops episode, Odysseus tells Polyphemus that his name is…',
    choices: ['Nobody', 'Noman’s son', 'Mentor', 'Eumaeus'],
    answer: 0,
    topic: 'The Odyssey',
  },
  {
    id: 'q20',
    prompt: 'Inspector Javert pursues Jean Valjean because he believes…',
    choices: ['a convict cannot truly change', 'Valjean stole a ship', 'the bishop was deceived', 'Cosette is a spy'],
    answer: 0,
    topic: 'Les Misérables',
  },
  {
    id: 'q21',
    prompt: 'Which Aesop fable shows a mouse freeing a lion from hunters’ nets?',
    choices: ['The Lion and the Mouse', 'The Town Mouse and the Country Mouse', 'The Wolf and the Crane', 'The Fox and the Crow'],
    answer: 0,
    topic: 'Aesop',
  },
  {
    id: 'q22',
    prompt: 'Polonius advises Laertes: “This above all: to thine own self be …”',
    choices: ['kind', 'true', 'silent', 'brave'],
    answer: 1,
    topic: 'Hamlet',
  },
  {
    id: 'q23',
    prompt: 'Pride and Prejudice was written by…',
    choices: ['Charlotte Brontë', 'Jane Austen', 'George Eliot', 'Mary Shelley'],
    answer: 1,
    topic: 'Pride and Prejudice',
  },
  {
    id: 'q24',
    prompt: 'Don Quixote’s horse is named…',
    choices: ['Rocinante', 'Bucephalus', 'Babieca', 'Marengo'],
    answer: 0,
    topic: 'Don Quixote',
  },
  {
    id: 'q25',
    prompt: 'Complete: “Out, damned spot! Out, I …”',
    choices: ['pray', 'say', 'beg', 'command'],
    answer: 1,
    topic: 'Macbeth',
  },
  {
    id: 'q26',
    prompt: 'Penelope holds off the suitors by…',
    choices: ['feigning illness', 'weaving and unweaving a shroud', 'fleeing to Sparta', 'hiding the bow'],
    answer: 1,
    topic: 'The Odyssey',
  },
  {
    id: 'q27',
    prompt: 'Cosette is raised for a time by the cruel innkeepers named…',
    choices: ['the Thénardiers', 'the Mariuses', 'the Valjeans', 'the Myriels'],
    answer: 0,
    topic: 'Les Misérables',
  },
  {
    id: 'q28',
    prompt: 'In “The Bundle of Sticks,” the father teaches his sons that…',
    choices: ['wealth is strength', 'united they stand, divided they fall', 'silence is wisdom', 'travel brings fortune'],
    answer: 1,
    topic: 'Aesop',
  },
  {
    id: 'q29',
    prompt: 'Hamlet stages a play to catch the conscience of…',
    choices: ['Gertrude', 'Claudius', 'Polonius', 'Ophelia'],
    answer: 1,
    topic: 'Hamlet',
  },
  {
    id: 'q30',
    prompt: 'The Bennet family lives at…',
    choices: ['Pemberley', 'Longbourn', 'Netherfield', 'Rosings'],
    answer: 1,
    topic: 'Pride and Prejudice',
  },
  {
    id: 'q31',
    prompt: 'Cervantes published the first part of Don Quixote in…',
    choices: ['1492', '1605', '1667', '1813'],
    answer: 1,
    topic: 'Don Quixote',
  },
  {
    id: 'q32',
    prompt: 'Lady Macbeth sleepwalks while trying to wash imaginary…',
    choices: ['ink', 'blood', 'tears', 'ashes'],
    answer: 1,
    topic: 'Macbeth',
  },
  {
    id: 'q33',
    prompt: 'The Odyssey begins with an appeal to the…',
    choices: ['king', 'Muse', 'sea', 'oracle'],
    answer: 1,
    topic: 'The Odyssey',
  },
  {
    id: 'q34',
    prompt: 'Victor Hugo’s Les Misérables is set largely in…',
    choices: ['Spain', 'France', 'England', 'Italy'],
    answer: 1,
    topic: 'Les Misérables',
  },
  {
    id: 'q35',
    prompt: 'The tortoise wins because the hare…',
    choices: ['loses the path', 'stops to sleep', 'is injured', 'refuses to race'],
    answer: 1,
    topic: 'Aesop',
  },
  {
    id: 'q36',
    prompt: 'Who is the ghost that appears to Hamlet on the battlements?',
    choices: ['Yorick', 'His father, the late king', 'Old Fortinbras', 'Polonius'],
    answer: 1,
    topic: 'Hamlet',
  },
  {
    id: 'q37',
    prompt: 'Elizabeth Bennet’s closest sister is…',
    choices: ['Lydia', 'Jane', 'Mary', 'Kitty'],
    answer: 1,
    topic: 'Pride and Prejudice',
  },
  {
    id: 'q38',
    prompt: 'Don Quixote takes a barber’s basin for the helmet of…',
    choices: ['Mambrino', 'Achilles', 'Roland', 'El Cid'],
    answer: 0,
    topic: 'Don Quixote',
  },
  {
    id: 'q39',
    prompt: 'Macbeth later sees the ghost of…',
    choices: ['Duncan only', 'Banquo', 'Macduff', 'the witches'],
    answer: 1,
    topic: 'Macbeth',
  },
  {
    id: 'q40',
    prompt: 'Odysseus’s faithful swineherd is named…',
    choices: ['Eumaeus', 'Telemachus', 'Mentor', 'Antinous'],
    answer: 0,
    topic: 'The Odyssey',
  },
  {
    id: 'q41',
    prompt: 'Valjean’s prison number, often used as his name, is…',
    choices: ['24601', '1789', '1815', '9430'],
    answer: 0,
    topic: 'Les Misérables',
  },
  {
    id: 'q42',
    prompt: 'Match the line: “Brevity is the soul of wit.”',
    choices: ['Macbeth', 'Hamlet', 'Pride and Prejudice', 'The Odyssey'],
    answer: 1,
    topic: 'Hamlet',
  },
  {
    id: 'q43',
    prompt: 'Who first rents Netherfield Park in Pride and Prejudice?',
    choices: ['Mr. Darcy', 'Mr. Bingley', 'Mr. Collins', 'Mr. Wickham'],
    answer: 1,
    topic: 'Pride and Prejudice',
  },
  {
    id: 'q44',
    prompt: 'Aesop’s fables are usually told with…',
    choices: ['gods as the only speakers', 'animals who reveal human habits', 'knights and dragons', 'courtroom trials'],
    answer: 1,
    topic: 'Aesop',
  },
  {
    id: 'q45',
    prompt: 'Complete: “Even the darkest night will end and the sun will …”',
    choices: ['set', 'rise', 'hide', 'burn'],
    answer: 1,
    topic: 'Les Misérables',
  },
  {
    id: 'q46',
    prompt: 'Who wrote “La Belle Dame sans Merci”?',
    choices: ['Percy Bysshe Shelley', 'John Keats', 'Lord Byron', 'William Wordsworth'],
    answer: 1,
    topic: 'John Keats',
  },
  {
    id: 'q47',
    prompt: 'Complete: “Beauty is truth, truth beauty, — that is all ye know on earth, and all ye …”',
    choices: ['need to know', 'can hope', 'shall see', 'must keep'],
    answer: 0,
    topic: 'John Keats',
  },
  {
    id: 'q48',
    prompt: 'In Keats’s ballad, the knight is left alone and…',
    choices: ['crowned in gold', 'palely loitering', 'sailing west', 'married at dawn'],
    answer: 1,
    topic: 'John Keats',
  },
  {
    id: 'q49',
    prompt: 'Who wrote the sonnet that begins “My name is Ozymandias, king of kings”?',
    choices: ['John Keats', 'Percy Bysshe Shelley', 'Mary Shelley', 'Edgar Allan Poe'],
    answer: 1,
    topic: 'Percy Bysshe Shelley',
  },
  {
    id: 'q50',
    prompt: 'Complete: “If Winter comes, can Spring be far …”',
    choices: ['away', 'behind', 'below', 'ahead'],
    answer: 1,
    topic: 'Percy Bysshe Shelley',
  },
  {
    id: 'q51',
    prompt: 'Prometheus Unbound is a lyrical drama by…',
    choices: ['Aeschylus only', 'Percy Bysshe Shelley', 'John Keats', 'Victor Hugo'],
    answer: 1,
    topic: 'Percy Bysshe Shelley',
  },
  {
    id: 'q52',
    prompt: 'Who wrote Frankenstein?',
    choices: ['Percy Bysshe Shelley', 'Mary Shelley', 'Bram Stoker', 'Ann Radcliffe'],
    answer: 1,
    topic: 'Frankenstein',
  },
  {
    id: 'q53',
    prompt: 'Victor Frankenstein’s creation says he ought to have been Victor’s…',
    choices: ['brother', 'Adam', 'servant', 'judge'],
    answer: 1,
    topic: 'Frankenstein',
  },
  {
    id: 'q54',
    prompt: 'Complete: “I was benevolent and good; misery made me a …”',
    choices: ['king', 'fiend', 'ghost', 'scholar'],
    answer: 1,
    topic: 'Frankenstein',
  },
  {
    id: 'q55',
    prompt: 'In Poe’s poem, the Raven answers with the word…',
    choices: ['Forever', 'Nevermore', 'Lenore', 'Farewell'],
    answer: 1,
    topic: 'Edgar Allan Poe',
  },
  {
    id: 'q56',
    prompt: 'The Tell-Tale Heart is narrated by someone who insists he is not…',
    choices: ['tired', 'mad', 'guilty of theft', 'a poet'],
    answer: 1,
    topic: 'Edgar Allan Poe',
  },
  {
    id: 'q57',
    prompt: 'Who wrote “The Fall of the House of Usher”?',
    choices: ['Nathaniel Hawthorne', 'Edgar Allan Poe', 'Washington Irving', 'Herman Melville'],
    answer: 1,
    topic: 'Edgar Allan Poe',
  },
  {
    id: 'q58',
    prompt: 'Complete: “Shall I compare thee to a summer’s …”',
    choices: ['night', 'day', 'rose', 'song'],
    answer: 1,
    topic: "Shakespeare's Sonnets",
  },
  {
    id: 'q59',
    prompt: 'Sonnet 116 begins “Let me not to the marriage of true minds admit …”',
    choices: ['impediments', 'witnesses', 'poetry', 'silence'],
    answer: 0,
    topic: "Shakespeare's Sonnets",
  },
  {
    id: 'q60',
    prompt: 'A Shakespearean sonnet usually contains how many lines?',
    choices: ['8', '12', '14', '16'],
    answer: 2,
    topic: "Shakespeare's Sonnets",
  },
]

export function shuffleQuestions(seed: number): QuestionDef[] {
  const items = [...QUESTIONS]
  let state = seed % 2147483647
  if (state <= 0) state += 2147483646
  for (let i = items.length - 1; i > 0; i -= 1) {
    state = (state * 16807) % 2147483647
    const j = state % (i + 1)
    const current = items[i]
    items[i] = items[j]
    items[j] = current
  }
  return items
}

export function examQuestionCount(exam: 'prelim' | 'midterm' | 'final'): number {
  if (exam === 'prelim') return 10
  if (exam === 'midterm') return 15
  return 20
}

export function examTimeLimit(exam: 'prelim' | 'midterm' | 'final', index: number): number | null {
  if (exam === 'prelim') return null
  if (index < 5) return 17
  if (index < 10) return 14
  return 12
}

export function examPassMark(exam: 'prelim' | 'midterm' | 'final'): number {
  if (exam === 'prelim') return 6
  if (exam === 'midterm') return 10
  return 14
}

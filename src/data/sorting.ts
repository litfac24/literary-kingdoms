import type { SortingQuestion } from '../types'

export const SORTING_QUESTIONS: SortingQuestion[] = [
  {
    id: 'q1',
    prompt: 'A sealed letter arrives with a riddle in the margin. What do you do first?',
    options: [
      { label: 'Break the riddle into clues and test each one.', clubId: 'cipher' },
      { label: 'Read it aloud and listen for the feeling under the words.', clubId: 'echo' },
      { label: 'Ask who is harmed if the letter is left unanswered.', clubId: 'scales' },
      { label: 'Look for the hidden pattern the writer hoped no one would notice.', clubId: 'loom' },
    ],
  },
  {
    id: 'q2',
    prompt: 'A famous line stays with you because…',
    options: [
      { label: 'Its logic is exact, like a key turning.', clubId: 'cipher' },
      { label: 'Its music lingers after the page is closed.', clubId: 'echo' },
      { label: 'It names a wrong that ought to be set right.', clubId: 'scales' },
      { label: 'It dares you to rewrite the rule it questions.', clubId: 'loom' },
    ],
  },
  {
    id: 'q3',
    prompt: 'In a seminar, you feel most alive when…',
    options: [
      { label: 'You catch the flaw in an argument no one else saw.', clubId: 'cipher' },
      { label: 'You help two readers finally hear each other.', clubId: 'echo' },
      { label: 'You defend a character the room judged too quickly.', clubId: 'scales' },
      { label: 'You connect distant texts into one design.', clubId: 'loom' },
    ],
  },
  {
    id: 'q4',
    prompt: 'Choose a motto for your reading life.',
    options: [
      { label: 'Look twice. The key is in the margin.', clubId: 'cipher' },
      { label: 'Every voice deserves an echo.', clubId: 'echo' },
      { label: 'Let the scales be even.', clubId: 'scales' },
      { label: 'Weave what others leave unwoven.', clubId: 'loom' },
    ],
  },
]

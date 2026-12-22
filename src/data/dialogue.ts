import type { ClubId } from '../types'
import { CLUBS_ENABLED } from '../game/flags'

export interface DialogueTopic {
  id: 'work' | 'line' | 'club' | 'exam'
  label: string
  reply: string
}

export interface CharacterDialogue {
  greeting: string
  clubNotes?: Partial<Record<ClubId, string>>
  topics: DialogueTopic[]
}

const CLUB_ADVICE: Record<ClubId, string> = {
  loom: 'The Obsidian Loom asks you to weave distant texts and question the given pattern. Read for the rule a book quietly breaks.',
  cipher: 'The Cipher Club rewards a second look. Keep the clue, test the motive, and do not trust the first confident voice.',
  echo: 'The Silver Echo listens for cadence and the feeling under the words. Read aloud when a line seems merely clever.',
  scales: 'The Iron Scales weighs a story for justice. Ask who is harmed, and whether mercy can be larger than the law.',
}

export const DIALOGUES: Record<string, CharacterDialogue> = {
  'prof-kim': {
    greeting: 'Welcome, scholar. The Loom is quiet tonight, which means a pattern is waiting to be noticed. Sit, and tell me what you have been reading.',
    clubNotes: {
      loom: 'You wear the Loom’s green. Good. Integrative minds do not stop at one book’s border.',
      cipher: 'A Cipher scholar at the Loom? Bring your evidence. I will ask what the pattern is hiding.',
      echo: 'An Echo voice can hear what a rule leaves unsaid. Speak plainly, and I will listen.',
      scales: 'Justice and rule-breaking are uneasy companions. Tell me which law you would rewrite, and why.',
    },
    topics: [
      { id: 'work', label: 'Ask about your specialty', reply: 'Python Snare is not cruelty. It is the art of holding a contradiction still long enough to see both threads. Dark fantasy and Romantic poetry teach that same patience.' },
      { id: 'line', label: 'Hear a famous line', reply: '“A thing of beauty is a joy for ever.” Keats begins Endymion there. Beauty, he says, does not vanish when the hour ends. That is a Loom lesson: keep looking after the first pattern fades.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Whatever club chose you, do not worship the given rule. Ask which texts belong together even when the syllabus keeps them apart.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'If the hall asks who wrote “La Belle Dame sans Merci,” the answer is John Keats, not Shelley. And Frankenstein is Mary Shelley’s novel, not her husband’s poem.' },
    ],
  },
  'prof-park': {
    greeting: 'Come closer. I can hear the question you have not asked yet. The Cipher Club prefers evidence to noise.',
    clubNotes: {
      cipher: 'You are one of mine. Look twice. The key is usually in the margin.',
      loom: 'A Loom reader sees patterns. I ask whether the pattern is a clue or a disguise.',
      echo: 'You hear voices well. In my hall, listen for the narrator who protests too much.',
      scales: 'A just reading still needs proof. Bring me the motive, not only the verdict.',
    },
    topics: [
      { id: 'work', label: 'Ask about your specialty', reply: 'Mind Reading is attention, not magic. Hamlet, Poe, and Macbeth all hide a tell in the language. Find the slip, and the locked room opens.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Though this be madness, yet there is method in’t.” Polonius says it of Hamlet. The analytic reader hears method even when the court hears only madness.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Do not race to the answer. Write the clue, the contradiction, and the person who benefits. Then choose.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: '“To be, or not to be” is Hamlet’s line, and Shakespeare wrote it. In Poe’s poem, the Raven answers with one word: Nevermore.' },
    ],
  },
  'prof-choi': {
    greeting: 'There you are. Every voice deserves an echo, including the one you almost swallowed. Speak, and I will answer in kind.',
    clubNotes: {
      echo: 'Silver Echo, you already know: listen for what Elizabeth does not say aloud.',
      cipher: 'Analysis is welcome here, if it leaves room for tone. A correct reading can still miss the music.',
      loom: 'You weave texts. I ask you to hear the voice that survives the weaving.',
      scales: 'Conviction has a sound. So does cruelty. Learn to tell them apart by ear.',
    },
    topics: [
      { id: 'work', label: 'Ask about your specialty', reply: 'Polymorph is communication under another shape. Austen’s irony, Aesop’s animals, and Shakespeare’s sonnets are all performances of feeling.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Shall I compare thee to a summer’s day?” Sonnet 18 asks, then answers that the beloved is lovelier and more temperate. The turn is the music.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Read one passage twice: once for plot, once for voice. The second hearing is where character lives.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'A Shakespearean sonnet usually has 14 lines. Sonnet 116 begins, “Let me not to the marriage of true minds admit impediments.”' },
    ],
  },
  'prof-jin': {
    greeting: 'Stand easy, scholar. The Scales do not ask you to be gentle with injustice. They ask you to be exact.',
    clubNotes: {
      scales: 'Iron Scales, keep the balance even. Mercy without courage is only delay.',
      cipher: 'Proof matters. So does the person the proof is used against.',
      echo: 'A just cause still needs a voice that can be heard.',
      loom: 'Break a rule if the rule is the injury. Then be ready to answer for the break.',
    },
    topics: [
      { id: 'work', label: 'Ask about your specialty', reply: 'Spell Casting, in my hall, is will made visible. Les Misérables, the Odyssey, and Don Quixote are epics of people who refuse to abandon a conviction.' },
      { id: 'line', label: 'Hear a famous line', reply: '“He who opens a school door, closes a prison.” Hugo binds education to justice. A society that teaches is already choosing mercy.' },
      { id: 'club', label: 'Advice for my Club', reply: 'When a story asks you to choose, ask who pays for the comfortable answer. Then stand with the one who cannot buy a kinder ending.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'Jean Valjean is the central figure of Les Misérables. In Don Quixote, the knight mistakes windmills for giants.' },
    ],
  },
  shakespeare: {
    greeting: 'Well met. The stage is a small kingdom, and every scholar who enters it becomes, for a moment, a player.',
    clubNotes: {
      echo: 'You belong to the Echo. Then hear the cadence before you praise the plot.',
      cipher: 'Elsinore rewards the watcher. Mark who speaks, and who is being watched.',
      loom: 'My plays break the unities when the feeling requires it. You may do the same with a careful reading.',
      scales: 'Macbeth is a crown bought with a murder. Weigh the ambition, then the cost.',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'Hamlet is a tragedy of delay and conscience. Macbeth is a tragedy of ambition that hears a prophecy and then forces it true. The sonnets keep a third music: fourteen lines, and a turn.' },
      { id: 'line', label: 'Hear a famous line', reply: '“To be, or not to be, that is the question.” Hamlet speaks it in Act 3. The question is not a riddle for the court. It is a mind deciding whether to endure.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Play the line before you explain it. If the speech cannot be spoken, the interpretation is probably too clever.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I wrote both Hamlet and Macbeth. “Fair is foul, and foul is fair” belongs to Macbeth, spoken by the witches, not to Hamlet.' },
    ],
  },
  homer: {
    greeting: 'Sing, or listen. The road home is long, and a guest is owed a story before a question.',
    clubNotes: {
      scales: 'Hospitality is a law in my poem. The Scales would recognize it.',
      cipher: 'Odysseus survives by craft. Watch the name he gives the Cyclops.',
      echo: 'The poem was sung. Hear the epithet before you summarize the voyage.',
      loom: 'Many tales are woven into one homecoming. Follow the thread back to Ithaca.',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'The Odyssey follows Odysseus after Troy: storms, the Cyclops, Circe, the dead, and a house full of suitors. Cunning gets him home. Loyalty keeps the house worth returning to.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Tell me, O muse, of that ingenious hero who travelled far and wide.” The poem begins by asking the Muse for a man of many turns, not merely a warrior.' },
      { id: 'club', label: 'Advice for my Club', reply: 'On a long reading, keep two questions: who offers shelter, and who breaks the guest-law. The plot turns on those doors.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'The Odyssey is attributed to Homer, not Virgil. Odysseus is the king of Ithaca, husband of Penelope.' },
    ],
  },
  poe: {
    greeting: 'You found the chamber. Good. Sit where the fire still gives a little light, and do not mind the tapping.',
    clubNotes: {
      cipher: 'A Cipher reader is welcome. Watch the narrator who insists he is calm.',
      loom: 'My tales look like nightmares. They are also mechanisms. Take them apart.',
      echo: 'Listen to the refrain. Nevermore is a sound before it is a meaning.',
      scales: 'Guilt is a kind of justice that arrives without a judge. My narrators learn that too late.',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'The Raven is a poem of grief that becomes a verdict. The Tell-Tale Heart is a confession disguised as a boast. The Purloined Letter hides a secret by leaving it in plain sight.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Quoth the Raven, ‘Nevermore.’” The bird answers every desperate question with the same word. The refrain becomes the verdict the speaker cannot escape.' },
      { id: 'club', label: 'Advice for my Club', reply: 'When a narrator says he is not mad, write down the sentence. Certainty is often the tell.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'The Tell-Tale Heart is narrated by someone who insists he is not mad. I also wrote “The Fall of the House of Usher.”' },
    ],
  },
  keats: {
    greeting: 'Come in out of the cold hill. There is room here for beauty, and for the ache that follows it.',
    clubNotes: {
      loom: 'The Loom understands dark romance. La Belle Dame is a spell disguised as a song.',
      echo: 'Read the ode aloud. The unheard melody is the one that lasts.',
      cipher: 'Do not solve the urn too quickly. Negative capability means staying with the uncertainty.',
      scales: 'Beauty is not justice, but a poem can still tell the truth about loss.',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'The odes — Urn, Nightingale, Autumn — hold a moment that cannot last. La Belle Dame sans Merci is the darker romance: a knight meets a faery lady and wakes alone, palely loitering.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Beauty is truth, truth beauty, — that is all ye know on earth, and all ye need to know.” The Grecian Urn offers that sentence. Whether the urn is wise or only beautiful is the reader’s question.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Stay with the image. A nightingale, an urn, a cold hillside. Meaning arrives after the music, not before it.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I wrote “La Belle Dame sans Merci.” In that ballad the knight is left alone and palely loitering. The urn’s line ends, “all ye need to know.”' },
    ],
  },
  austen: {
    greeting: 'You are very welcome. I promise not to marry you off before tea, though I may observe you rather closely.',
    clubNotes: {
      echo: 'An Echo scholar will hear the irony. Most of my jokes are said politely.',
      cipher: 'Watch who misreads whom. Pride and Prejudice is a comedy of bad evidence.',
      scales: 'Elizabeth refuses to be frightened at the will of others. That is a kind of justice.',
      loom: 'The novel’s pattern is a first impression revised. Do not stop at chapter one.',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'Pride and Prejudice follows Elizabeth Bennet and Mr. Darcy from a bad first impression to a harder, truer judgment. The comedy is social. The education is moral.' },
      { id: 'line', label: 'Hear a famous line', reply: '“It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.” The sentence sounds like common sense. It is the neighborhood speaking, not the narrator’s last word.' },
      { id: 'club', label: 'Advice for my Club', reply: 'When a character is certain, ask what they have refused to notice. Darcy and Elizabeth both begin by being sure.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'Mr. Bingley, not Darcy, first rents Netherfield Park. The opening line ends with a single man in want of a wife.' },
    ],
  },
  cervantes: {
    greeting: 'A reader at my door. Excellent. Half the trouble in La Mancha began with too many books, and I would not have it otherwise.',
    clubNotes: {
      scales: 'My knight is ridiculous and necessary. Conviction without cruelty is the balance Sancho keeps asking for.',
      loom: 'Don Quixote reads the world as a romance. Your club knows how dangerous and generous that can be.',
      cipher: 'Sancho sees windmills. The knight sees giants. Both readings are evidence.',
      echo: 'Listen to Sancho’s proverbs. The plain voice often tells the truth the quest forgets.',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'Don Quixote is a gentleman who reads chivalric romances until he rides out to make the world match them. The comedy is sharp. The tenderness is real.' },
      { id: 'line', label: 'Hear a famous line', reply: '“The truth may be stretched thin, but it never breaks, and it always surfaces above lies, as oil floats on water.” The novel knows the difference between a story and a lie.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Love the books, and still look at the windmill. Imagination is a gift when it does not require everyone else to bleed for it.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'Don Quixote mistakes windmills for giants. Sancho is the squire who tries to keep the quest attached to supper and sense.' },
    ],
  },
  hugo: {
    greeting: 'Enter. A book can be a barricade, a school door, or a hand held out to the person the law has already named.',
    clubNotes: {
      scales: 'You are of the Scales. Then remember: Valjean’s mercy is a verdict larger than Javert’s ledger.',
      echo: 'The poor still have a claim on the page. Not being heard is no reason for silence.',
      cipher: 'Javert believes a convict cannot change. The novel is the evidence against him.',
      loom: 'Private love and public justice become the same street at the barricade. Weave them.',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'Les Misérables follows Jean Valjean after prison, through the bishop’s mercy, Cosette’s childhood, and a Paris rising. The novel asks whether a person can be remade, and what a society owes the miserable.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Even the darkest night will end and the sun will rise.” After the sewers and the barricade, the book leaves that consolation. It is earned, not decorative.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Do not confuse the law with justice. Javert is lawful and still wrong. Valjean is hunted and still capable of mercy.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'The line to complete is “Even the darkest night will end and the sun will rise.” Jean Valjean belongs to Les Misérables.' },
    ],
  },
  aesop: {
    greeting: 'Sit, friend. A short tale can carry a long lesson, if you do not hurry past the animals.',
    clubNotes: {
      echo: 'Each fable is a small voice with a long echo. The moral is the note that remains.',
      cipher: 'A fable is a locked box with a simple key. Find the habit the animal reveals.',
      scales: 'The lion and the mouse teach that the small may yet save the strong.',
      loom: 'Many little stories make one pattern: pride, patience, union.',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'My fables use beasts to show human habits. The Hare and the Tortoise, the Fox and the Grapes, the Lion and the Mouse — short roads to a moral you can carry.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Slow and steady wins the race.” The tortoise does not mock the hare. He simply does not stop. That is the whole of the lesson.' },
      { id: 'club', label: 'Advice for my Club', reply: 'After the story, say the moral in one sentence. If you cannot, you have enjoyed the animals and missed the fable.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: '“Slow and steady wins the race” comes from The Hare and the Tortoise. My fables usually use animals who reveal human habits.' },
    ],
  },
  'mary-shelley': {
    greeting: 'You came in from the ice, or from a warm room that only pretends to be safe. Either way, sit. I have a story about a maker.',
    clubNotes: {
      loom: 'The Loom should face the whole design. Victor refuses the creature he has woven.',
      cipher: 'Read the frames: Walton’s letters, Victor’s tale, the creature’s own account. Each narrator is evidence.',
      echo: 'The creature learns language and then asks to be heard. Listen before you name him monster.',
      scales: 'Abandonment is an injustice. The novel will not let the maker keep a clean conscience.',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'Frankenstein begins with Walton’s polar letters and becomes Victor’s confession. He animates a creature, flees, and is pursued by the being he refused to companion.' },
      { id: 'line', label: 'Hear a famous line', reply: '“I was benevolent and good; misery made me a fiend.” The creature says this to Victor. The novel insists that abandonment has a moral cost.' },
      { id: 'club', label: 'Advice for my Club', reply: 'When a maker calls his work a monster, ask what care was refused. Knowledge without responsibility is the danger, not curiosity itself.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I wrote Frankenstein, not Percy Shelley. The creature says he ought to have been Victor’s Adam. The line to complete is “misery made me a fiend.”' },
    ],
  },
  shelley: {
    greeting: 'Look on the ruin, if you like. I am more interested in what the boast forgot: the sand, the wind, and the people a throne forgets.',
    clubNotes: {
      loom: 'Ozymandias is a lesson in how power unravels. Your club already questions the given monument.',
      scales: 'To defy Power that seems omnipotent is a moral act, not only a poetic one.',
      cipher: 'Read the pedestal. The inscription is evidence against the empire that carved it.',
      echo: 'The West Wind is a voice. Hear the question at the end: can Spring be far behind?',
    },
    topics: [
      { id: 'work', label: 'Ask about your signature work', reply: 'Ozymandias is a shattered statue and a boast that outlived its empire. Prometheus Unbound is a lyrical drama in which the Titan suffers, forgives, and refuses Jupiter’s tyranny.' },
      { id: 'line', label: 'Hear a famous line', reply: '“My name is Ozymandias, king of kings: Look on my works, ye Mighty, and despair!” Nothing beside remains. The desert answers the boast.' },
      { id: 'club', label: 'Advice for my Club', reply: 'When a power calls itself eternal, look for the ruin already underway. Hope, I wrote, can create from its own wreck the thing it contemplates.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I wrote the sonnet that begins “My name is Ozymandias, king of kings.” “If Winter comes, can Spring be far behind?” closes Ode to the West Wind. Prometheus Unbound is my lyrical drama.' },
    ],
  },
  hamlet: {
    greeting: 'You have found me between the play and the question. Speak. I am better at asking than at finishing.',
    topics: [
      { id: 'work', label: 'Ask about your story', reply: 'My father is dead, my uncle wears the crown, and the ghost demands remembrance. Elsinore is a court of spies. I answer with delay, a play, and a question I cannot set down.' },
      { id: 'line', label: 'Hear a famous line', reply: '“To be, or not to be, that is the question.” I speak it in Act 3. Whether to suffer or to act is not a school exercise. It is the night I am living.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Do not trust the first performance. The mousetrap works because a guilty king cannot watch his crime calmly. Watch the watcher.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: '“To be, or not to be” is my line, written by Shakespeare. The play within the play is meant to catch the conscience of the king — Claudius.' },
    ],
  },
  macbeth: {
    greeting: 'The night is thick. If you have come to hear a prophecy, know that I have already heard mine, and I have not slept well since.',
    topics: [
      { id: 'work', label: 'Ask about your story', reply: 'The witches hail me thane and king hereafter. The first titles come true. After Duncan’s murder, the crown is mine and sleep is not. Birnam Wood is already moving.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Is this a dagger which I see before me, the handle toward my hand?” I know it is a vision, and still I follow it. Ambition can make a picture feel like a command.' },
      { id: 'club', label: 'Advice for my Club', reply: 'A prophecy is not a permission. If a story offers you a crown, ask what deed stands between you and the chair.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'My play opens with the witches: “Fair is foul, and foul is fair.” Lady Macbeth later walks in her sleep, crying “Out, damned spot!”' },
    ],
  },
  odysseus: {
    greeting: 'A guest on Ithaca, or on the road. Either way, I have been farther, and I still prefer a true name to a boast.',
    topics: [
      { id: 'work', label: 'Ask about your story', reply: 'After Troy I wander: the Cyclops, Circe, the dead, Calypso, and a raft. Home is Ithaca, Penelope, and a hall of suitors who must be answered.' },
      { id: 'line', label: 'Hear a famous line', reply: '“I am Odysseus, son of Laertes, known to the world for every kind of craft.” I say it in Book 9, after the Cyclops. The name is a risk. It is also the truth.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Cunning is useful. So is knowing when to hide your name. Tell the Cyclops you are Nobody only while the escape still needs the lie.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I am the hero of Homer’s Odyssey, king of Ithaca. The poem begins by asking the Muse for the man of many turns.' },
    ],
  },
  quixote: {
    greeting: 'Well met, gentle reader. If you see a castle where others see an inn, you may yet understand me.',
    topics: [
      { id: 'work', label: 'Ask about your story', reply: 'I read books of chivalry until the road itself became a romance. I named myself Don Quixote, took Sancho as squire, and rode out to set wrongs right. The windmills disagreed.' },
      { id: 'line', label: 'Hear a famous line', reply: '“I know who I am, and I know too what I may be, if I choose.” I say this when others mock the name. Identity, for me, is a vow, not only a birth.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Keep a noble aim, and keep a friend who will tell you when the giant is a mill. Courage without a witness becomes only bruises.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I mistake windmills for giants. Cervantes wrote my history. Sancho is the squire who warns me what the shapes ahead really are.' },
    ],
  },
  ophelia: {
    greeting: 'You are kind to visit. Elsinore is full of instructions. I have been trying to remember which ones were love, and which were obedience.',
    topics: [
      { id: 'work', label: 'Ask about your story', reply: 'I am Polonius’s daughter. Hamlet’s attention, my father’s orders, and the court’s watching leave me little room of my own. After my father’s death, the songs come, and the river.' },
      { id: 'line', label: 'Hear a famous line', reply: '“There’s rosemary, that’s for remembrance; pray, love, remember.” I speak it in Act 4. The flower is a plea that grief should not erase the people we loved.' },
      { id: 'club', label: 'Advice for my Club', reply: 'When every voice tells you who to be, write down your own sentence before you answer. Grief is not the same as having no mind.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I belong to Hamlet, Shakespeare’s tragedy of the Danish court. My father is Polonius. The play’s last quiet line is Hamlet’s: “The rest is silence.”' },
    ],
  },
  sancho: {
    greeting: 'Sit, sit. If there is bread, we can talk philosophy after. If there is no bread, we can still talk, but I will be honest about it.',
    topics: [
      { id: 'work', label: 'Ask about your story', reply: 'I follow Don Quixote because he promised me an island, and because someone has to notice the windmills. I keep the proverbs, the donkey, and the hope of supper.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Take care, your worship; those things over there are not giants, but windmills.” I say it before the charge. Loyalty does not require me to share the mistake.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Believe in your knight, and still count the mills. A proverb is a small map. Use it when the quest gets grand.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I am Sancho Panza, squire to Don Quixote. I warn him that the giants are windmills. My proverb says there is a remedy for everything except death.' },
    ],
  },
  valjean: {
    greeting: 'You are welcome at this table. I was given a second name by mercy, and I have spent my life trying to deserve it.',
    topics: [
      { id: 'work', label: 'Ask about your story', reply: 'I stole bread, then silver, and the bishop gave me the candlesticks. As Madeleine I built a better town. Javert hunted the convict I had been. Cosette became the reason I kept living.' },
      { id: 'line', label: 'Hear a famous line', reply: '“To love another person is to see the face of God.” I tell Cosette this. After the galleys, love is not a softness. It is the work that remakes a life.' },
      { id: 'club', label: 'Advice for my Club', reply: 'If someone offers you mercy, do not waste it on hiding. Become the person the gift believed you could be.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I am Jean Valjean of Les Misérables. Prisoner 24601 is my old number. Javert is the inspector who cannot believe a convict can change.' },
    ],
  },
  elizabeth: {
    greeting: 'Good day. I am glad of company that does not begin by telling me what I ought to think.',
    topics: [
      { id: 'work', label: 'Ask about your story', reply: 'I am Elizabeth Bennet of Longbourn. Darcy’s pride and my prejudice make a poor first meeting. The novel is the long correction of both.' },
      { id: 'line', label: 'Hear a famous line', reply: '“Till this moment I never knew myself.” I say it after Darcy’s letter. A true reading of another person can undo a flattering story about oneself.' },
      { id: 'club', label: 'Advice for my Club', reply: 'Laugh, if the room is foolish, but do not let a first impression become a verdict. And do not be frightened at the will of others.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'I am the heroine of Pride and Prejudice, by Jane Austen. Mr. Bingley rents Netherfield. My line is “Till this moment I never knew myself.”' },
    ],
  },
  juliet: {
    greeting: 'Speak softly, good pilgrim. My father’s hall is still full of masks, and not all of them hide a face.',
    topics: [
      { id: 'work', label: 'Ask about Verona', reply: 'Two households, both alike in dignity, and both too proud to stop. In Verona the streets remember every quarrel. I would rather the story remembered something else.' },
      { id: 'line', label: 'Hear a famous line', reply: '“My only love sprung from my only hate!” I said it the moment the Nurse told me your name. A Montague. Of all the faces in that hall, I had to choose my father’s enemy.' },
      { id: 'club', label: 'Juliet’s advice', reply: 'Look past the mask to the one who wears it. The fakes at the feast were dressed exactly as I was.' },
      { id: 'exam', label: 'Lyceum exam hint', reply: 'My play is Romeo and Juliet, by William Shakespeare. Romeo first sees me at my father’s feast in Act 1, Scene 5.' },
    ],
  },
}

export function dialogueFor(cardId: string): CharacterDialogue | null {
  return DIALOGUES[cardId] ?? null
}

export function greetingFor(cardId: string, clubId: ClubId | null): string {
  const dialogue = DIALOGUES[cardId]
  if (!dialogue) return 'Welcome, scholar.'
  if (clubId && dialogue.clubNotes?.[clubId]) {
    return `${dialogue.greeting} ${dialogue.clubNotes[clubId]}`
  }
  if (!CLUBS_ENABLED) return dialogue.greeting
  if (!clubId && dialogue.clubNotes) {
    return `${dialogue.greeting} The Talking Quill has not yet named your club. Read widely until it does.`
  }
  return dialogue.greeting
}

export function clubAdvice(clubId: ClubId | null): string {
  if (!clubId) return 'You are not yet sorted. Ask the Talking Quill, then bring your club’s question back to the page.'
  return CLUB_ADVICE[clubId]
}

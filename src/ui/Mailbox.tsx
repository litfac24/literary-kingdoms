import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { allLetters, letterById } from '../data/letters'
import { CLUBS_ENABLED, DEV_MODE, visibleClubId } from '../game/flags'
import { scaffoldFor, type ScaffoldPack, type ScaffoldWord } from '../data/scaffold'
import {
  defaultScaffoldMode,
  proficiencyStarText,
  scaffoldStage,
  wordCountForLevel,
} from '../game/axes'
import type { MailSenderFilter, MailboxTab } from '../types'
import { useGame } from './GameContext'
import { Portrait } from './Insignia'
import { MissionLetterReader } from './StoryPlayer'

const TABS: { id: MailboxTab; label: string }[] = [
  { id: 'unread', label: 'To Read' },
  { id: 'awaiting', label: 'Awaiting Reply' },
  { id: 'archive', label: 'Archive' },
  { id: 'commonplace', label: 'Commonplace Book' },
]

const FILTERS: { id: MailSenderFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  // Master Aria is the only professor who writes while clubs are off.
  { id: 'professors', label: CLUBS_ENABLED ? 'Professors' : 'Master Aria' },
  { id: 'authors', label: 'Authors & Characters' },
]

const PREVIEW_LEVELS = [1, 2, 3, 10, 15]
const DIFFICULTY_LABELS = ['1 Very easy', '2 Easy', '3 Just right', '4 Hard', '5 Very hard']

function statusOf(letters: Record<string, { status: string }>, letterId: string) {
  return letters[letterId]?.status ?? 'unread'
}

export function DifficultyRating({
  value,
  onChange,
}: {
  value: number | null
  onChange: (rating: number) => void
}) {
  return (
    <div className="difficulty-rating" role="group" aria-label="Rate the difficulty">
      <p>Rate the difficulty</p>
      <div className="difficulty-pills">
        {DIFFICULTY_LABELS.map((label, index) => {
          const rating = index + 1
          return (
            <button
              key={rating}
              type="button"
              className={value === rating ? 'on' : ''}
              data-difficulty={rating}
              onClick={() => onChange(rating)}
            >
              {label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function PreviewLevelBar() {
  const { previewProficiency, setPreviewProficiency, progress } = useGame()
  return (
    <div className="preview-level-bar" role="group" aria-label="Test level preview">
      <p>Test level preview</p>
      <div className="preview-pills">
        <button
          type="button"
          className={previewProficiency === null ? 'on' : ''}
          data-preview-level="real"
          onClick={() => setPreviewProficiency(null)}
        >
          Real Lv. {progress.englishProficiency}
        </button>
        {PREVIEW_LEVELS.map((level) => (
          <button
            key={level}
            type="button"
            className={previewProficiency === level ? 'on' : ''}
            data-preview-level={level}
            onClick={() => setPreviewProficiency(level)}
          >
            Lv. {level}
          </button>
        ))}
      </div>
      {previewProficiency !== null && (
        <small>
          Preview Lv. {previewProficiency} · Saved English level Lv. {progress.englishProficiency}. Real progress is unchanged.
        </small>
      )}
    </div>
  )
}

export function MailboxScreen() {
  const { state, openMailboxLetter, mailboxIntent, clearMailboxIntent } = useGame()
  const [tab, setTab] = useState<MailboxTab>(mailboxIntent?.tab ?? 'unread')
  const [filter, setFilter] = useState<MailSenderFilter>('all')
  const [manualOpenId, setManualOpenId] = useState<string | null>(null)
  const [intentDismissed, setIntentDismissed] = useState(false)
  const clubId = visibleClubId(state.clubId)
  const { campaigns } = state
  const letters = useMemo(() => allLetters({ clubId, campaigns }), [clubId, campaigns])
  const openId = manualOpenId ?? (intentDismissed ? null : mailboxIntent?.letterId ?? null)

  const visible = useMemo(() => {
    return letters.filter((letter) => {
      const status = statusOf(state.letters, letter.id)
      if (tab === 'unread' && status !== 'unread') return false
      // Mission letters are accepted, not answered: once read they wait in "Awaiting Reply" until accepted.
      // Reply-only letters (Aria's answer after a clear) need nothing, so once read they go to the archive.
      const done = status === 'replied' || (letter.replyOnly === true && status === 'read')
      if (tab === 'awaiting' && (status !== 'read' || done)) return false
      if (tab === 'archive' && !done) return false
      if (filter === 'professors' && letter.senderKind !== 'professor') return false
      if (filter === 'authors' && letter.senderKind === 'professor') return false
      return true
    })
  }, [letters, state.letters, tab, filter])

  function open(letterId: string) {
    openMailboxLetter(letterId)
    setManualOpenId(letterId)
  }

  const openMission = openId ? letters.find((letter) => letter.id === openId && letter.missionRef) : null
  const closeReader = () => {
    setManualOpenId(null)
    setIntentDismissed(true)
    clearMailboxIntent()
  }

  if (openMission?.missionRef) {
    return (
      <MissionLetterReader
        letterId={openMission.id}
        missionId={openMission.missionRef.missionId}
        screenId={openMission.missionRef.screenId}
        replyOnly={openMission.replyOnly}
        onClose={closeReader}
      />
    )
  }

  if (openId) {
    return (
      <LetterReader
        letterId={openId}
        onClose={() => {
          setManualOpenId(null)
          setIntentDismissed(true)
          clearMailboxIntent()
        }}
      />
    )
  }

  return (
    <div className="stack mailbox">
      {DEV_MODE && <PreviewLevelBar />}
      <div className="tabs">
        {TABS.map((item) => (
          <button key={item.id} type="button" className={tab === item.id ? 'on' : ''} onClick={() => setTab(item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      {tab !== 'commonplace' && (
        <div className="filter-pills" role="group" aria-label="Sender filter">
          {FILTERS.map((item) => (
            <button key={item.id} type="button" className={filter === item.id ? 'on' : ''} onClick={() => setFilter(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      )}

      {CLUBS_ENABLED && !state.clubId && tab !== 'commonplace' && (
        <p className="mailbox-note">Your Club Professor’s letters arrive after the Talking Quill names your club. Authors and characters may still write.</p>
      )}

      {tab === 'commonplace' ? (
        <CommonplaceBook />
      ) : visible.length === 0 ? (
        <p className="mailbox-empty">
          {tab === 'unread' ? 'No unread letters.' : tab === 'awaiting' ? 'No letters awaiting a reply.' : 'No archived letters yet.'}
        </p>
      ) : (
        <div className="letter-list">
          {visible.map((letter) => (
            <button key={letter.id} type="button" className="letter-row" onClick={() => open(letter.id)}>
              <span className={`wax-seal seal-${letter.senderKind}`} aria-hidden="true" />
              <Portrait src={letter.portrait} name={letter.senderName} />
              <span className="letter-copy">
                <strong>{letter.senderName}</strong>
                <small>{letter.senderRole}</small>
                <span className="letter-hook">{letter.hook}</span>
                <span className="letter-meta">
                  {letter.tag && <em className="campaign-tag">{letter.tag}</em>}
                  <em>{letter.kindLabel}</em>
                  <em>{letter.readingTime}</em>
                  <em>{letter.spoiler}</em>
                  {letter.kind !== 'mission' && (
                    <em className="reward-pill">
                      +{letter.xp} XP · +1 Bond
                    </em>
                  )}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function highlightWord(
  sentence: string,
  item: ScaffoldWord,
  gloss: string | null,
  setGloss: (word: string | null) => void,
): ReactNode[] {
  const index = sentence.indexOf(item.word)
  if (index < 0) {
    return [
      <span key="plain">{sentence}</span>,
      <button
        key="word"
        type="button"
        className={`key-word gloss-word ${gloss === item.word ? 'on' : ''}`}
        data-key-word={item.word}
        onClick={() => setGloss(gloss === item.word ? null : item.word)}
      >
        {item.word}
      </button>,
    ]
  }
  return [
    <span key="before">{sentence.slice(0, index)}</span>,
    <button
      key="word"
      type="button"
      className={`key-word gloss-word ${gloss === item.word ? 'on' : ''}`}
      data-key-word={item.word}
      onClick={() => setGloss(gloss === item.word ? null : item.word)}
    >
      {item.word}
    </button>,
    <span key="after">{sentence.slice(index + item.word.length)}</span>,
  ]
}

function GlossedEnglish({
  text,
  words,
  gloss,
  setGloss,
}: {
  text: string
  words: ScaffoldWord[]
  gloss: string | null
  setGloss: (word: string | null) => void
}) {
  const pattern = new RegExp(`\\b(${words.map((item) => item.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'g')
  const parts = text.split(pattern)
  return (
    <>
      {parts.map((part, index) => {
        const hit = words.find((item) => item.word === part)
        if (!hit) return <span key={`${part}-${index}`}>{part}</span>
        return (
          <button
            key={`${part}-${index}`}
            type="button"
            className={`key-word gloss-word ${gloss === hit.word ? 'on' : ''}`}
            data-key-word={hit.word}
            onClick={() => setGloss(gloss === hit.word ? null : hit.word)}
          >
            {part}
          </button>
        )
      })}
    </>
  )
}

function LetterScaffold({
  pack,
  level,
  mode,
  gloss,
  setGloss,
}: {
  pack: ScaffoldPack
  level: number
  mode: 'words' | 'sequential'
  gloss: string | null
  setGloss: (word: string | null) => void
}) {
  const stage = scaffoldStage(level)
  const count = wordCountForLevel(level)
  const words = pack.words.slice(0, count)
  const glossHit = pack.words.find((item) => item.word === gloss)

  if (mode === 'words') {
    return (
      <div className="scaffold-block" data-scaffold-stage="words" data-word-count={count}>
        <p className="quill-salute">{pack.salutation}</p>
        {words.map((item, index) => (
          <p key={item.word} className="word-sentence">
            {highlightWord(pack.wordSentencesKo[index] ?? item.word, item, gloss, setGloss)}
            <small className="inline-gloss">
              {item.word} · {item.gloss}
            </small>
          </p>
        ))}
        <p className="professor-note" data-professor-note="true">
          {pack.professorKo}
        </p>
        <p className="quill-sign">{pack.signature}</p>
        {glossHit && (
          <p className="gloss-chip" role="status">
            {glossHit.word} · {glossHit.gloss} · {glossHit.note}
          </p>
        )}
      </div>
    )
  }

  if (stage === 'passage') {
    return (
      <div className="scaffold-block" data-scaffold-stage="passage" data-sentence-count="2">
        <p className="quill-salute">{pack.salutation}</p>
        <p className="en-passage" data-english-sentence="1">
          <GlossedEnglish text={pack.sentenceEn} words={pack.words} gloss={gloss} setGloss={setGloss} />
        </p>
        <p className="en-passage" data-english-sentence="2">
          <GlossedEnglish text={pack.sentence2En} words={pack.words} gloss={gloss} setGloss={setGloss} />
        </p>
        <p className="ko-brief">{pack.notesKo[0]}</p>
        <p className="professor-note" data-professor-note="true">
          {pack.professorKo}
        </p>
        <p className="quill-sign">{pack.signature}</p>
        {glossHit && (
          <p className="gloss-chip" role="status">
            {glossHit.word} · {glossHit.gloss}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="scaffold-block" data-scaffold-stage={stage === 'words' ? 'words-sequential' : 'sentence'} data-sentence-count="1">
      <p className="quill-salute">{pack.salutation}</p>
      <p className="ko-first" data-korean-first="true">
        {pack.sentenceKo}
      </p>
      {stage === 'words' ? (
        <p className="en-second">
          {words.map((item) => (
            <button
              key={item.word}
              type="button"
              className={`key-word gloss-word ${gloss === item.word ? 'on' : ''}`}
              data-key-word={item.word}
              onClick={() => setGloss(gloss === item.word ? null : item.word)}
            >
              {item.word}
            </button>
          ))}
        </p>
      ) : (
        <p className="en-second" data-english-sentence="1">
          <GlossedEnglish text={pack.sentenceEn} words={pack.words} gloss={gloss} setGloss={setGloss} />
        </p>
      )}
      <ul className="ko-notes">
        {pack.notesKo.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <p className="professor-note" data-professor-note="true">
        {pack.professorKo}
      </p>
      <p className="quill-sign">{pack.signature}</p>
      {glossHit && (
        <p className="gloss-chip" role="status">
          {glossHit.word} · {glossHit.gloss} · {glossHit.note}
        </p>
      )}
    </div>
  )
}

function LetterReader({ letterId, onClose }: { letterId: string; onClose: () => void }) {
  const { state, answerLetter, toggleSavedQuote, displayProficiency, previewProficiency, lastProficiencyNotice, progress } = useGame()
  const letter = letterById(letterId, visibleClubId(state.clubId))
  const progressLetter = state.letters[letterId]
  const pack = scaffoldFor(letterId, visibleClubId(state.clubId))
  const [modeOverride, setModeOverride] = useState<'words' | 'sequential' | null>(null)
  const [modeLevel, setModeLevel] = useState(displayProficiency)
  const [gloss, setGloss] = useState<string | null>(null)
  const [choiceId, setChoiceId] = useState<string | null>(progressLetter?.replyId ?? null)
  const [note, setNote] = useState(progressLetter?.replyText ?? '')
  const [difficulty, setDifficulty] = useState<number | null>(progressLetter?.difficulty ?? null)
  const archiveRef = useRef<HTMLDivElement | null>(null)
  const replied = progressLetter?.status === 'replied'
  if (modeLevel !== displayProficiency) {
    setModeLevel(displayProficiency)
    setModeOverride(null)
  }
  const mode = modeOverride ?? defaultScaffoldMode(displayProficiency)
  useEffect(() => {
    if (replied) archiveRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' })
  }, [replied])
  if (!letter) return null
  const saved = state.commonplace.some((entry) => entry.letterId === letter.id)
  const chosen = letter.choices.find((choice) => choice.id === (progressLetter?.replyId ?? choiceId))

  return (
    <div
      className="letter-reader"
      data-english-level={displayProficiency}
      data-scaffold-mode={mode}
      data-preview={previewProficiency ?? 'real'}
    >
      {DEV_MODE && <PreviewLevelBar />}
      <header className="letter-reader-head">
        <button type="button" className="text-btn" onClick={onClose}>
          Back to Mailbox
        </button>
        <span className={`wax-seal seal-${letter.senderKind}`} aria-hidden="true" />
        <Portrait src={letter.portrait} name={letter.senderName} />
        <div>
          <p className="kicker">{letter.kindLabel}</p>
          <h2>{letter.senderName}</h2>
          <small>{letter.senderRole}</small>
        </div>
      </header>

      <div className="mode-toggle" role="group" aria-label="Beginner reading mode">
        <button type="button" className={mode === 'words' ? 'on' : ''} data-mode="words" onClick={() => setModeOverride('words')}>
          Words in Korean
        </button>
        <button type="button" className={mode === 'sequential' ? 'on' : ''} data-mode="sequential" onClick={() => setModeOverride('sequential')}>
          Korean, then English
        </button>
      </div>

      <article className="parchment letter-sheet manuscript">
        <LetterScaffold pack={pack} level={displayProficiency} mode={mode} gloss={gloss} setGloss={setGloss} />
        <div className="quill-divider" aria-hidden="true" />
        <blockquote className="quote-block">
          {scaffoldStage(displayProficiency) === 'words' && mode === 'words' ? (
            <p className="ko-first">{pack.sentenceKo}</p>
          ) : (
            <p>
              “
              <GlossedEnglish
                text={scaffoldStage(displayProficiency) === 'passage' ? `${letter.quote.text} ${pack.sentence2En}` : letter.quote.text}
                words={pack.words}
                gloss={gloss}
                setGloss={setGloss}
              />
              ”
            </p>
          )}
          <cite>
            {letter.quote.author} · {letter.quote.work}
          </cite>
          <button type="button" className={`btn ${saved ? 'gold' : 'ghost'}`} onClick={() => toggleSavedQuote(letter.id)}>
            {saved ? 'Saved to Commonplace Book' : 'Save to Commonplace Book'}
          </button>
        </blockquote>
        {replied && (
          <div className="letter-archive" ref={archiveRef}>
            <h3>Your reply</h3>
            <p>{chosen?.label}</p>
            {chosen?.detail && <p className="letter-detail">{chosen.detail}</p>}
            {progressLetter?.replyText && <p>{progressLetter.replyText}</p>}
            {progressLetter?.difficulty && <p>Difficulty rating {progressLetter.difficulty}</p>}
            {lastProficiencyNotice && (
              <p className="proficiency-confirm" data-proficiency-confirm="true" role="status">
                {lastProficiencyNotice} {proficiencyStarText(progress.englishProficiency)} Lv. {progress.englishProficiency}
              </p>
            )}
            <h3>Follow-up</h3>
            <p className={letter.senderKind === 'professor' ? 'professor-note' : ''} data-professor-note={letter.senderKind === 'professor' ? 'true' : undefined}>
              {progressLetter?.followUp}
            </p>
            <p className="letter-reward">+{letter.xp} XP · +1 Bond awarded</p>
          </div>
        )}
      </article>

      {!replied && (
        <footer className="reply-bar">
          <p>{letter.prompt}</p>
          <div className="reply-choices">
            {letter.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={`choice ${choiceId === choice.id ? 'on' : ''}`}
                onClick={() => setChoiceId(choice.id)}
              >
                <strong>{choice.label}</strong>
                {choice.detail && <small>{choice.detail}</small>}
              </button>
            ))}
          </div>
          <label className="reply-note">
            Optional note
            <input value={note} onChange={(event) => setNote(event.target.value)} maxLength={140} placeholder="A short thought, if you wish" />
          </label>
          <DifficultyRating value={difficulty} onChange={setDifficulty} />
          <button
            type="button"
            className="btn gold"
            disabled={!choiceId || !difficulty}
            onClick={() => choiceId && difficulty && answerLetter(letter.id, choiceId, note, difficulty)}
          >
            Send reply · +{letter.xp} XP · +1 Bond
          </button>
        </footer>
      )}
    </div>
  )
}

function CommonplaceBook() {
  const { state, saveCommonplaceNote } = useGame()
  const [copied, setCopied] = useState(false)

  async function copyAnthology() {
    const text = state.commonplace
      .map((entry) => `“${entry.quote}”\n— ${entry.author}, ${entry.work}${entry.note ? `\nNote: ${entry.note}` : ''}`)
      .join('\n\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  if (state.commonplace.length === 0) {
    return <p className="mailbox-empty">No quotations saved yet. Open a letter and tap Save to Commonplace Book.</p>
  }

  return (
    <div className="commonplace">
      <div className="panel-head">
        <h2 className="section-label">Saved quotations</h2>
        <button type="button" className="btn gold" onClick={() => void copyAnthology()}>
          {copied ? 'Anthology copied' : 'Copy Anthology'}
        </button>
      </div>
      {state.commonplace.map((entry) => (
        <article key={entry.id} className="panel commonplace-card manuscript">
          <blockquote>“{entry.quote}”</blockquote>
          <small>
            {entry.author} · {entry.work}
          </small>
          <label>
            Student note
            <input
              value={entry.note}
              maxLength={160}
              placeholder="Optional note"
              onChange={(event) => saveCommonplaceNote(entry.id, event.target.value)}
            />
          </label>
        </article>
      ))}
    </div>
  )
}

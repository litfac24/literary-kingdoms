import { useEffect, useMemo, useRef, useState } from 'react'
import { letterById, lettersForClub } from '../data/letters'
import type { MailSenderFilter, MailboxTab } from '../types'
import { useGame } from './GameContext'
import { Portrait } from './Insignia'

const TABS: { id: MailboxTab; label: string }[] = [
  { id: 'unread', label: 'To Read' },
  { id: 'awaiting', label: 'Awaiting Reply' },
  { id: 'archive', label: 'Archive' },
  { id: 'commonplace', label: 'Commonplace Book' },
]

const FILTERS: { id: MailSenderFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'professors', label: 'Professors' },
  { id: 'authors', label: 'Authors & Characters' },
]

function statusOf(letters: Record<string, { status: string }>, letterId: string) {
  return letters[letterId]?.status ?? 'unread'
}

export function MailboxScreen() {
  const { state, openMailboxLetter } = useGame()
  const [tab, setTab] = useState<MailboxTab>('unread')
  const [filter, setFilter] = useState<MailSenderFilter>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const letters = lettersForClub(state.clubId)

  const visible = useMemo(() => {
    return letters.filter((letter) => {
      const status = statusOf(state.letters, letter.id)
      if (tab === 'unread' && status !== 'unread') return false
      if (tab === 'awaiting' && status !== 'read') return false
      if (tab === 'archive' && status !== 'replied') return false
      if (filter === 'professors' && letter.senderKind !== 'professor') return false
      if (filter === 'authors' && letter.senderKind === 'professor') return false
      return true
    })
  }, [letters, state.letters, tab, filter])

  function open(letterId: string) {
    openMailboxLetter(letterId)
    setOpenId(letterId)
  }

  if (openId) {
    return <LetterReader letterId={openId} onClose={() => setOpenId(null)} />
  }

  return (
    <div className="stack mailbox">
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

      {!state.clubId && tab !== 'commonplace' && (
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
                  <em>{letter.kindLabel}</em>
                  <em>{letter.readingTime}</em>
                  <em>{letter.spoiler}</em>
                  <em className="reward-pill">
                    +{letter.xp} XP · +1 Bond
                  </em>
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function LetterReader({ letterId, onClose }: { letterId: string; onClose: () => void }) {
  const { state, answerLetter, toggleSavedQuote } = useGame()
  const letter = letterById(letterId, state.clubId)
  const progress = state.letters[letterId]
  const [more, setMore] = useState(false)
  const [gloss, setGloss] = useState<string | null>(null)
  const [choiceId, setChoiceId] = useState<string | null>(progress?.replyId ?? null)
  const [note, setNote] = useState(progress?.replyText ?? '')
  const archiveRef = useRef<HTMLDivElement | null>(null)
  const replied = progress?.status === 'replied'
  useEffect(() => {
    if (replied) archiveRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' })
  }, [replied])
  if (!letter) return null
  const saved = state.commonplace.some((entry) => entry.letterId === letter.id)
  const chosen = letter.choices.find((choice) => choice.id === (progress?.replyId ?? choiceId))

  function renderBody(text: string) {
    const words = letter!.glosses.map((item) => item.word)
    const pattern = new RegExp(`\\b(${words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'g')
    const parts = text.split(pattern)
    return parts.map((part, index) => {
      const hit = letter!.glosses.find((item) => item.word === part)
      if (!hit) return <span key={`${part}-${index}`}>{part}</span>
      return (
        <button
          key={`${part}-${index}`}
          type="button"
          className={`gloss-word ${gloss === hit.word ? 'on' : ''}`}
          onClick={() => setGloss((current) => (current === hit.word ? null : hit.word))}
        >
          {part}
        </button>
      )
    })
  }

  const glossHit = letter.glosses.find((item) => item.word === gloss)

  return (
    <div className="letter-reader">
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

      <article className="parchment letter-sheet">
        <p>{renderBody(letter.body)}</p>
        {letter.more && (
          <>
            <button type="button" className="text-btn" onClick={() => setMore((value) => !value)}>
              {more ? 'Read less' : 'Read more'}
            </button>
            {more && <p>{letter.more}</p>}
          </>
        )}
        {glossHit && (
          <p className="gloss-chip" role="status">
            {glossHit.word} · {glossHit.gloss}
          </p>
        )}
        <blockquote className="quote-block">
          <p>“{renderBody(letter.quote.text)}”</p>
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
            {progress?.replyText && <p>{progress.replyText}</p>}
            <h3>Follow-up</h3>
            <p>{progress?.followUp}</p>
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
          <button
            type="button"
            className="btn gold"
            disabled={!choiceId}
            onClick={() => choiceId && answerLetter(letter.id, choiceId, note)}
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
        <article key={entry.id} className="panel commonplace-card">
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

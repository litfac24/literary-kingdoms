import { useEffect, useRef, useState } from 'react'
import { BOOKS, BOOK_BY_ID, CARD_BY_ID, CARDS, NGRAM_CAPTION, QUOTE_BY_ID, byCanonicalLevel } from './data/catalog'
import { clubAdvice, dialogueFor, greetingFor } from './data/dialogue'
import { CLUB_BY_ID, CLUBS, SAMPLE_STANDINGS } from './data/clubs'
import { mentorPicks } from './data/recommendations'
import { examPassMark, examQuestionCount, examTimeLimit, shuffleQuestions } from './data/questions'
import { SORTING_QUESTIONS } from './data/sorting'
import { examUnlocked, isUnlocked, quotesForBook, unlockHint, bookProgressPercent } from './game/state'
import { curvePoints, MAX_LEVEL } from './game/xp'
import type { ClubId, ExamId, LibraryTab, PersonsTab, Screen } from './types'
import { mailboxContinuity, unreadLetterCount } from './data/letters'
import { proficiencyStarText } from './game/axes'
import { GameProvider, useGame } from './ui/GameContext'
import { BookGlyph, ClubInsignia, NavIcon, Portrait, Stars, monogram } from './ui/Insignia'
import { DifficultyRating, MailboxScreen, PreviewLevelBar } from './ui/Mailbox'
import { XpBurst } from './ui/Celebration'

const NAV: { id: Screen; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'persons', label: 'Persons' },
  { id: 'mailbox', label: 'Mailbox' },
  { id: 'library', label: 'Library' },
  { id: 'lyceum', label: 'Lyceum' },
  { id: 'clubs', label: 'Clubs' },
  { id: 'levels', label: 'Levels' },
]

const SCREEN_TITLE: Record<Screen, string> = {
  home: 'Your Journey',
  persons: 'Persons',
  mailbox: 'Mailbox',
  library: 'Library',
  lyceum: 'Lyceum',
  clubs: 'Clubs',
  levels: 'Progression',
}

function AppShell() {
  const game = useGame()
  const { state, progress, screen } = game
  const club = state.clubId ? CLUB_BY_ID[state.clubId] : null
  const title = game.profileCardId ? 'Card Profile' : SCREEN_TITLE[screen]
  const xpPct = progress.xpForLevel === 0 ? 100 : Math.round((progress.xpIntoLevel / progress.xpForLevel) * 100)
  const unread = unreadLetterCount(state)
  const [mailArrival, setMailArrival] = useState(false)
  const previousUnread = useRef(unread)

  useEffect(() => {
    if (unread > previousUnread.current) {
      setMailArrival(true)
      const timer = window.setTimeout(() => setMailArrival(false), 1400)
      previousUnread.current = unread
      return () => window.clearTimeout(timer)
    }
    previousUnread.current = unread
  }, [unread])

  const mailAlert = unread > 0

  return (
    <div className="app" data-tier={progress.rankId} data-mail-arrival={mailArrival ? 'true' : undefined}>
      <header className="topbar">
        <div className="identity">
          <div className={`level-badge ${game.celebration?.leveledUp ? 'level-up' : ''}`} data-axis="english">
            <small>영어</small>
            <span>{progress.englishProficiency}</span>
          </div>
          <div className="identity-copy">
            <strong className="scholar-name">{state.playerName}</strong>
            <em>
              {progress.rankName} · {progress.rankStep}
            </em>
            <div className="axis-row" aria-label="세 가지 학습 레벨">
              <div className="axis-chip" data-axis="literary">
                <small>문학 이해 레벨</small>
                <strong>Lv. {progress.literaryLevel}</strong>
                <span>
                  {progress.sentencesRead}문장 · 다음 {progress.literaryNextThreshold}
                </span>
              </div>
              <div className="axis-chip" data-axis="character">
                <small>인물 이해 레벨</small>
                <strong>Lv. {progress.characterLevel}</strong>
                <span>
                  {progress.collectedCardCount}장 · 다음 {progress.characterNextThreshold}
                </span>
              </div>
              <div className={`axis-chip english ${game.celebration?.proficiency ? 'celebrating' : ''}`} data-axis="english-stars">
                <small>영어 능숙도</small>
                <strong>
                  {proficiencyStarText(progress.englishProficiency)} Lv. {progress.englishProficiency}
                </strong>
                <span>난이도 평가로 조정</span>
              </div>
            </div>
            <div className={`xp-track ${game.celebration && game.celebration.xp > 0 ? 'celebrating' : ''}`} aria-label="Experience toward next level">
              <span style={{ width: `${xpPct}%` }} />
            </div>
            <small>
              {progress.level >= MAX_LEVEL
                ? 'Peerless Scholar · max level'
                : `${progress.xpIntoLevel.toLocaleString()} / ${progress.xpForLevel.toLocaleString()} XP to Lv ${progress.level + 1}`}
            </small>
          </div>
        </div>
        <div className="top-center">
          <p className="eyebrow">The Literary Kingdoms</p>
          <h1>{title}</h1>
        </div>
        <div className="top-meta">
          <div className="demo-switcher" role="group" aria-label="Demo switcher">
            <button type="button" className={state.demo === 'starter' ? 'on' : ''} onClick={game.loadStarter}>
              Lv. 1 Starter
            </button>
            <button type="button" className={state.demo === 'preview' ? 'on' : ''} onClick={game.loadPreview}>
              Lv. 14 Preview
            </button>
            <button type="button" onClick={game.resetGame}>
              Reset
            </button>
          </div>
          <div className="stat-pills">
            <span className="pill">◆ {state.ink.toLocaleString()} Ink</span>
            <span className="pill">▣ {state.pagesCollected} Pages</span>
            <span className="pill club-pill">
              {club ? (
                <>
                  <ClubInsignia clubId={club.id} size={18} title={club.name} />
                  {club.name}
                </>
              ) : (
                'No Club yet'
              )}
            </span>
          </div>
        </div>
      </header>

      <main className="stage">
        {game.profileCardId ? (
          <ProfileView cardId={game.profileCardId} />
        ) : (
          <>
            {screen === 'home' && <HomeScreen />}
            {screen === 'persons' && <PersonsScreen />}
            {screen === 'mailbox' && <MailboxScreen />}
            {screen === 'library' && <LibraryScreen />}
            {screen === 'lyceum' && <LyceumScreen />}
            {screen === 'clubs' && <ClubsScreen />}
            {screen === 'levels' && <LevelsScreen />}
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Main">
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={[
              screen === item.id && !game.profileCardId ? 'active' : '',
              item.id === 'mailbox' && mailAlert ? 'mail-alert' : '',
              item.id === 'mailbox' && mailArrival ? 'mail-arrival' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => {
              game.closeProfile()
              game.closeVisit()
              game.setScreen(item.id)
            }}
          >
            <NavIcon name={item.id} />
            <span>{item.label}</span>
            {item.id === 'mailbox' && unread > 0 && (
              <i className={`mail-count ${mailAlert ? 'mail-alert' : ''} ${mailArrival ? 'mail-arrival' : ''}`}>{unread}</i>
            )}
          </button>
        ))}
      </nav>

      {game.readerBookId && <ReaderModal bookId={game.readerBookId} />}
      {game.visitCardId && <VisitModal cardId={game.visitCardId} />}
      {game.quillOpen && <QuillModal />}
      {game.celebration && <XpBurst celebration={game.celebration} onDone={game.clearCelebration} />}
      <div className="toast-stack" aria-live="polite">
        {game.toasts.map((toast) => (
          <button key={toast.id} type="button" className={`toast ${toast.tone}`} onClick={() => game.dismissToast(toast.id)}>
            <strong>{toast.title}</strong>
            <span>{toast.detail}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function HomeScreen() {
  const { state, progress, openQuill, openReader, openProfile, openVisit, setScreen } = useGame()
  const club = state.clubId ? CLUB_BY_ID[state.clubId] : null
  const mentorIds = new Set(mentorPicks(state.clubId).map((pick) => pick.bookId))
  const unlockedBooks = BOOKS.filter((book) => isUnlocked(state, book.unlock)).sort(
    (a, b) => Number(mentorIds.has(b.id)) - Number(mentorIds.has(a.id)),
  )
  const lockedSlots = Math.max(0, 6 - Math.min(unlockedBooks.length, 6))
  const collectibleCards = CARDS.filter((card) => card.kind !== 'professor')
  const unlockedCards = collectibleCards.filter((card) => state.cards[card.id]?.unlocked).sort(byCanonicalLevel)
  const featuredCards = unlockedCards.slice(0, 4)
  const lockedCardSlots = Math.max(0, 4 - featuredCards.length)
  const literaryPct = Math.min(100, Math.round((progress.literaryIntoLevel / 8) * 100))
  const characterPct = Math.min(100, Math.round((progress.collectedCardCount / Math.max(progress.characterNextThreshold, 1)) * 100))
  const englishPct = Math.min(100, Math.round((progress.englishProficiency / 20) * 100))

  return (
    <div className="home-grid">
      {!club ? (
        <section className="panel parchment quill-banner">
          <div className="quill-mark" aria-hidden="true">
            ✒
          </div>
          <div>
            <p className="kicker">The Talking Quill</p>
            <h2>Discover Your Club</h2>
            <p>Answer a few questions and the Quill places you in a club. One club per scholar.</p>
            <button type="button" className="btn bronze" onClick={openQuill}>
              Begin the Sorting
            </button>
          </div>
          <div className="mystery-grid" aria-hidden="true">
            <span>?</span>
            <span>?</span>
            <span>?</span>
            <span>?</span>
          </div>
        </section>
      ) : (
        <section className="panel club-home" style={{ ['--club' as string]: club.color }}>
          <ClubInsignia clubId={club.id} size={72} title={club.name} />
          <div>
            <p className="kicker">Your Club</p>
            <h2>{club.name}</h2>
            <p className="mentor-line">
              <strong>{club.professorName}</strong>
              <small>
                {club.specialty} · {club.gift}
              </small>
            </p>
            <p className="muted">{club.motto}</p>
          </div>
          <button type="button" className="btn gold" onClick={() => openProfile(club.professorId)}>
            Meet Mentor
          </button>
        </section>
      )}

      {club && <MentorReading clubId={club.id} />}

      <button
        type="button"
        className={`panel mail-banner ${unreadLetterCount(state) > 0 ? 'mail-alert' : ''}`}
        onClick={() => setScreen('mailbox')}
      >
        <span className={`wax-seal seal-professor ${unreadLetterCount(state) > 0 ? 'mail-alert' : ''}`} aria-hidden="true" />
        <span>
          <strong>Mailbox</strong>
          <small>
            {unreadLetterCount(state) > 0
              ? `${unreadLetterCount(state)} unread ${unreadLetterCount(state) === 1 ? 'letter' : 'letters'}`
              : 'No unread letters'}
          </small>
        </span>
        {unreadLetterCount(state) > 0 && <i className="mail-count mail-alert">{unreadLetterCount(state)}</i>}
      </button>

      <section className="panel axis-panel">
        <header className="panel-head">
          <h2>세 가지 학습 레벨</h2>
        </header>
        <div className="track-row">
          <div>
            <strong>문학 이해 레벨</strong>
            <div className="meter gold">
              <span style={{ width: `${literaryPct}%` }} />
            </div>
            <small>
              {progress.sentencesRead}문장 읽음 · 다음 레벨 {progress.literaryNextThreshold}문장
            </small>
          </div>
          <div className="track-count">
            Lv. {progress.literaryLevel}
            <small>문학 이해</small>
          </div>
        </div>
        <div className="track-row">
          <div>
            <strong>인물 이해 레벨</strong>
            <div className="meter violet">
              <span style={{ width: `${characterPct}%` }} />
            </div>
            <small>
              {progress.collectedCardCount}장 수집 · 다음 레벨 {progress.characterNextThreshold}장
            </small>
          </div>
          <div className="track-count">
            Lv. {progress.characterLevel}
            <small>인물 이해</small>
          </div>
        </div>
        <div className="track-row">
          <div>
            <strong>영어 능숙도</strong>
            <div className="meter gold">
              <span style={{ width: `${englishPct}%` }} />
            </div>
            <small>편지 답장과 독서 확인의 난이도 평가, 번역·어휘 정확도로 조정됩니다.</small>
          </div>
          <div className="track-count">
            {proficiencyStarText(progress.englishProficiency)}
            <small>Lv. {progress.englishProficiency}</small>
          </div>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <h2>My Library</h2>
          <button type="button" className="text-btn" onClick={() => setScreen('library')}>
            {unlockedBooks.length} / {BOOKS.length} shelves
          </button>
        </header>
        <div className="shelf-grid">
          {unlockedBooks.slice(0, 6).map((book) => {
            const pagesRead = state.books[book.id]?.pagesRead ?? 0
            const pct = bookProgressPercent(book, pagesRead)
            return (
              <button key={book.id} type="button" className="shelf-book" onClick={() => openReader(book.id)}>
                <div className="mini-cover" style={{ background: book.cover, color: book.accent }}>
                  <BookGlyph icon={book.icon} />
                </div>
                <strong>{book.title}</strong>
                <small>
                  {pagesRead} / {book.pages.length} pages
                </small>
                <div className="meter gold">
                  <span style={{ width: `${pct}%` }} />
                </div>
                <em>{pct}%</em>
              </button>
            )
          })}
          {Array.from({ length: lockedSlots }, (_, index) => (
            <div key={`empty-${index}`} className="shelf-book locked">
              <div className="lock-mark">🔒</div>
              <strong>Empty Shelf</strong>
              <small>Read more to unlock</small>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <h2>Trump Card Deck</h2>
          <span>
            {unlockedCards.length} / {collectibleCards.length}
          </span>
        </header>
        <div className="deck-row">
          {featuredCards.map((card) => (
            <article key={card.id} className={`trump-card rarity-${card.rarity}`}>
              <button type="button" className="trump-open" onClick={() => openProfile(card.id)}>
                <Portrait src={card.portrait} name={card.name} />
                <div className="trump-meta">
                  <span className="lv">Lv. {card.canonicalLevel}</span>
                  <span className="rarity">{card.rarity}</span>
                  <strong>{card.name}</strong>
                  <small>{card.kind === 'author' ? 'Author Trump Card' : 'Fictional Character'}</small>
                  <Stars value={state.cards[card.id].stars} />
                </div>
              </button>
              <button type="button" className="visit-chip" onClick={() => openVisit(card.id)}>
                Visit
              </button>
            </article>
          ))}
          {Array.from({ length: lockedCardSlots }, (_, index) => (
            <div key={`lock-${index}`} className="trump-card locked-slot">
              <div className="lock-mark">🔒</div>
              <strong>Locked Card</strong>
              <small>Unlock via Books & Exams</small>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function MentorReading({ clubId }: { clubId: ClubId }) {
  const { state, openReader, setScreen } = useGame()
  const club = CLUB_BY_ID[clubId]
  const picks = mentorPicks(clubId)
  return (
    <section className="panel mentor-reading" style={{ ['--club' as string]: club.color }}>
      <header className="panel-head">
        <h2>Mentor's Recommended Reading</h2>
        <button type="button" className="text-btn" onClick={() => setScreen('library')}>
          Open Library
        </button>
      </header>
      <p className="muted">
        {club.professorName} recommends these volumes for {club.name}.
      </p>
      <div className="mentor-picks">
        {picks.map((pick) => {
          const book = BOOK_BY_ID[pick.bookId]
          const unlocked = isUnlocked(state, book.unlock)
          return (
            <button
              key={pick.bookId}
              type="button"
              className="mentor-pick"
              onClick={() => (unlocked ? openReader(book.id) : setScreen('library'))}
            >
              <div className="mini-cover" style={{ background: book.cover, color: book.accent }}>
                <BookGlyph icon={book.icon} />
              </div>
              <span>
                <strong>{book.title}</strong>
                <small>{pick.note}</small>
                {!unlocked && <em>{unlockHint(book.unlock)}</em>}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function PersonsScreen() {
  const { state, openProfile, openVisit } = useGame()
  const [tab, setTab] = useState<PersonsTab>('all')
  const [showOtherMentors, setShowOtherMentors] = useState(false)
  const professors = CARDS.filter((card) => card.kind === 'professor')
  const ownProfessorId = state.clubId ? CLUB_BY_ID[state.clubId].professorId : null
  const visibleProfessors = (ownProfessorId && !showOtherMentors
    ? professors.filter((card) => card.id === ownProfessorId)
    : [...professors]
  ).sort((a, b) => Number(b.id === ownProfessorId) - Number(a.id === ownProfessorId) || byCanonicalLevel(a, b))
  const authors = CARDS.filter((card) => card.kind === 'author').sort(byCanonicalLevel)
  const characters = CARDS.filter((card) => card.kind === 'character').sort(byCanonicalLevel)
  const others = tab === 'authors' ? authors : tab === 'characters' ? characters : [...authors, ...characters]
  const othersLabel = tab === 'authors' ? 'Authors' : tab === 'characters' ? 'Fictional Characters' : 'Authors & Characters'
  const counts = {
    all: CARDS.length,
    professors: professors.length,
    authors: CARDS.filter((card) => card.kind === 'author').length,
    characters: CARDS.filter((card) => card.kind === 'character').length,
  }

  return (
    <div className="stack">
      <p className="ngram-caption">{NGRAM_CAPTION}</p>
      <div className="tabs">
        {(
          [
            ['all', `All ${counts.all}`],
            ['professors', `Professors ${counts.professors}`],
            ['authors', `Authors ${counts.authors}`],
            ['characters', `Fictional Characters ${counts.characters}`],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {(tab === 'all' || tab === 'professors') && (
        <section>
          <div className="panel-head">
            <h2 className="section-label">{ownProfessorId ? 'Your Club Mentor' : 'Club Professors'}</h2>
            {ownProfessorId && (
              <button type="button" className="text-btn" onClick={() => setShowOtherMentors((value) => !value)}>
                {showOtherMentors ? 'Hide Other Club Mentors' : 'Other Club Mentors'}
              </button>
            )}
          </div>
          <div className={`person-grid professors ${ownProfessorId && !showOtherMentors ? 'single-mentor' : ''}`}>
            {visibleProfessors.map((card) => {
              const club = card.clubId ? CLUB_BY_ID[card.clubId] : null
              const mine = card.id === ownProfessorId
              return (
                <article key={card.id} className={`person-card professor ${mine ? 'mine' : ''}`}>
                  <button type="button" className="person-open" onClick={() => openProfile(card.id)}>
                    <div className="person-art">
                      <Portrait src={card.portrait} name={card.name} />
                      <span className="lv-chip">Lv. {card.canonicalLevel}</span>
                      {(state.bonds[card.id] ?? 0) > 0 && <span className="bond-chip">Bond Lv. {state.bonds[card.id]}</span>}
                      {club && (
                        <span className="club-chip">
                          <ClubInsignia clubId={club.id} size={22} title={club.name} />
                        </span>
                      )}
                    </div>
                    <div className="person-body">
                      <small>Professor</small>
                      <h3>{card.name}</h3>
                      <em>{card.blurb}</em>
                      <span className="specialty">Specialty · {card.specialty}</span>
                      {club && (
                        <p className="club-line" style={{ color: club.colorSoft }}>
                          {club.name}
                        </p>
                      )}
                    </div>
                  </button>
                  <button type="button" className="visit-chip" onClick={() => openVisit(card.id)}>
                    Visit
                  </button>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {tab !== 'professors' && (
        <section>
          <h2 className="section-label">{othersLabel}</h2>
          <div className="person-grid">
            {others.map((card) => {
              const unlocked = state.cards[card.id]?.unlocked
              return (
                <article
                  key={card.id}
                  className={`person-card rarity-${card.rarity} ${unlocked ? '' : 'is-locked'}`}
                >
                  <button type="button" className="person-open" onClick={() => unlocked && openProfile(card.id)} disabled={!unlocked}>
                    <div className="person-art">
                      {unlocked ? <Portrait src={card.portrait} name={card.name} /> : <div className="locked-art">🔒</div>}
                      <span className="lv-chip">Lv. {card.canonicalLevel}</span>
                      {unlocked && (state.bonds[card.id] ?? 0) > 0 && (
                        <span className="bond-chip">Bond Lv. {state.bonds[card.id]}</span>
                      )}
                      <span className="rarity-chip">{card.rarity}</span>
                    </div>
                    <div className="person-body">
                      <h3>{unlocked ? card.name : 'Locked Card'}</h3>
                      <small>{unlocked ? card.role : unlockHint(card.unlock)}</small>
                      {unlocked && <Stars value={state.cards[card.id].stars} />}
                    </div>
                  </button>
                  {unlocked && (
                    <button type="button" className="visit-chip" onClick={() => openVisit(card.id)}>
                      Visit
                    </button>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

function LibraryScreen() {
  const { state, openReader, openProfile } = useGame()
  const [tab, setTab] = useState<LibraryTab>('recent')
  const unlocked = BOOKS.filter((book) => isUnlocked(state, book.unlock))
  const completed = unlocked.filter((book) => (state.books[book.id]?.pagesRead ?? 0) >= book.pages.length)
  const reading = unlocked.filter((book) => {
    const pages = state.books[book.id]?.pagesRead ?? 0
    return pages > 0 && pages < book.pages.length
  })
  const recent = [...unlocked].sort((a, b) => (state.books[b.id]?.lastReadAt ?? 0) - (state.books[a.id]?.lastReadAt ?? 0))
  const mentorIds = new Set(mentorPicks(state.clubId).map((pick) => pick.bookId))
  const mentorBooks = BOOKS.filter((book) => mentorIds.has(book.id))
  const shown = tab === 'completed' ? completed : tab === 'reading' ? reading : tab === 'mentor' ? mentorBooks.filter((book) => isUnlocked(state, book.unlock)) : recent
  const authors = new Set(unlocked.map((book) => book.authorId)).size
  const club = state.clubId ? CLUB_BY_ID[state.clubId] : null

  return (
    <div className="stack">
      <div className="library-toolbar">
        <div className="tabs">
          <button type="button" className={tab === 'recent' ? 'on' : ''} onClick={() => setTab('recent')}>
            Recently Read
          </button>
          <button type="button" className={tab === 'completed' ? 'on' : ''} onClick={() => setTab('completed')}>
            Completed {completed.length}
          </button>
          <button type="button" className={tab === 'reading' ? 'on' : ''} onClick={() => setTab('reading')}>
            Reading {reading.length}
          </button>
          {club && (
            <button type="button" className={tab === 'mentor' ? 'on' : ''} onClick={() => setTab('mentor')}>
              Mentor's Shelf
            </button>
          )}
        </div>
        <div className="stat-pills">
          <span className="pill">{unlocked.length} Books</span>
          <span className="pill">{authors} Authors</span>
          <span className="pill">{state.unlockedQuotes.length} Quotes Unlocked</span>
        </div>
      </div>
      {club && tab !== 'mentor' && <MentorReading clubId={club.id} />}
      <h2 className="section-label">
        {tab === 'mentor' ? `Mentor's Recommended Reading · ${shown.length} volumes` : `Bookshelf · ${shown.length} of ${BOOKS.length} books`}
      </h2>
      <div className="library-grid">
        {shown.map((book) => {
          const pagesRead = state.books[book.id]?.pagesRead ?? 0
          const pct = bookProgressPercent(book, pagesRead)
          const quotes = quotesForBook(state, book.id)
          const author = CARD_BY_ID[book.authorId]
          const authorUnlocked = state.cards[book.authorId]?.unlocked
          const status = pct >= 100 ? 'Completed' : pagesRead > 0 ? 'Reading' : 'Unread'
          return (
            <article key={book.id} className={`library-card ${mentorIds.has(book.id) ? 'mentor-pick-card' : ''}`}>
              <button type="button" className="library-open" onClick={() => openReader(book.id)}>
                <div className="hardcover" style={{ background: `linear-gradient(160deg, ${book.cover}, #0b1020)` }}>
                  <span className="foil" style={{ color: book.accent }}>
                    <BookGlyph icon={book.icon} />
                    <strong>{book.shelfTitle}</strong>
                  </span>
                  <i className="ribbon" />
                </div>
                <div className="library-copy">
                  <h3>{book.title}</h3>
                  <p>by {book.author}</p>
                  <div className="badge-row">
                    <span className={`status ${status.toLowerCase()}`}>{status}</span>
                    {mentorIds.has(book.id) && <span className="mentor-badge">Mentor's Pick</span>}
                  </div>
                  <div className="progress-line">
                    <span>Progress</span>
                    <strong>{pct}%</strong>
                  </div>
                  <div className="meter gold">
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  <p className="quote-count">
                    {quotes.unlocked} / {quotes.total} Quotes
                  </p>
                  <div className="diamond-row">
                    {book.quoteIds.map((id) => (
                      <i key={id} className={state.unlockedQuotes.includes(id) ? 'on' : ''} />
                    ))}
                  </div>
                </div>
              </button>
              <button
                type="button"
                className="author-link"
                onClick={() => (authorUnlocked ? openProfile(book.authorId) : openReader(book.id))}
              >
                {authorUnlocked && author?.portrait ? (
                  <img src={author.portrait} alt="" />
                ) : (
                  <span className="author-fallback">{monogram(book.author)}</span>
                )}
                <span>
                  <small>Author Trump Card</small>
                  <strong>{authorUnlocked ? book.author : 'Not yet collected'}</strong>
                </span>
              </button>
            </article>
          )
        })}
        {tab !== 'mentor' && BOOKS.filter((book) => !isUnlocked(state, book.unlock)).map((book) => (
          <article key={book.id} className={`library-card locked-card ${mentorIds.has(book.id) ? 'mentor-pick-card' : ''}`}>
            <div className="hardcover dim">
              <span className="foil">
                <BookGlyph icon={book.icon} />
                <strong>{book.shelfTitle}</strong>
              </span>
            </div>
            <div className="library-copy">
              <h3>{book.title}</h3>
              <p>Locked shelf</p>
              <span className="status locked">{unlockHint(book.unlock)}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

function ProfileView({ cardId }: { cardId: string }) {
  const { state, closeProfile, openReader, openVisit, upgrade, activateCard } = useGame()
  const card = CARD_BY_ID[cardId]
  const progress = state.cards[cardId]
  if (!card || !progress) return null
  const quotes = card.quoteIds.map((id) => QUOTE_BY_ID[id]).filter(Boolean)
  const unlockedQuotes = quotes.filter((quote) => state.unlockedQuotes.includes(quote.id))
  const nextCost = 40 + progress.level * 12
  const mastery = Math.round((progress.level / card.maxLevel) * 100)

  return (
    <div className="profile-layout">
      <section className="panel profile-card">
        <div className="profile-art">
          <Portrait src={card.portrait} name={card.name} />
          <span className="lv-chip">Lv. {card.canonicalLevel}</span>
          <span className="bond-chip">Bond Lv. {state.bonds[card.id] ?? 0}</span>
          <span className="rarity-chip">{card.rarity}</span>
          <Stars value={progress.stars} />
        </div>
        <h2>{card.name}</h2>
        <p className="muted">{card.role}</p>
        <p className="ngram-caption">{NGRAM_CAPTION}</p>
        <div className="affinity">
          <h3>Club Affinity</h3>
          {CLUBS.map((club) => {
            const value = card.affinity[club.id] ?? 40
            return (
              <div key={club.id} className="affinity-row">
                <ClubInsignia clubId={club.id} size={20} title={club.name} />
                <span>{club.name}</span>
                <div className="meter" style={{ ['--meter' as string]: club.color }}>
                  <span style={{ width: `${value}%` }} />
                </div>
                <strong>{value}%</strong>
              </div>
            )
          })}
        </div>
        <div className="profile-actions">
          <button type="button" className="btn gold" onClick={() => openVisit(card.id)}>
            Visit & Converse
          </button>
          <button type="button" className="btn gold" onClick={() => upgrade(card.id)}>
            Upgrade Card · {nextCost} Ink
          </button>
          <button type="button" className="btn ghost" onClick={() => activateCard(card.id)}>
            {state.activeCardId === card.id ? 'Active Card' : 'Set Active'}
          </button>
          <button type="button" className="btn ghost" onClick={closeProfile}>
            Back
          </button>
        </div>
      </section>

      <section className="panel profile-detail">
        <h2 className="section-label">Trump Card Attributes</h2>
        <div className="attr-grid">
          <article>
            <small>Quote Power</small>
            <strong>{(card.quotePower + progress.level * 18).toLocaleString()}</strong>
            <em>+{progress.level * 6} from mastery</em>
          </article>
          <article>
            <small>Exam Hint Bonus</small>
            <strong>+{card.examHint}%</strong>
            <em>Lyceum hint chance</em>
          </article>
          <article>
            <small>Literary Era</small>
            <strong>{card.era}</strong>
            <em>{card.eraYears}</em>
          </article>
          <article>
            <small>Canonical Level</small>
            <strong>Lv. {card.canonicalLevel}</strong>
            <em>
              Mastery {progress.level} / {card.maxLevel} · {mastery}%
            </em>
          </article>
        </div>
        <div className="meter gold">
          <span style={{ width: `${mastery}%` }} />
        </div>

        <h2 className="section-label">
          Signature Quotes · {unlockedQuotes.length} / {Math.max(quotes.length, 1)} Unlocked
        </h2>
        <div className="quote-list">
          {quotes.length === 0 && <p className="muted">{card.blurb}</p>}
          {quotes.map((quote) => {
            const open = state.unlockedQuotes.includes(quote.id)
            return (
              <article key={quote.id} className={open ? 'quote-item' : 'quote-item locked'}>
                <p>{open ? `“${quote.text}”` : '??? ??? ??? ???'}</p>
                <small>{open ? quote.source : 'Read the linked work to unlock'}</small>
                <span>{open ? '+40 XP' : '+60 XP'}</span>
              </article>
            )
          })}
        </div>

        <h2 className="section-label">Linked Works</h2>
        <div className="linked-works">
          {card.linkedBookIds.map((bookId) => {
            const book = BOOK_BY_ID[bookId]
            const pagesRead = state.books[bookId]?.pagesRead ?? 0
            const unlocked = isUnlocked(state, book.unlock)
            const quotes = quotesForBook(state, bookId)
            return (
              <button key={bookId} type="button" className="linked-work" onClick={() => unlocked && openReader(bookId)} disabled={!unlocked}>
                <div className="mini-cover" style={{ background: book.cover, color: book.accent }}>
                  <BookGlyph icon={book.icon} />
                </div>
                <div>
                  <strong>{book.title}</strong>
                  <small>
                    {unlocked
                      ? `${bookProgressPercent(book, pagesRead) >= 100 ? 'Completed' : 'Reading'} · ${quotes.unlocked} / ${quotes.total} quotes`
                      : unlockHint(book.unlock)}
                  </small>
                  <div className="meter gold">
                    <span style={{ width: `${unlocked ? bookProgressPercent(book, pagesRead) : 0}%` }} />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function ClubsScreen() {
  const { state, openQuill, openProfile } = useGame()
  const club = state.clubId ? CLUB_BY_ID[state.clubId] : null
  if (!club) {
    return (
      <div className="stack">
        <section className="panel parchment quill-banner focused-quill">
          <div className="quill-mark" aria-hidden="true">
            ✒
          </div>
          <div>
            <p className="kicker">The Talking Quill</p>
            <h2>Discover Your Club</h2>
            <p>Answer four questions and the Quill places you in one club, with its insignia, color, and professor mentor.</p>
            <button type="button" className="btn bronze" onClick={openQuill}>
              Begin the Sorting
            </button>
          </div>
        </section>
      </div>
    )
  }
  const professor = CARD_BY_ID[club.professorId]
  return (
    <div className="stack">
      <article className="panel club-card mine club-spotlight" style={{ ['--club' as string]: club.color }}>
        <header>
          <ClubInsignia clubId={club.id} size={72} title={club.name} />
          <div>
            <p className="kicker">Your Club</p>
            <h2>{club.name}</h2>
            <span className="your-club">One club per scholar</span>
          </div>
        </header>
        <p>{club.traits}</p>
        <p className="muted">{club.motto}</p>
        <button type="button" className="mentor-row" onClick={() => openProfile(club.professorId)}>
          <Portrait src={professor.portrait} name={professor.name} />
          <span>
            <strong>{club.professorName}</strong>
            <small>
              {club.specialty} · {club.gift}
            </small>
          </span>
        </button>
      </article>
      <MentorReading clubId={club.id} />
    </div>
  )
}

function LevelsScreen() {
  const { state, progress } = useGame()
  const [showStandings, setShowStandings] = useState(false)
  const points = curvePoints()
  const maxXp = points[points.length - 1]?.xp || 1
  const width = 640
  const height = 240
  const pad = { l: 42, r: 16, t: 18, b: 32 }
  const xFor = (level: number) => pad.l + ((level - 1) / (MAX_LEVEL - 1)) * (width - pad.l - pad.r)
  const yFor = (xp: number) => height - pad.b - (xp / maxXp) * (height - pad.t - pad.b)
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${xFor(point.level)} ${yFor(point.xp)}`).join(' ')
  const markerX = xFor(progress.level)
  const markerY = yFor(state.xp)
  const sources = [
    { key: 'books', label: 'Books Read', value: state.xpBySource.books, color: '#d4af37' },
    { key: 'quotes', label: 'Famous Quotes', value: state.xpBySource.quotes, color: '#b48cff' },
    { key: 'exams', label: 'Lyceum Exams', value: state.xpBySource.exams, color: '#4ea3ff' },
    { key: 'cards', label: 'Trump Cards', value: state.xpBySource.cards, color: '#3dcc7a' },
    { key: 'visits', label: 'First Visits', value: state.xpBySource.visits ?? 0, color: '#ffb86b' },
    { key: 'mailbox', label: 'Mailbox', value: state.xpBySource.mailbox ?? 0, color: '#e7b7c8' },
  ].filter((item) => item.value > 0 || (item.key !== 'cards' && item.key !== 'visits' && item.key !== 'mailbox'))
  const sourceTotal = Math.max(
    1,
    sources.reduce((sum, item) => sum + item.value, 0),
  )
  let cursor = 0
  const donut = sources.map((item) => {
    const start = cursor
    const portion = item.value / sourceTotal
    cursor += portion
    return { ...item, start, portion }
  })

  return (
    <div className="levels-layout">
      <PreviewLevelBar />
      <section className="panel axis-panel">
        <header className="panel-head">
          <h2>세 가지 학습 레벨</h2>
        </header>
        <p>
          문학 이해 Lv. {progress.literaryLevel} · {progress.sentencesRead}문장 · 다음 {progress.literaryNextThreshold}
        </p>
        <p>
          인물 이해 Lv. {progress.characterLevel} · {progress.collectedCardCount}장 · 다음 {progress.characterNextThreshold}
        </p>
        <p>
          영어 능숙도 {proficiencyStarText(progress.englishProficiency)} Lv. {progress.englishProficiency}
        </p>
      </section>
      <section className="panel">
        <header className="panel-head">
          <h2>Level & XP Progression Curve</h2>
          <span>Levels 1–30</span>
        </header>
        <svg className="curve" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Level 1 to 30 experience curve">
          <rect x="42" y="18" width="140" height="190" fill="rgba(78,163,255,0.08)" />
          <rect x="182" y="18" width="150" height="190" fill="rgba(212,175,55,0.08)" />
          <rect x="332" y="18" width="150" height="190" fill="rgba(180,140,255,0.08)" />
          <rect x="482" y="18" width="142" height="190" fill="rgba(255,122,69,0.08)" />
          <text x="50" y="34" className="tier-label">Novice Reader</text>
          <text x="190" y="34" className="tier-label">Bookkeeper</text>
          <text x="340" y="34" className="tier-label">Canon Scholar</text>
          <text x="490" y="34" className="tier-label">Peerless Scholar</text>
          <path d={path} fill="none" stroke="#7ec8ff" strokeWidth="3" />
          <circle cx={markerX} cy={markerY} r="7" fill="#7ec8ff" stroke="#fff" strokeWidth="2" />
          <text x="48" y="228" className="axis">Lv 1</text>
          <text x="300" y="228" className="axis">15</text>
          <text x="600" y="228" className="axis">30</text>
        </svg>
        <div className="you-callout">
          You · Level {progress.level}
          <small>{state.xp.toLocaleString()} XP total · {progress.rankName}</small>
        </div>
      </section>

      <section className="panel">
        <header className="panel-head">
          <h2>XP Sources</h2>
        </header>
        <div className="donut-wrap">
          <svg viewBox="0 0 120 120" className="donut" aria-label="XP sources breakdown">
            {donut.map((item) => {
              const r = 42
              const c = 2 * Math.PI * r
              return (
                <circle
                  key={item.key}
                  cx="60"
                  cy="60"
                  r={r}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="14"
                  strokeDasharray={`${item.portion * c} ${c}`}
                  strokeDashoffset={-item.start * c}
                  transform="rotate(-90 60 60)"
                />
              )
            })}
            <text x="60" y="58" textAnchor="middle" className="donut-total">
              {state.xp.toLocaleString()}
            </text>
            <text x="60" y="74" textAnchor="middle" className="donut-sub">
              TOTAL XP
            </text>
          </svg>
          <ul className="source-list">
            {sources.map((item) => (
              <li key={item.key}>
                <i style={{ background: item.color }} />
                <span>{item.label}</span>
                <strong>
                  {item.value.toLocaleString()} XP · {Math.round((item.value / sourceTotal) * 100)}%
                </strong>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel standings">
        <header className="panel-head">
          <h2>Four Clubs Standings</h2>
          <button type="button" className="text-btn" onClick={() => setShowStandings((value) => !value)}>
            {showStandings ? 'Hide sample standings' : 'Show sample standings'}
          </button>
        </header>
        <p className="muted">Sample club standings · Season 1. Kept aside so your own progress stays in view.</p>
        {showStandings && (
        <div className="standing-grid">
          {SAMPLE_STANDINGS.map((row, index) => {
            const club = CLUB_BY_ID[row.clubId]
            const mine = state.clubId === row.clubId
            return (
              <article key={row.clubId} className={`standing-card ${mine ? 'mine' : ''}`} style={{ ['--club' as string]: club.color }}>
                <header>
                  <ClubInsignia clubId={club.id} size={36} title={club.name} />
                  <div>
                    <h3>{club.name}</h3>
                    <small>{row.members} members</small>
                  </div>
                  <strong>#{index + 1}</strong>
                </header>
                {mine && <span className="your-club">Your Club</span>}
                <p>
                  Avg Level <b>{row.avgLevel}</b>
                </p>
                <div className="meter" style={{ ['--meter' as string]: club.color }}>
                  <span style={{ width: `${(row.avgLevel / 20) * 100}%` }} />
                </div>
                <p>
                  Avg Books Read <b>{row.avgBooks}</b>
                </p>
              </article>
            )
          })}
        </div>
        )}
      </section>
    </div>
  )
}

function LyceumScreen() {
  const { state } = useGame()
  const [activeExam, setActiveExam] = useState<ExamId | null>(null)
  if (activeExam) {
    return <ExamRunner exam={activeExam} onExit={() => setActiveExam(null)} />
  }
  const exams: { id: ExamId; title: string; detail: string; count: number }[] = [
    { id: 'prelim', title: 'Preliminary Exam', detail: '10 untimed questions. 6 correct unlocks the Midterm. 9 or more earns a Life Token.', count: 10 },
    { id: 'midterm', title: 'Midterm Exam', detail: '15 timed questions. Life Tokens forgive a wrong answer. 10 correct unlocks the Final.', count: 15 },
    { id: 'final', title: 'Final Exam', detail: '20 timed questions. You begin with 3 Life Tokens. 14 correct completes the trial.', count: 20 },
  ]
  return (
    <div className="stack">
      <section className="panel lyceum-hero">
        <p className="kicker">Lyceum of Wisdom</p>
        <h2>Exam Hall</h2>
        <p>Match famous lines, complete quotations, and prove your reading across the canon. Life Tokens: {state.lifeTokens}.</p>
      </section>
      <div className="exam-grid">
        {exams.map((exam) => {
          const open = examUnlocked(state, exam.id)
          const record = state.exams[exam.id]
          return (
            <article key={exam.id} className={`panel exam-card ${open ? '' : 'is-locked'}`}>
              <h3>{exam.title}</h3>
              <p>{exam.detail}</p>
              <small>
                Best {record.bestScore} / {exam.count} · {record.passed ? 'Passed' : open ? 'Open' : 'Locked'}
              </small>
              <button type="button" className="btn gold" disabled={!open} onClick={() => setActiveExam(exam.id)}>
                {record.attempts > 0 ? 'Sit Again' : 'Enter Hall'}
              </button>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function ExamRunner({ exam, onExit }: { exam: ExamId; onExit: () => void }) {
  const { state, finishExam } = useGame()
  const [questions] = useState(() => shuffleQuestions(Date.now() + exam.length).slice(0, examQuestionCount(exam)))
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [tokens, setTokens] = useState(exam === 'final' ? 3 : state.lifeTokens)
  const [seconds, setSeconds] = useState(examTimeLimit(exam, 0) ?? 0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [result, setResult] = useState<{ passed: boolean; earnedToken: boolean } | null>(null)
  const question = questions[index]
  const limit = examTimeLimit(exam, index)
  const hintCard = state.activeCardId ? CARD_BY_ID[state.activeCardId] : null
  const hintChance = hintCard ? hintCard.examHint + state.cards[hintCard.id].level : 0
  const showHint = hintCard && (index * 17 + hintChance) % 100 < hintChance

  useEffect(() => {
    if (done || limit == null || feedback) return
    setSeconds(limit)
    const timer = window.setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          window.clearInterval(timer)
          handleAnswer(-1)
          return 0
        }
        return value - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
    // handleAnswer is recreated each render; timer should reset per question.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, done, limit, feedback])

  function advance(nextScore: number) {
    if (index + 1 >= questions.length) {
      const outcome = finishExam(exam, nextScore, questions.length)
      setResult(outcome)
      setDone(true)
      return
    }
    setIndex((value) => value + 1)
    setFeedback(null)
  }

  function handleAnswer(choice: number) {
    if (feedback || done) return
    const correct = choice === question.answer
    if (correct) {
      const nextScore = score + 1
      setScore(nextScore)
      setFeedback('Correct. The line holds.')
      window.setTimeout(() => advance(nextScore), 700)
      return
    }
    if (tokens > 0 && exam !== 'prelim') {
      setFeedback('A Life Token may forgive this miss.')
      return
    }
    setFeedback(`Not quite. Answer: ${question.choices[question.answer]}`)
    window.setTimeout(() => advance(score), 900)
  }

  function forgive() {
    const nextScore = score + 1
    setTokens((value) => value - 1)
    setScore(nextScore)
    setFeedback('Life Token spent. The miss is forgiven.')
    window.setTimeout(() => advance(nextScore), 700)
  }

  if (done && result) {
    return (
      <section className="panel exam-result">
        <p className="kicker">{exam} exam</p>
        <h2>{result.passed ? 'The hall accepts your paper' : 'The hall asks you to read again'}</h2>
        <p>
          Score {score} / {questions.length}. Pass mark {examPassMark(exam)}.
        </p>
        {result.earnedToken && <p>A Life Token has been added to your purse.</p>}
        <button type="button" className="btn gold" onClick={onExit}>
          Return to the Lyceum
        </button>
      </section>
    )
  }

  return (
    <section className="panel exam-runner">
      <header className="panel-head">
        <h2>
          {exam} · Question {index + 1} / {questions.length}
        </h2>
        <span>
          Score {score} · Tokens {tokens}
          {limit != null ? ` · ${seconds}s` : ' · Untimed'}
        </span>
      </header>
      {limit != null && (
        <div className="meter gold">
          <span style={{ width: `${(seconds / limit) * 100}%` }} />
        </div>
      )}
      <p className="exam-topic">{question.topic}</p>
      <h3>{question.prompt}</h3>
      {showHint && <p className="hint">Active card hint: consider {question.topic}.</p>}
      <div className="choice-grid">
        {question.choices.map((choice, choiceIndex) => (
          <button key={choice} type="button" className="choice" onClick={() => handleAnswer(choiceIndex)} disabled={Boolean(feedback)}>
            {choice}
          </button>
        ))}
      </div>
      {feedback && <p className="feedback">{feedback}</p>}
      {feedback === 'A Life Token may forgive this miss.' && (
        <div className="profile-actions">
          <button type="button" className="btn gold" onClick={forgive}>
            Spend Life Token
          </button>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setFeedback(`Not quite. Answer: ${question.choices[question.answer]}`)
              window.setTimeout(() => advance(score), 700)
            }}
          >
            Accept the miss
          </button>
        </div>
      )}
      <button type="button" className="text-btn" onClick={onExit}>
        Leave the hall
      </button>
    </section>
  )
}

function ReaderModal({ bookId }: { bookId: string }) {
  const { state, closeReader, collectBookPage, lastProficiencyNotice, progress } = useGame()
  const book = BOOK_BY_ID[bookId]
  const pagesRead = state.books[bookId]?.pagesRead ?? 0
  const [cursor, setCursor] = useState(() => Math.min(pagesRead, Math.max(book.pages.length - 1, 0)))
  const [difficulty, setDifficulty] = useState<number | null>(null)
  const page = book.pages[cursor]
  const canCollect = cursor === pagesRead && pagesRead < book.pages.length
  const quote = page?.quoteId ? QUOTE_BY_ID[page.quoteId] : null
  const quoteOpen = quote ? state.unlockedQuotes.includes(quote.id) : false

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={book.title}>
      <div className="modal reader">
        <header>
          <div>
            <p className="kicker">{book.author}</p>
            <h2>{book.title}</h2>
          </div>
          <button type="button" className="btn ghost" onClick={closeReader}>
            Close
          </button>
        </header>
        <div className="reader-page">
          <small>
            Page {cursor + 1} of {book.pages.length}
          </small>
          <h3>{page.heading}</h3>
          <p>{page.text}</p>
          {quote && (
            <blockquote className={quoteOpen ? 'found' : ''}>
              {quoteOpen || canCollect ? `“${quote.text}”` : 'A famous line waits on this page.'}
              <cite>{quote.source}</cite>
            </blockquote>
          )}
        </div>
        {canCollect && <DifficultyRating value={difficulty} onChange={setDifficulty} />}
        {lastProficiencyNotice && (
          <p className="proficiency-confirm" data-proficiency-confirm="true" role="status">
            {lastProficiencyNotice} Lv. {progress.englishProficiency}
          </p>
        )}
        <footer>
          <button type="button" className="btn ghost" disabled={cursor === 0} onClick={() => setCursor((value) => value - 1)}>
            Previous
          </button>
          {canCollect ? (
            <button
              type="button"
              className="btn gold"
              disabled={!difficulty}
              onClick={() => {
                if (!difficulty) return
                collectBookPage(bookId, difficulty)
                setDifficulty(null)
                setCursor((value) => Math.min(value + 1, book.pages.length - 1))
              }}
            >
              Collect Page · +12 XP
            </button>
          ) : (
            <button
              type="button"
              className="btn gold"
              disabled={cursor >= Math.min(pagesRead, book.pages.length - 1)}
              onClick={() => setCursor((value) => Math.min(value + 1, book.pages.length - 1))}
            >
              Next Page
            </button>
          )}
        </footer>
      </div>
    </div>
  )
}

function VisitModal({ cardId }: { cardId: string }) {
  const { state, closeVisit } = useGame()
  const card = CARD_BY_ID[cardId]
  const dialogue = dialogueFor(cardId)
  const [topicId, setTopicId] = useState<string | null>(null)
  if (!card || !dialogue) return null
  const club = card.clubId ? CLUB_BY_ID[card.clubId] : null
  const topic = dialogue.topics.find((item) => item.id === topicId)
  const speech = topic
    ? topic.id === 'club'
      ? `${topic.reply} ${clubAdvice(state.clubId)}`
      : topic.reply
    : [mailboxContinuity(cardId, state.letters ?? {}, state.clubId), greetingFor(cardId, state.clubId)]
        .filter(Boolean)
        .join(' ')
  const visited = (state.visitedCardIds ?? []).includes(cardId)

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`Visit ${card.name}`}>
      <div className="modal visit-modal">
        <header className="visit-head">
          <Portrait src={card.portrait} name={card.name} />
          <div>
            <p className="kicker">{card.role}</p>
            <h2>{card.name}</h2>
            <p className="muted">
              Lv. {card.canonicalLevel}
              {club ? ` · ${club.name}` : ''}
              {card.specialty ? ` · ${card.specialty}` : ''}
            </p>
            {visited && <span className="visit-badge">First Visit Bonus claimed</span>}
          </div>
          <button type="button" className="btn ghost" onClick={closeVisit}>
            Farewell
          </button>
        </header>
        <blockquote className="speech-box">
          <p>{speech}</p>
        </blockquote>
        <div className="visit-topics">
          {dialogue.topics.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`choice ${topicId === item.id ? 'on' : ''}`}
              onClick={() => setTopicId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function QuillModal() {
  const { closeQuill, chooseClub } = useGame()
  const [step, setStep] = useState(0)
  const [scores, setScores] = useState<Record<ClubId, number>>({ cipher: 0, echo: 0, scales: 0, loom: 0 })
  const [revealed, setRevealed] = useState<ClubId | null>(null)
  const question = SORTING_QUESTIONS[step]

  function pick(clubId: ClubId) {
    const next = { ...scores, [clubId]: scores[clubId] + 1 }
    setScores(next)
    if (step + 1 < SORTING_QUESTIONS.length) {
      setStep(step + 1)
      return
    }
    const winner = (Object.entries(next) as [ClubId, number][]).sort((a, b) => b[1] - a[1])[0][0]
    setRevealed(winner)
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Talking Quill">
      <div className="modal quill-modal">
        {!revealed ? (
          <>
            <p className="kicker">The Talking Quill · {step + 1} of 4</p>
            <h2>{question.prompt}</h2>
            <div className="choice-grid">
              {question.options.map((option) => (
                <button key={option.label} type="button" className="choice" onClick={() => pick(option.clubId)}>
                  {option.label}
                </button>
              ))}
            </div>
            <button type="button" className="text-btn" onClick={closeQuill}>
              Not yet
            </button>
          </>
        ) : (
          <div className="quill-reveal">
            <ClubInsignia clubId={revealed} size={84} title={CLUB_BY_ID[revealed].name} />
            <p className="kicker">The Quill has chosen</p>
            <h2>{CLUB_BY_ID[revealed].name}</h2>
            <p>
              Mentor {CLUB_BY_ID[revealed].professorName}. {CLUB_BY_ID[revealed].motto}.
            </p>
            <button type="button" className="btn gold" onClick={() => chooseClub(revealed)}>
              Enter the Club
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <GameProvider>
      <AppShell />
    </GameProvider>
  )
}

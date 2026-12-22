import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { BOOKS, BOOK_BY_ID, CARD_BY_ID, CARDS, QUOTE_BY_ID, byCanonicalLevel } from './data/catalog'
import { clubAdvice, dialogueFor, greetingFor } from './data/dialogue'
import { CLUB_BY_ID, CLUBS, SAMPLE_STANDINGS } from './data/clubs'
import { mentorPicks } from './data/recommendations'
import { examPassMark, examQuestionCount, examTimeLimit, shuffleQuestions } from './data/questions'
import { SORTING_QUESTIONS } from './data/sorting'
import { CARD_XP, cardCanUnlock, examUnlocked, isUnlocked, quotesForBook, unlockGoal, unlockHint, bookProgressPercent } from './game/state'
import { CLUBS_ENABLED, DEV_MODE, visibleClubId } from './game/flags'
import { curvePoints, MAX_LEVEL } from './game/xp'
import type { CardDef, ClubId, ExamId, LibraryTab, Screen } from './types'
import { ARIA, mailboxContinuity, unreadLetterCount } from './data/letters'
import { GameProvider, useGame } from './ui/GameContext'
import { BookGlyph, ClubInsignia, NavIcon, Portrait, Stars, monogram } from './ui/Insignia'
import { DifficultyRating, MailboxScreen, PreviewLevelBar } from './ui/Mailbox'
import { PersonalLibrary } from './ui/PersonalLibrary'
import { XpBurst } from './ui/Celebration'
import { HelixMeter, StoryPlayer } from './ui/StoryPlayer'
import { helixOf, VERONA_M1, veronaOf } from './game/verona'
import { TUTORIAL_SCREENS } from './game/tutorial'
import { shouldShowOpening } from './game/opening'
import { OnlineProvider } from './online/OnlineSave'
import { ConflictSheet, PrivacySheet, SaveSection } from './ui/SaveSettings'
import type { OpeningExit } from './ui/Opening'

// The opening sequence loads in its own chunk, only when it plays.
const Opening = lazy(() => import('./ui/Opening').then((module) => ({ default: module.Opening })))

/** Fame label from the card's Google Books Ngram rank (shown in the card detail only, never as a level). */
function fameLabel(canonicalLevel: number): string {
  if (canonicalLevel >= 55) return 'Legendary'
  if (canonicalLevel >= 45) return 'Celebrated'
  if (canonicalLevel >= 35) return 'Renowned'
  return 'Known'
}

const NAV: { id: Screen; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'library', label: 'Library' },
  { id: 'mailbox', label: 'Mailbox' },
  { id: 'profile', label: 'Profile' },
  ...(CLUBS_ENABLED ? [{ id: 'clubs' as Screen, label: 'Clubs' }] : []),
]

const SCREEN_TITLE: Record<Screen, string> = {
  home: 'Personal Library',
  persons: 'Profile',
  mailbox: 'Mailbox',
  library: 'Library',
  lyceum: 'Lyceum',
  clubs: 'Clubs',
  levels: 'Profile',
  profile: 'Profile',
}

/** The bottom-bar tab that is lit for each screen (screens folded into another tab light that tab). */
function navTabFor(screen: Screen): Screen {
  if (screen === 'persons' || screen === 'levels') return 'profile'
  if (screen === 'clubs') return CLUBS_ENABLED ? 'clubs' : 'profile'
  if (screen === 'lyceum') return 'library'
  return screen
}

function AppShell() {
  const game = useGame()
  const [opening, setOpening] = useState(shouldShowOpening)
  const closeOpening = (exit: OpeningExit) => {
    setOpening(false)
    game.setScreen('home')
    if (exit === 'story') game.openStory()
  }
  const { state, progress, screen } = game
  const title = game.profileCardId ? 'Card Profile' : SCREEN_TITLE[screen]
  const xpPct = progress.xpForLevel === 0 ? 100 : Math.round((progress.xpIntoLevel / progress.xpForLevel) * 100)
  const unread = unreadLetterCount({ ...state, clubId: visibleClubId(state.clubId) })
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
          <div className={`level-badge ${game.celebration?.leveledUp ? 'level-up' : ''}`} data-axis="player">
            <small>Lv</small>
            <span>{progress.level}</span>
          </div>
          <div className="identity-copy">
            <strong className="scholar-name">{state.playerName}</strong>
            <em>{progress.rankName}</em>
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
          {DEV_MODE && (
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
          )}
          <div className="stat-pills">
            <span className="pill">◆ {state.ink.toLocaleString()} Ink</span>
          </div>
        </div>
      </header>

      <main className="stage">
        {game.profileCardId ? (
          <ProfileView cardId={game.profileCardId} />
        ) : (
          <>
            {screen === 'home' && <HomeScreen />}
            {(screen === 'profile' || screen === 'persons' || screen === 'levels' || (screen === 'clubs' && !CLUBS_ENABLED)) && <ProfileScreen />}
            {screen === 'mailbox' && <MailboxScreen />}
            {screen === 'library' && <LibraryScreen />}
            {screen === 'lyceum' && <LyceumScreen />}
            {screen === 'clubs' && CLUBS_ENABLED && <ClubsScreen />}
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Main">
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={[
              navTabFor(screen) === item.id && !game.profileCardId ? 'active' : '',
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
      {game.storyOpen && !opening && <StoryPlayer missionId={VERONA_M1} />}
      {opening && (
        <Suspense fallback={<div className="opening" aria-busy="true" />}>
          <Opening onDone={closeOpening} />
        </Suspense>
      )}
      {CLUBS_ENABLED && game.quillOpen && <QuillModal />}
      <PrivacySheet />
      <ConflictSheet />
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
  const { state } = useGame()
  const cleared = veronaOf(state).clearedMissions.includes(VERONA_M1)
  // One primary card: the next Verona step until Mission 1 is cleared, then the Talking Quill's advice.
  return (
    <>
      {!cleared && <VeronaGate />}
      <PersonalLibrary showGuide={cleared} />
    </>
  )
}

/** Entry to the Verona campaign: the current mission, its goal and one Continue button. */
/** "1 card", "3 cards". */
function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

function VeronaGate() {
  const { state, openStory } = useGame()
  const verona = veronaOf(state)
  const cleared = verona.clearedMissions.includes(VERONA_M1)
  const started = verona.currentMissionId === VERONA_M1 && verona.currentScreenId !== null && verona.currentScreenId !== TUTORIAL_SCREENS[0]
  const status = cleared ? 'Mission 1 cleared · You met Juliet' : verona.introDone ? 'Goal: Meet Juliet' : 'Prologue'
  return (
    <section className="panel verona-gate" aria-label="Verona">
      <div className="verona-gate-copy">
        <p className="kicker">Verona · Romeo and Juliet</p>
        <h2>{cleared ? 'Mission 1 cleared' : verona.introDone ? 'Mission 1' : 'The story begins'}</h2>
        <small>{status}</small>
      </div>
      {(verona.introDone || cleared) && <HelixMeter helix={helixOf(state)} compact />}
      {cleared ? (
        <p className="verona-gate-next">Mission 2 opens soon</p>
      ) : (
        <button type="button" className="btn gold" onClick={openStory}>
          {started ? 'Continue' : 'Start'}
        </button>
      )}
    </section>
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

/**
 * Collected cards first, then at most three locked cards, each with one goal.
 * While cards are on hold, a gallery shows everyone the player may meet later.
 */
function MyCards() {
  const { state, openProfile, openVisit } = useGame()
  const shown = CARDS.filter((card) => CLUBS_ENABLED || card.kind !== 'professor')
  const collected = shown.filter((card) => state.cards[card.id]?.unlocked).sort(byCanonicalLevel)
  const characters = shown.filter((card) => card.kind === 'character' && !state.cards[card.id]?.unlocked && !cardCanUnlock(card))
  const authors = shown.filter((card) => card.kind === 'author' && !state.cards[card.id]?.unlocked && !cardCanUnlock(card))
  const locked = shown
    .filter((card) => !state.cards[card.id]?.unlocked && cardCanUnlock(card))
    // Story cards first (the current mission's reward), then the gentlest goals.
    .sort((a, b) => Number(b.unlock.type === 'campaign') - Number(a.unlock.type === 'campaign') || a.canonicalLevel - b.canonicalLevel)
    .slice(0, 3)

  return (
    <section className="my-cards" aria-label="My Cards">
      <h2 className="section-label">My Cards · {collected.length}</h2>
      <div className="person-grid">
        <article className="person-card mentor-card">
          <div className="person-open">
            <div className="person-art">
              <Portrait name={ARIA.name} />
            </div>
            <div className="person-body">
              <h3>{ARIA.name}</h3>
              <small>Master · Sends your mission letters</small>
            </div>
          </div>
        </article>
        {collected.map((card) => (
          <article key={card.id} className="person-card">
            <button type="button" className="person-open" onClick={() => openProfile(card.id)}>
              <div className="person-art">
                <Portrait src={card.portrait} name={card.name} />
                {(state.bonds[card.id] ?? 0) > 0 && <span className="bond-chip">Bond {state.bonds[card.id]}</span>}
              </div>
              <div className="person-body">
                <h3>{card.name}</h3>
                <small>{card.role}</small>
                <Stars value={state.cards[card.id].stars} />
              </div>
            </button>
            <button type="button" className="visit-chip" onClick={() => openVisit(card.id)}>
              Visit
            </button>
          </article>
        ))}
      </div>
      {locked.length > 0 && (
        <>
          <h2 className="section-label">Next Cards</h2>
          <ul className="next-cards">
            {locked.map((card) => (
              <li key={card.id} className="next-card">
                <span className="locked-art" aria-hidden="true">
                  🔒
                </span>
                <span>
                  <strong>{card.unlock.type === 'campaign' ? card.name : 'Locked Card'}</strong>
                  <small>{unlockGoal(state, card.unlock)}</small>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <MeetLaterGallery title="Characters you may meet" cards={characters} onOpen={openProfile} />
      <MeetLaterGallery title="Authors you may meet" cards={authors} onOpen={openProfile} />
    </section>
  )
}

/** Cards the player cannot earn yet, to look at: portrait, name and role; tap for the full profile. */
function MeetLaterGallery({ title, cards, onOpen }: { title: string; cards: CardDef[]; onOpen: (cardId: string) => void }) {
  if (cards.length === 0) return null
  return (
    <>
      <h2 className="section-label">
        {title} · {cards.length}
      </h2>
      <div className="person-grid meet-later">
        {[...cards].sort(byCanonicalLevel).map((card) => (
          <article key={card.id} className="person-card not-met">
            <button type="button" className="person-open" onClick={() => onOpen(card.id)}>
              <div className="person-art">
                <Portrait src={card.portrait} name={card.name} />
                <span className="not-met-chip">Not met yet</span>
              </div>
              <div className="person-body">
                <h3>{card.name}</h3>
                <small>{card.role}</small>
              </div>
            </button>
          </article>
        ))}
      </div>
    </>
  )
}

// Mission reward (verona-m1.json), plus Juliet's card when cards can be earned.
const VERONA_M1_XP = 50 + (cardCanUnlock(CARD_BY_ID.juliet) ? CARD_XP : 0)

/** Profile: who you are, one level, the current mission, your cards; the rest behind "자세히 보기". */
function ProfileScreen() {
  const { state, progress } = useGame()
  const [details, setDetails] = useState(false)
  const verona = veronaOf(state)
  const cleared = verona.clearedMissions.includes(VERONA_M1)
  const xpPct = progress.xpForLevel === 0 ? 100 : Math.round((progress.xpIntoLevel / progress.xpForLevel) * 100)
  const toNext = Math.max(0, progress.xpForLevel - progress.xpIntoLevel)
  const cardCount = CARDS.filter((card) => (CLUBS_ENABLED || card.kind !== 'professor') && state.cards[card.id]?.unlocked).length
  const skillCount = (state.skills ?? []).length
  const nextLine =
    progress.level >= MAX_LEVEL
      ? 'Peerless Scholar · Top level'
      : `${toNext.toLocaleString()} XP to Lv. ${progress.level + 1}${cleared ? '' : ` · Clear Verona Mission 1 for +${VERONA_M1_XP}`}`

  return (
    <div className="stack profile-page">
      <section className="panel profile-summary">
        <div className="profile-who">
          <div className="level-badge" data-axis="player">
            <small>Lv</small>
            <span>{progress.level}</span>
          </div>
          <div>
            <h2>{state.playerName}</h2>
            <em>{progress.rankName}</em>
          </div>
        </div>
        <div className="xp-track" aria-label="Experience toward next level">
          <span style={{ width: `${xpPct}%` }} />
        </div>
        <p className="profile-next">{nextLine}</p>
        {verona.introDone && <HelixMeter helix={helixOf(state)} />}
        <p className="profile-counts">
          {plural(cardCount, 'card')} · {plural(skillCount, 'skill')} · {plural(progress.sentencesRead, 'sentence')}
        </p>
      </section>

      <VeronaGate />

      <MyCards />

      <button type="button" className="btn ghost details-toggle" aria-expanded={details} onClick={() => setDetails((value) => !value)}>
        {details ? 'Show less' : 'Show details'}
      </button>
      {details && <ProfileDetails />}

      <SaveSection />
    </div>
  )
}

function LibraryScreen() {
  const { state, openReader, openProfile, setScreen } = useGame()
  const [tab, setTab] = useState<LibraryTab>('recent')
  const unlocked = BOOKS.filter((book) => isUnlocked(state, book.unlock))
  const completed = unlocked.filter((book) => (state.books[book.id]?.pagesRead ?? 0) >= book.pages.length)
  const reading = unlocked.filter((book) => {
    const pages = state.books[book.id]?.pagesRead ?? 0
    return pages > 0 && pages < book.pages.length
  })
  const recent = [...unlocked].sort((a, b) => (state.books[b.id]?.lastReadAt ?? 0) - (state.books[a.id]?.lastReadAt ?? 0))
  const club = state.clubId && CLUBS_ENABLED ? CLUB_BY_ID[state.clubId] : null
  const mentorIds = new Set(club ? mentorPicks(club.id).map((pick) => pick.bookId) : [])
  const mentorBooks = BOOKS.filter((book) => mentorIds.has(book.id))
  const shown = tab === 'completed' ? completed : tab === 'reading' ? reading : tab === 'mentor' ? mentorBooks.filter((book) => isUnlocked(state, book.unlock)) : recent
  const authors = new Set(unlocked.map((book) => book.authorId)).size

  return (
    <div className="stack">
      <VeronaGate />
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
          <span className="pill">▣ {state.pagesCollected} Pages</span>
          <button type="button" className="pill pill-link" onClick={() => setScreen('lyceum')}>
            Exam Hall
          </button>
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
  // Open each profile at its portrait, not wherever the list was scrolled to.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [cardId])
  if (!card || !progress) return null
  const quotes = card.quoteIds.map((id) => QUOTE_BY_ID[id]).filter(Boolean)
  const unlockedQuotes = quotes.filter((quote) => state.unlockedQuotes.includes(quote.id))
  const nextCost = 40 + progress.level * 12
  const mastery = Math.round((progress.level / card.maxLevel) * 100)
  // A card the player has not met yet can be looked at, but not visited, upgraded or used.
  const met = progress.unlocked

  return (
    <div className="profile-layout">
      <section className="panel profile-card">
        <div className="profile-art">
          <Portrait src={card.portrait} name={card.name} />
          <span className="lv-chip">{fameLabel(card.canonicalLevel)}</span>
          {met ? <span className="bond-chip">Bond {state.bonds[card.id] ?? 0}</span> : <span className="bond-chip not-met-chip">Not met yet</span>}
          <span className="rarity-chip">{card.rarity}</span>
          {met && <Stars value={progress.stars} />}
        </div>
        <h2>{card.name}</h2>
        <p className="muted">{card.role}</p>
        {!met && <p className="profile-blurb">{card.blurb}</p>}
        {!met && <p className="muted not-met-note">You have not met {card.name} yet. This story opens in a later chapter.</p>}
        <p className="ngram-caption">Fame is ranked with Google Books Ngram.</p>
        {CLUBS_ENABLED && (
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
        )}
        {!met ? (
          <div className="profile-actions">
            <button type="button" className="btn ghost" onClick={closeProfile}>
              Back
            </button>
          </div>
        ) : (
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
        )}
      </section>

      <section className="panel profile-detail">
        <h2 className="section-label">{met ? 'Trump Card Attributes' : 'About'}</h2>
        <div className="attr-grid">
          {met && (
          <>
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
          </>
          )}
          <article>
            <small>Literary Era</small>
            <strong>{card.era}</strong>
            <em>{card.eraYears}</em>
          </article>
          <article>
            <small>Fame</small>
            <strong>{fameLabel(card.canonicalLevel)}</strong>
            {met && (
            <em>
              Mastery {progress.level} / {card.maxLevel} · {mastery}%
            </em>
            )}
          </article>
        </div>
        {met && (
        <div className="meter gold">
          <span style={{ width: `${mastery}%` }} />
        </div>
        )}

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

/** "자세히 보기" on the Profile: collections, the XP curve, XP sources (and club standings when clubs return). */
function ProfileDetails() {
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
    { key: 'campaign', label: 'Verona Campaign', value: state.xpBySource.campaign ?? 0, color: '#e2504f' },
  ].filter((item) => item.value > 0 || (item.key !== 'cards' && item.key !== 'visits' && item.key !== 'mailbox' && item.key !== 'campaign'))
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
      {DEV_MODE && <PreviewLevelBar />}
      <section className="panel axis-panel">
        <header className="panel-head">
          <h2>Collection</h2>
        </header>
        <p>{plural(progress.sentencesRead, 'sentence')} · {plural(CARDS.filter((card) => (CLUBS_ENABLED || card.kind !== 'professor') && state.cards[card.id]?.unlocked).length, 'card')} · {plural(progress.booksUnlocked, 'book')} · {plural(progress.quotesUnlocked, 'quote')}</p>
        <p>{state.pagesCollected} Pages</p>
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

      {CLUBS_ENABLED && (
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
      )}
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
  const club = card.clubId && CLUBS_ENABLED ? CLUB_BY_ID[card.clubId] : null
  const clubId = visibleClubId(state.clubId)
  // With clubs off, the "Advice for my Club" topic is hidden (Juliet's own advice topic stays).
  const topics = dialogue.topics.filter((item) => CLUBS_ENABLED || item.label !== 'Advice for my Club')
  const topic = topics.find((item) => item.id === topicId)
  const speech = topic
    ? topic.id === 'club' && CLUBS_ENABLED
      ? `${topic.reply} ${clubAdvice(clubId)}`
      : topic.reply
    : [mailboxContinuity(cardId, state.letters ?? {}, clubId, state.campaigns?.verona, state.helix), greetingFor(cardId, clubId)]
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
              {fameLabel(card.canonicalLevel)}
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
          {topics.map((item) => (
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
      <OnlineProvider>
        <AppShell />
      </OnlineProvider>
    </GameProvider>
  )
}

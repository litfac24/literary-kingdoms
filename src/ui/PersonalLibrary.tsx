import { BOOKS, CARD_BY_ID, CARDS } from '../data/catalog'
import { CLUB_BY_ID } from '../data/clubs'
import { lettersForClub } from '../data/letters'
import { CLUBS_ENABLED, DEV_MODE, visibleClubId } from '../game/flags'
import { guideAdvice, libraryTierFromLevels, libraryTierName, type LibraryTier } from '../game/library'
import { isUnlocked } from '../game/state'
import { useGame } from './GameContext'
import { BookGlyph, Portrait } from './Insignia'
import { PreviewLevelBar } from './Mailbox'

const TIER_CHOICES: { id: LibraryTier | null; label: string }[] = [
  { id: null, label: 'Real library' },
  { id: 1, label: 'Library 1' },
  { id: 2, label: 'Library 2' },
  { id: 3, label: 'Library 3' },
]

export function PersonalLibrary({ showGuide = true }: { showGuide?: boolean }) {
  const game = useGame()
  const { state, progress, displayProficiency, previewLibraryTier, setPreviewLibraryTier } = game
  const clubId = visibleClubId(state.clubId)
  const club = clubId ? CLUB_BY_ID[clubId] : null
  const professor = club ? CARD_BY_ID[club.professorId] : null
  const realTier = libraryTierFromLevels(progress.literaryLevel, progress.characterLevel)
  const tier = previewLibraryTier ?? realTier
  const letters = lettersForClub(clubId)
  const unreadLetter = letters.find((letter) => (state.letters[letter.id]?.status ?? 'unread') === 'unread') ?? null
  const awaitingLetter = letters.find((letter) => state.letters[letter.id]?.status === 'read') ?? null
  const unvisited = CARDS.find(
    (card) => card.kind !== 'professor' && state.cards[card.id]?.unlocked && !(state.visitedCardIds ?? []).includes(card.id),
  )
  const unlockedBooks = BOOKS.filter((book) => isUnlocked(state, book.unlock))
  const nextBook =
    unlockedBooks.find((book) => (state.books[book.id]?.pagesRead ?? 0) < book.pages.length) ?? unlockedBooks[0] ?? null
  const advice = guideAdvice({
    // With clubs switched off the Quill never sends the player to be sorted.
    clubChosen: Boolean(club) || !CLUBS_ENABLED,
    englishLevel: displayProficiency,
    unread: unreadLetter ? { id: unreadLetter.id, senderName: unreadLetter.senderName } : null,
    awaiting: awaitingLetter ? { id: awaitingLetter.id } : null,
    unvisited: unvisited ? { id: unvisited.id, name: unvisited.name } : null,
    nextBookId: nextBook?.id ?? null,
  })
  const featured =
    (state.activeCardId && state.cards[state.activeCardId]?.unlocked && (CLUBS_ENABLED || CARD_BY_ID[state.activeCardId]?.kind !== 'professor')
      ? CARD_BY_ID[state.activeCardId]
      : null) ??
    unvisited ??
    CARDS.find((card) => card.kind !== 'professor' && state.cards[card.id]?.unlocked) ??
    null
  const shelfCount = tier === 1 ? 3 : tier === 2 ? 5 : 7
  const shelfBooks = unlockedBooks.slice(0, shelfCount)
  const gallery = CARDS.filter((card) => card.kind !== 'professor' && state.cards[card.id]?.unlocked).slice(0, tier === 3 ? 4 : tier === 2 ? 2 : 0)

  function runGuide() {
    if (advice.action === 'sort') {
      game.openQuill()
      return
    }
    if (advice.action === 'letter' && advice.letterId) {
      game.openMailbox({ letterId: advice.letterId, tab: advice.priority === 2 ? 'awaiting' : 'unread' })
      return
    }
    if (advice.action === 'visit' && advice.cardId) {
      game.openVisit(advice.cardId)
      return
    }
    if (advice.action === 'read' && advice.bookId) {
      game.openReader(advice.bookId)
      return
    }
    game.setScreen('lyceum')
  }

  return (
    <div className="personal-library" data-library-tier={tier} data-real-tier={realTier}>
      {showGuide && (
      <section className="guide-banner" data-guide-priority={advice.priority}>
        <div className="guide-portraits">
          {professor ? <Portrait src={professor.portrait} name={professor.name} /> : <span className="quill-mark small">✒</span>}
          <span className="quill-emblem" aria-hidden="true">
            ✒
          </span>
        </div>
        <div className="guide-copy">
          <p className="kicker">{club ? `${club.professorName} · The Talking Quill` : 'The Talking Quill'}</p>
          <p data-guide-text="true">{advice.text}</p>
        </div>
        <button type="button" className="btn gold" data-guide-cta="true" onClick={runGuide}>
          {advice.cta}
        </button>
      </section>
      )}

      <section className={`library-scene tier-${tier}`} aria-label="Personal Library">
        <header className="library-scene-head">
          <p className="kicker">Personal Library</p>
          <h2>{libraryTierName(tier)}</h2>
          <small>
            {(() => {
              const cards = CARDS.filter((card) => (CLUBS_ENABLED || card.kind !== 'professor') && state.cards[card.id]?.unlocked).length
              return `${progress.sentencesRead} sentence${progress.sentencesRead === 1 ? '' : 's'} · ${cards} card${cards === 1 ? '' : 's'}`
            })()}
          </small>
        </header>

        <button
          type="button"
          className="library-shelves"
          data-shelf-strip="true"
          onClick={() => game.setScreen('library')}
        >
          <span className="shelf-strip">
            {shelfBooks.map((book) => (
              <span key={book.id} className="shelf-volume" style={{ background: book.cover, color: book.accent }}>
                <BookGlyph icon={book.icon} />
                <span>{book.shelfTitle}</span>
              </span>
            ))}
          </span>
          <span className="shelf-open-hint">Open the Library</span>
          {tier >= 2 && <span className="shelf-scroll" aria-hidden="true" />}
          {tier >= 2 && <span className="inkwell" aria-hidden="true" />}
          {tier === 3 && <span className="lantern" aria-hidden="true" />}
          {tier === 3 && (
            <span className="quill-insignia" aria-hidden="true">
              ✒
            </span>
          )}
        </button>

        {gallery.length > 0 && (
          <div className="portrait-row">
            {gallery.map((card) => (
              <button key={card.id} type="button" className="portrait-glow" onClick={() => game.openVisit(card.id)}>
                <Portrait src={card.portrait} name={card.name} />
              </button>
            ))}
          </div>
        )}

        <div className="study-desk">
          <div className="candle" aria-hidden="true" />
          {featured && (
            <button type="button" className="card-frame" data-card-frame="true" onClick={() => game.openVisit(featured.id)}>
              <Portrait src={featured.portrait} name={featured.name} />
              <span>
                <strong>{featured.name}</strong>
                <small>{featured.role}</small>
              </span>
            </button>
          )}
        </div>
      </section>

      {DEV_MODE && <PreviewLevelBar />}
      {DEV_MODE && (
      <div className="preview-level-bar" role="group" aria-label="Library preview">
        <p>Library preview</p>
        <div className="preview-pills">
          {TIER_CHOICES.map((choice) => (
            <button
              key={choice.label}
              type="button"
              className={previewLibraryTier === choice.id ? 'on' : ''}
              data-library-preview={choice.id ?? 'real'}
              onClick={() => setPreviewLibraryTier(choice.id)}
            >
              {choice.label}
            </button>
          ))}
        </div>
        {previewLibraryTier !== null && (
          <small>
            Preview {libraryTierName(previewLibraryTier)} · Saved library {libraryTierName(realTier)}. Real progress is unchanged.
          </small>
        )}
      </div>
      )}
    </div>
  )
}
